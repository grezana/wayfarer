import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './index';
import type {
  ChecklistItem,
  Expense,
  NewChecklistItem,
  NewExpense,
  NewPlace,
  NewTrip,
  Place,
  Trip,
} from './types';
import { firestoreDb } from '../firebase/config';
import { useAuth } from '../firebase/AuthContext';
import { OperationType, handleFirestoreError } from '../firebase/errorHandling';
import { deleteTripCascadeCloud } from '../firebase/syncService';
import {
  buildChecklistCreatePayload,
  buildChecklistUpdatePayload,
  buildExpenseCreatePayload,
  buildExpenseUpdatePayload,
  buildPlaceCreatePayload,
  buildPlaceUpdatePayload,
  buildTripCreatePayload,
  buildTripUpdatePayload,
  generateEntityId,
  timestampToMillis,
} from '../firebase/validators';

export function useTrips() {
  const { user, authReady } = useAuth();
  const [cloudTrips, setCloudTrips] = useState<Trip[] | undefined>(undefined);
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const localTrips = useLiveQuery(
    () => (user ? Promise.resolve([] as Trip[]) : db.trips.orderBy('startDate').reverse().toArray()),
    [user?.uid]
  );

  useEffect(() => {
    setSyncError(null);
    if (!authReady || !user) {
      setCloudTrips(undefined);
      return;
    }

    setCloudTrips(undefined);
    const tripsPath = `users/${user.uid}/trips`;
    const q = query(
      collection(firestoreDb, 'users', user.uid, 'trips'),
      where('ownerId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: Trip[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: Number(data.id ?? d.id),
              name: data.name,
              destination: data.destination,
              startDate: data.startDate,
              endDate: data.endDate,
              currency: data.currency,
              budget: data.budget,
              exchangeRates: data.exchangeRates,
              notes: data.notes,
              documents: data.documents,
              cover: data.cover,
              createdAt: timestampToMillis(data.createdAt),
              updatedAt: timestampToMillis(data.updatedAt),
            };
          })
          .sort((a, b) => b.startDate.localeCompare(a.startDate));
        setCloudTrips(next);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, tripsPath);
        } catch (wrapped) {
          setSyncError(wrapped as Error);
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  const addTrip = async (data: NewTrip): Promise<number> => {
    if (user) {
      const id = generateEntityId();
      const path = `users/${user.uid}/trips/${id}`;
      try {
        await setDoc(
          doc(firestoreDb, 'users', user.uid, 'trips', String(id)),
          buildTripCreatePayload(user.uid, id, data)
        );
        return id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    const now = Date.now();
    const id = await db.trips.add({
      ...data,
      createdAt: now,
      updatedAt: now,
    });
    return id as number;
  };

  const updateTrip = async (
    id: number,
    changes: Partial<Omit<Trip, 'id' | 'createdAt'>>
  ) => {
    if (user) {
      const path = `users/${user.uid}/trips/${id}`;
      try {
        await updateDoc(
          doc(firestoreDb, 'users', user.uid, 'trips', String(id)),
          buildTripUpdatePayload(changes)
        );
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    await db.trips.update(id, {
      ...changes,
      updatedAt: Date.now(),
    });
  };

  const deleteTrip = async (id: number) => {
    if (user) {
      await deleteTripCascadeCloud(user.uid, id);
      return;
    }
    await db.deleteTripCascade(id);
  };

  const isCloud = Boolean(user);

  return {
    trips: isCloud ? (cloudTrips ?? []) : (localTrips ?? []),
    isLoading: !authReady || (isCloud ? cloudTrips === undefined : localTrips === undefined),
    addTrip,
    updateTrip,
    deleteTrip,
  };
}

export function useTrip(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [cloudTrip, setCloudTrip] = useState<Trip | null | undefined>(undefined);
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const localTrip = useLiveQuery(
    () => (!user && tripId !== undefined ? db.trips.get(tripId) : undefined),
    [user?.uid, tripId]
  );

  useEffect(() => {
    setSyncError(null);
    if (!authReady || !user || tripId === undefined) {
      setCloudTrip(undefined);
      return;
    }

    setCloudTrip(undefined);
    const path = `users/${user.uid}/trips/${tripId}`;
    const ref = doc(firestoreDb, 'users', user.uid, 'trips', String(tripId));

    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          setCloudTrip(null);
          return;
        }
        const data = snap.data();
        setCloudTrip({
          id: Number(data.id ?? snap.id),
          name: data.name,
          destination: data.destination,
          startDate: data.startDate,
          endDate: data.endDate,
          currency: data.currency,
          budget: data.budget,
          exchangeRates: data.exchangeRates,
          notes: data.notes,
          documents: data.documents,
          cover: data.cover,
          createdAt: timestampToMillis(data.createdAt),
          updatedAt: timestampToMillis(data.updatedAt),
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (wrapped) {
          setSyncError(wrapped as Error);
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user, tripId]);

  const isCloud = Boolean(user);

  return {
    trip: isCloud ? (cloudTrip ?? undefined) : localTrip,
    isLoading:
      !authReady ||
      (tripId !== undefined &&
        (isCloud ? cloudTrip === undefined : localTrip === undefined)),
  };
}

export function usePlaces(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [cloudPlaces, setCloudPlaces] = useState<Place[] | undefined>(undefined);
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const localPlaces = useLiveQuery(async () => {
    if (user || tripId === undefined) return [];
    const items = await db.places.where('tripId').equals(tripId).toArray();
    return items.sort((a, b) => (a.day !== b.day ? a.day - b.day : a.order - b.order));
  }, [user?.uid, tripId]);

  useEffect(() => {
    setSyncError(null);
    if (!authReady || !user || tripId === undefined) {
      setCloudPlaces(undefined);
      return;
    }

    setCloudPlaces(undefined);
    const path = `users/${user.uid}/trips/${tripId}/places`;
    const q = query(
      collection(firestoreDb, 'users', user.uid, 'trips', String(tripId), 'places'),
      where('ownerId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: Place[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: Number(data.id ?? d.id),
              tripId: Number(data.tripId ?? tripId),
              day: data.day,
              order: data.order,
              name: data.name,
              lat: data.lat,
              lng: data.lng,
              notes: data.notes,
              time: data.time,
              category: data.category,
              status: data.status,
              flightDetails: data.flightDetails,
              lodgingDetails: data.lodgingDetails,
              transitDetails: data.transitDetails,
            };
          })
          .sort((a, b) => (a.day !== b.day ? a.day - b.day : a.order - b.order));
        setCloudPlaces(next);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          setSyncError(wrapped as Error);
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user, tripId]);

  const addPlace = async (data: NewPlace): Promise<number> => {
    if (user) {
      const id = generateEntityId();
      const path = `users/${user.uid}/trips/${data.tripId}/places/${id}`;
      try {
        await setDoc(
          doc(firestoreDb, 'users', user.uid, 'trips', String(data.tripId), 'places', String(id)),
          buildPlaceCreatePayload(user.uid, id, data)
        );
        await updateDoc(doc(firestoreDb, 'users', user.uid, 'trips', String(data.tripId)), {
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    const id = await db.places.add(data);
    await db.trips.update(data.tripId, { updatedAt: Date.now() });
    return id as number;
  };

  const updatePlace = async (id: number, changes: Partial<Omit<Place, 'id'>>) => {
    if (user && tripId !== undefined) {
      const path = `users/${user.uid}/trips/${tripId}/places/${id}`;
      try {
        await updateDoc(
          doc(firestoreDb, 'users', user.uid, 'trips', String(tripId), 'places', String(id)),
          buildPlaceUpdatePayload(changes)
        );
        await updateDoc(doc(firestoreDb, 'users', user.uid, 'trips', String(tripId)), {
          updatedAt: serverTimestamp(),
        });
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    const existing = await db.places.get(id);
    await db.places.update(id, changes);
    if (existing) {
      await db.trips.update(existing.tripId, { updatedAt: Date.now() });
    }
  };

  const deletePlace = async (id: number) => {
    if (user && tripId !== undefined) {
      const path = `users/${user.uid}/trips/${tripId}/places/${id}`;
      try {
        const expSnap = await getDocs(
          query(
            collection(firestoreDb, 'users', user.uid, 'trips', String(tripId), 'expenses'),
            where('ownerId', '==', user.uid)
          )
        );
        const batch = writeBatch(firestoreDb);
        expSnap.docs.forEach((docSnap) => {
          if (docSnap.data().placeId === id) {
            batch.update(docSnap.ref, {
              placeId: deleteField(),
              updatedAt: serverTimestamp(),
            });
          }
        });
        batch.delete(
          doc(firestoreDb, 'users', user.uid, 'trips', String(tripId), 'places', String(id))
        );
        batch.update(doc(firestoreDb, 'users', user.uid, 'trips', String(tripId)), {
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }

    const existing = await db.places.get(id);
    await db.transaction('rw', [db.places, db.expenses, db.trips], async () => {
      await db.expenses.where('placeId').equals(id).modify({ placeId: undefined });
      await db.places.delete(id);
      if (existing) {
        await db.trips.update(existing.tripId, { updatedAt: Date.now() });
      }
    });
  };

  const reorderPlaces = async (
    updates: Array<{ id: number; day: number; order: number }>
  ) => {
    if (user && tripId !== undefined) {
      const path = `users/${user.uid}/trips/${tripId}/places`;
      try {
        const batch = writeBatch(firestoreDb);
        updates.forEach((item) => {
          batch.update(
            doc(
              firestoreDb,
              'users',
              user.uid,
              'trips',
              String(tripId),
              'places',
              String(item.id)
            ),
            {
              day: Math.trunc(item.day),
              order: Math.trunc(item.order),
              updatedAt: serverTimestamp(),
            }
          );
        });
        await batch.commit();
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    await db.transaction('rw', db.places, async () => {
      for (const item of updates) {
        await db.places.update(item.id, { day: item.day, order: item.order });
      }
    });
  };

  const isCloud = Boolean(user);

  return {
    places: isCloud ? (cloudPlaces ?? []) : (localPlaces ?? []),
    isLoading:
      !authReady ||
      (tripId !== undefined &&
        (isCloud ? cloudPlaces === undefined : localPlaces === undefined)),
    addPlace,
    updatePlace,
    deletePlace,
    reorderPlaces,
  };
}

export function useExpenses(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [cloudExpenses, setCloudExpenses] = useState<Expense[] | undefined>(undefined);
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const localExpenses = useLiveQuery(async () => {
    if (user || tripId === undefined) return [];
    const items = await db.expenses.where('tripId').equals(tripId).toArray();
    return items.sort((a, b) => b.date.localeCompare(a.date));
  }, [user?.uid, tripId]);

  useEffect(() => {
    setSyncError(null);
    if (!authReady || !user || tripId === undefined) {
      setCloudExpenses(undefined);
      return;
    }

    setCloudExpenses(undefined);
    const path = `users/${user.uid}/trips/${tripId}/expenses`;
    const q = query(
      collection(firestoreDb, 'users', user.uid, 'trips', String(tripId), 'expenses'),
      where('ownerId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: Expense[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: Number(data.id ?? d.id),
              tripId: Number(data.tripId ?? tripId),
              amount: data.amount,
              currency: data.currency,
              category: data.category,
              date: data.date,
              note: data.note,
              placeId: data.placeId,
              paidBy: data.paidBy,
            };
          })
          .sort((a, b) => b.date.localeCompare(a.date));
        setCloudExpenses(next);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          setSyncError(wrapped as Error);
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user, tripId]);

  const addExpense = async (data: NewExpense): Promise<number> => {
    if (user) {
      const id = generateEntityId();
      const path = `users/${user.uid}/trips/${data.tripId}/expenses/${id}`;
      try {
        await setDoc(
          doc(
            firestoreDb,
            'users',
            user.uid,
            'trips',
            String(data.tripId),
            'expenses',
            String(id)
          ),
          buildExpenseCreatePayload(user.uid, id, data)
        );
        await updateDoc(doc(firestoreDb, 'users', user.uid, 'trips', String(data.tripId)), {
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    const id = await db.expenses.add(data);
    await db.trips.update(data.tripId, { updatedAt: Date.now() });
    return id as number;
  };

  const updateExpense = async (
    id: number,
    changes: Partial<Omit<Expense, 'id'>>
  ) => {
    if (user && tripId !== undefined) {
      const path = `users/${user.uid}/trips/${tripId}/expenses/${id}`;
      try {
        await updateDoc(
          doc(
            firestoreDb,
            'users',
            user.uid,
            'trips',
            String(tripId),
            'expenses',
            String(id)
          ),
          buildExpenseUpdatePayload(changes)
        );
        await updateDoc(doc(firestoreDb, 'users', user.uid, 'trips', String(tripId)), {
          updatedAt: serverTimestamp(),
        });
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    const existing = await db.expenses.get(id);
    await db.expenses.update(id, changes);
    if (existing) {
      await db.trips.update(existing.tripId, { updatedAt: Date.now() });
    }
  };

  const deleteExpense = async (id: number) => {
    if (user && tripId !== undefined) {
      const path = `users/${user.uid}/trips/${tripId}/expenses/${id}`;
      try {
        await deleteDoc(
          doc(
            firestoreDb,
            'users',
            user.uid,
            'trips',
            String(tripId),
            'expenses',
            String(id)
          )
        );
        await updateDoc(doc(firestoreDb, 'users', user.uid, 'trips', String(tripId)), {
          updatedAt: serverTimestamp(),
        });
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }

    const existing = await db.expenses.get(id);
    await db.expenses.delete(id);
    if (existing) {
      await db.trips.update(existing.tripId, { updatedAt: Date.now() });
    }
  };

  const isCloud = Boolean(user);

  return {
    expenses: isCloud ? (cloudExpenses ?? []) : (localExpenses ?? []),
    isLoading:
      !authReady ||
      (tripId !== undefined &&
        (isCloud ? cloudExpenses === undefined : localExpenses === undefined)),
    addExpense,
    updateExpense,
    deleteExpense,
  };
}

export function useAllExpenses(trips: Trip[]) {
  const { user, authReady } = useAuth();
  const [cloudExpensesByTrip, setCloudExpensesByTrip] = useState<
    Record<number, Expense[]>
  >({});

  const localExpenses = useLiveQuery(
    () => (user ? Promise.resolve([] as Expense[]) : db.expenses.toArray()),
    [user?.uid]
  );

  const tripIdsKey = trips
    .map((t) => t.id)
    .filter((id): id is number => id !== undefined)
    .sort((a, b) => a - b)
    .join(',');

  useEffect(() => {
    if (!authReady || !user || !tripIdsKey) {
      setCloudExpensesByTrip({});
      return;
    }

    const ids = tripIdsKey.split(',').map(Number).filter(Number.isFinite);
    const activeSet = new Set(ids);

    setCloudExpensesByTrip((prev) => {
      const next: Record<number, Expense[]> = {};
      for (const id of ids) {
        if (Object.prototype.hasOwnProperty.call(prev, id)) {
          next[id] = prev[id];
        }
      }
      return next;
    });

    const unsubscribers = ids.map((tid) => {
      const q = query(
        collection(firestoreDb, 'users', user.uid, 'trips', String(tid), 'expenses'),
        where('ownerId', '==', user.uid)
      );
      return onSnapshot(
        q,
        (snapshot) => {
          if (!activeSet.has(tid)) return;
          const items: Expense[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: Number(data.id ?? d.id),
              tripId: Number(data.tripId ?? tid),
              amount: data.amount,
              currency: data.currency,
              category: data.category,
              date: data.date,
              note: data.note,
              placeId: data.placeId,
              paidBy: data.paidBy,
            };
          });
          setCloudExpensesByTrip((prev) => ({ ...prev, [tid]: items }));
        },
        () => {
          if (!activeSet.has(tid)) return;
          setCloudExpensesByTrip((prev) => ({ ...prev, [tid]: prev[tid] ?? [] }));
        }
      );
    });

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [authReady, user, tripIdsKey]);

  const expenses = user
    ? Object.values(cloudExpensesByTrip).flat()
    : (localExpenses ?? []);

  const tripIds = tripIdsKey ? tripIdsKey.split(',').map(Number).filter(Number.isFinite) : [];
  const cloudReady =
    tripIds.length === 0 ||
    tripIds.every((id) => Object.prototype.hasOwnProperty.call(cloudExpensesByTrip, id));
  const isLoading = !authReady || (user ? !cloudReady : localExpenses === undefined);

  return {
    expenses,
    isLoading,
  };
}

export function useAllPlaces(trips: Trip[]) {
  const { user, authReady } = useAuth();
  const [cloudPlacesByTrip, setCloudPlacesByTrip] = useState<
    Record<number, Place[]>
  >({});

  const localPlaces = useLiveQuery(
    () => (user ? Promise.resolve([] as Place[]) : db.places.toArray()),
    [user?.uid]
  );

  const tripIdsKey = trips
    .map((t) => t.id)
    .filter((id): id is number => id !== undefined)
    .sort((a, b) => a - b)
    .join(',');

  useEffect(() => {
    if (!authReady || !user || !tripIdsKey) {
      setCloudPlacesByTrip({});
      return;
    }

    const ids = tripIdsKey.split(',').map(Number).filter(Number.isFinite);
    const activeSet = new Set(ids);

    setCloudPlacesByTrip((prev) => {
      const next: Record<number, Place[]> = {};
      for (const id of ids) {
        if (Object.prototype.hasOwnProperty.call(prev, id)) {
          next[id] = prev[id];
        }
      }
      return next;
    });

    const unsubscribers = ids.map((tid) => {
      const q = query(
        collection(firestoreDb, 'users', user.uid, 'trips', String(tid), 'places'),
        where('ownerId', '==', user.uid)
      );
      return onSnapshot(
        q,
        (snapshot) => {
          if (!activeSet.has(tid)) return;
          const items: Place[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: Number(data.id ?? d.id),
              tripId: Number(data.tripId ?? tid),
              day: data.day,
              order: data.order,
              name: data.name,
              lat: data.lat,
              lng: data.lng,
              notes: data.notes,
              time: data.time,
              category: data.category,
              status: data.status,
              flightDetails: data.flightDetails,
              lodgingDetails: data.lodgingDetails,
              transitDetails: data.transitDetails,
            };
          });
          setCloudPlacesByTrip((prev) => ({ ...prev, [tid]: items }));
        },
        () => {
          if (!activeSet.has(tid)) return;
          setCloudPlacesByTrip((prev) => ({ ...prev, [tid]: prev[tid] ?? [] }));
        }
      );
    });

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [authReady, user, tripIdsKey]);

  const places = user
    ? Object.values(cloudPlacesByTrip).flat()
    : (localPlaces ?? []);

  const tripIds = tripIdsKey ? tripIdsKey.split(',').map(Number).filter(Number.isFinite) : [];
  const cloudReady =
    tripIds.length === 0 ||
    tripIds.every((id) => Object.prototype.hasOwnProperty.call(cloudPlacesByTrip, id));
  const isLoading = !authReady || (user ? !cloudReady : localPlaces === undefined);

  return { places, isLoading };
}

export function useAllChecklistItems(trips: Trip[]) {
  const { user, authReady } = useAuth();
  const [cloudChecklistByTrip, setCloudChecklistByTrip] = useState<
    Record<number, ChecklistItem[]>
  >({});

  const localItems = useLiveQuery(
    () => (user ? Promise.resolve([] as ChecklistItem[]) : db.checklistItems.toArray()),
    [user?.uid]
  );

  const tripIdsKey = trips
    .map((t) => t.id)
    .filter((id): id is number => id !== undefined)
    .sort((a, b) => a - b)
    .join(',');

  useEffect(() => {
    if (!authReady || !user || !tripIdsKey) {
      setCloudChecklistByTrip({});
      return;
    }

    const ids = tripIdsKey.split(',').map(Number).filter(Number.isFinite);
    const activeSet = new Set(ids);

    setCloudChecklistByTrip((prev) => {
      const next: Record<number, ChecklistItem[]> = {};
      for (const id of ids) {
        if (Object.prototype.hasOwnProperty.call(prev, id)) {
          next[id] = prev[id];
        }
      }
      return next;
    });

    const unsubscribers = ids.map((tid) => {
      const q = query(
        collection(
          firestoreDb,
          'users',
          user.uid,
          'trips',
          String(tid),
          'checklistItems'
        ),
        where('ownerId', '==', user.uid)
      );
      return onSnapshot(
        q,
        (snapshot) => {
          if (!activeSet.has(tid)) return;
          const items: ChecklistItem[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: Number(data.id ?? d.id),
              tripId: Number(data.tripId ?? tid),
              text: data.text,
              completed: Boolean(data.completed),
              category: data.category,
              order: data.order,
            };
          });
          setCloudChecklistByTrip((prev) => ({ ...prev, [tid]: items }));
        },
        () => {
          if (!activeSet.has(tid)) return;
          setCloudChecklistByTrip((prev) => ({ ...prev, [tid]: prev[tid] ?? [] }));
        }
      );
    });

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [authReady, user, tripIdsKey]);

  const checklistItems = user
    ? Object.values(cloudChecklistByTrip).flat()
    : (localItems ?? []);

  const tripIds = tripIdsKey ? tripIdsKey.split(',').map(Number).filter(Number.isFinite) : [];
  const cloudReady =
    tripIds.length === 0 ||
    tripIds.every((id) => Object.prototype.hasOwnProperty.call(cloudChecklistByTrip, id));
  const isLoading = !authReady || (user ? !cloudReady : localItems === undefined);

  return { checklistItems, isLoading };
}

export function useChecklist(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [cloudItems, setCloudItems] = useState<ChecklistItem[] | undefined>(undefined);
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const localItems = useLiveQuery(async () => {
    if (user || tripId === undefined) return [];
    const list = await db.checklistItems.where('tripId').equals(tripId).toArray();
    return list.sort((a, b) => {
      if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
      return a.order - b.order;
    });
  }, [user?.uid, tripId]);

  useEffect(() => {
    setSyncError(null);
    if (!authReady || !user || tripId === undefined) {
      setCloudItems(undefined);
      return;
    }

    setCloudItems(undefined);
    const path = `users/${user.uid}/trips/${tripId}/checklistItems`;
    const q = query(
      collection(
        firestoreDb,
        'users',
        user.uid,
        'trips',
        String(tripId),
        'checklistItems'
      ),
      where('ownerId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: ChecklistItem[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: Number(data.id ?? d.id),
              tripId: Number(data.tripId ?? tripId),
              text: data.text,
              completed: Boolean(data.completed),
              category: data.category,
              order: data.order,
            };
          })
          .sort((a, b) => {
            if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
            return a.order - b.order;
          });
        setCloudItems(next);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          setSyncError(wrapped as Error);
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user, tripId]);

  const addChecklistItem = async (data: NewChecklistItem): Promise<number> => {
    if (user) {
      const id = generateEntityId();
      const path = `users/${user.uid}/trips/${data.tripId}/checklistItems/${id}`;
      try {
        await setDoc(
          doc(
            firestoreDb,
            'users',
            user.uid,
            'trips',
            String(data.tripId),
            'checklistItems',
            String(id)
          ),
          buildChecklistCreatePayload(user.uid, id, data)
        );
        return id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    const id = await db.checklistItems.add(data);
    return id as number;
  };

  const toggleChecklistItem = async (id: number) => {
    if (user && tripId !== undefined) {
      const current = cloudItems?.find((i) => i.id === id);
      if (!current) return;
      const path = `users/${user.uid}/trips/${tripId}/checklistItems/${id}`;
      try {
        await updateDoc(
          doc(
            firestoreDb,
            'users',
            user.uid,
            'trips',
            String(tripId),
            'checklistItems',
            String(id)
          ),
          {
            completed: !current.completed,
            updatedAt: serverTimestamp(),
          }
        );
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    const item = await db.checklistItems.get(id);
    if (item) {
      await db.checklistItems.update(id, { completed: !item.completed });
    }
  };

  const updateChecklistItem = async (
    id: number,
    changes: Partial<Omit<ChecklistItem, 'id'>>
  ) => {
    if (user && tripId !== undefined) {
      const path = `users/${user.uid}/trips/${tripId}/checklistItems/${id}`;
      try {
        await updateDoc(
          doc(
            firestoreDb,
            'users',
            user.uid,
            'trips',
            String(tripId),
            'checklistItems',
            String(id)
          ),
          buildChecklistUpdatePayload(changes)
        );
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    await db.checklistItems.update(id, changes);
  };

  const deleteChecklistItem = async (id: number) => {
    if (user && tripId !== undefined) {
      const path = `users/${user.uid}/trips/${tripId}/checklistItems/${id}`;
      try {
        await deleteDoc(
          doc(
            firestoreDb,
            'users',
            user.uid,
            'trips',
            String(tripId),
            'checklistItems',
            String(id)
          )
        );
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }

    await db.checklistItems.delete(id);
  };

  const isCloud = Boolean(user);

  return {
    items: isCloud ? (cloudItems ?? []) : (localItems ?? []),
    isLoading:
      !authReady ||
      (tripId !== undefined &&
        (isCloud ? cloudItems === undefined : localItems === undefined)),
    addChecklistItem,
    toggleChecklistItem,
    updateChecklistItem,
    deleteChecklistItem,
  };
}
