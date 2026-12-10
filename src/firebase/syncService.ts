import { type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../db/index';
import type { ChecklistItem, Expense, Place, Trip } from '../db/types';
import { auth, firestoreDb } from './config';
import { OperationType, handleFirestoreError } from './errorHandling';
import {
  buildChecklistCreatePayload,
  buildExpenseCreatePayload,
  buildPlaceCreatePayload,
  buildTripCreatePayload,
  generateEntityId,
  timestampToMillis,
} from './validators';

const MIGRATED_KEY_PREFIX = 'wayfarer_migrated_trip_ids_';

function getMigratedTripIds(uid: string): Set<number> {
  try {
    const raw = localStorage.getItem(`${MIGRATED_KEY_PREFIX}${uid}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(Number)) : new Set();
  } catch {
    return new Set();
  }
}

function addMigratedTripIds(uid: string, ids: number[]): void {
  try {
    const existing = getMigratedTripIds(uid);
    ids.forEach((id) => existing.add(id));
    localStorage.setItem(
      `${MIGRATED_KEY_PREFIX}${uid}`,
      JSON.stringify(Array.from(existing))
    );
  } catch {
    // ignore storage errors
  }
}

export async function getUnmigratedLocalTripCount(uid: string): Promise<number> {
  const localTrips = await db.trips.toArray();
  const migrated = getMigratedTripIds(uid);
  return localTrips.filter((t) => t.id !== undefined && !migrated.has(t.id)).length;
}

export async function upsertUserProfile(user: User): Promise<void> {
  const profilePath = `users/${user.uid}/private/profile`;
  const profileRef = doc(firestoreDb, 'users', user.uid, 'private', 'profile');

  try {
    const existingSnap = await getDoc(profileRef);
    const email = (user.email || '').trim().slice(0, 320);
    if (!email) return;

    const payload: Record<string, unknown> = {
      uid: user.uid,
      email,
      updatedAt: serverTimestamp(),
    };
    if (user.displayName?.trim()) {
      payload.displayName = user.displayName.trim().slice(0, 120);
    }
    if (user.photoURL?.trim()) {
      payload.photoURL = user.photoURL.trim().slice(0, 500);
    }

    if (existingSnap.exists()) {
      await setDoc(profileRef, payload, { merge: true });
    } else {
      payload.createdAt = serverTimestamp();
      await setDoc(profileRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function fetchUserDefaultCurrencyCloud(
  uid: string
): Promise<string | null> {
  const profilePath = `users/${uid}/private/profile`;
  const profileRef = doc(firestoreDb, 'users', uid, 'private', 'profile');

  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) return null;
    const raw = snap.data().defaultCurrency;
    if (typeof raw === 'string' && raw.trim().length > 0) {
      return raw.trim().toUpperCase().slice(0, 10);
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }
}

export async function syncUserDefaultCurrencyCloud(
  uid: string,
  defaultCurrency: string
): Promise<void> {
  const normalized = defaultCurrency
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  if (!normalized) return;

  const profilePath = `users/${uid}/private/profile`;
  const profileRef = doc(firestoreDb, 'users', uid, 'private', 'profile');

  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      await updateDoc(profileRef, {
        defaultCurrency: normalized,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const currentUser = auth.currentUser;
    const email = (currentUser?.email || '').trim().slice(0, 320);
    if (!currentUser || currentUser.uid !== uid || !email) return;

    const payload: Record<string, unknown> = {
      uid,
      email,
      defaultCurrency: normalized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (currentUser.displayName?.trim()) {
      payload.displayName = currentUser.displayName.trim().slice(0, 120);
    }
    if (currentUser.photoURL?.trim()) {
      payload.photoURL = currentUser.photoURL.trim().slice(0, 500);
    }
    await setDoc(profileRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function deleteTripCascadeCloud(uid: string, tripId: number): Promise<void> {
  const tripIdStr = String(tripId);
  const tripPath = `users/${uid}/trips/${tripIdStr}`;

  try {
    const subcollections = ['places', 'expenses', 'checklistItems'] as const;
    const refsToDelete = [];

    for (const sub of subcollections) {
      const snap = await getDocs(
        query(
          collection(firestoreDb, 'users', uid, 'trips', tripIdStr, sub),
          where('ownerId', '==', uid)
        )
      );
      for (const docItem of snap.docs) {
        refsToDelete.push(docItem.ref);
      }
    }

    for (let i = 0; i < refsToDelete.length; i += 400) {
      const batch = writeBatch(firestoreDb);
      refsToDelete.slice(i, i + 400).forEach((ref) => batch.delete(ref));
      await batch.commit();
    }

    const tripRef = doc(firestoreDb, 'users', uid, 'trips', tripIdStr);
    const batch = writeBatch(firestoreDb);
    batch.delete(tripRef);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, tripPath);
  }
}

export async function writeTripBundleCloud(
  uid: string,
  trip: Trip,
  places: Place[],
  expenses: Expense[],
  checklistItems: ChecklistItem[],
  forceFreshIds = false
): Promise<number> {
  const cloudTripId =
    !forceFreshIds && trip.id && trip.id > 0 ? trip.id : generateEntityId();
  const tripIdStr = String(cloudTripId);
  const tripPath = `users/${uid}/trips/${tripIdStr}`;

  try {
    // 1. Create parent trip first so security rules Master Gate (`isTripOwner`) passes for subcollections.
    const tripPayload = buildTripCreatePayload(uid, cloudTripId, trip);
    await setDoc(doc(firestoreDb, 'users', uid, 'trips', tripIdStr), tripPayload);

    const placeIdMap = new Map<number, number>();
    const childWrites: Array<{
      sub: 'places' | 'expenses' | 'checklistItems';
      id: number;
      data: Record<string, unknown>;
    }> = [];

    for (const p of places) {
      const nextPlaceId =
        !forceFreshIds && p.id && p.id > 0 ? p.id : generateEntityId();
      if (p.id !== undefined) {
        placeIdMap.set(p.id, nextPlaceId);
      }
      childWrites.push({
        sub: 'places',
        id: nextPlaceId,
        data: buildPlaceCreatePayload(uid, nextPlaceId, {
          ...p,
          tripId: cloudTripId,
        }),
      });
    }

    for (const exp of expenses) {
      if (!(exp.amount > 0)) continue;
      const nextExpId =
        !forceFreshIds && exp.id && exp.id > 0 ? exp.id : generateEntityId();
      const mappedPlaceId =
        exp.placeId !== undefined ? placeIdMap.get(exp.placeId) ?? exp.placeId : undefined;
      childWrites.push({
        sub: 'expenses',
        id: nextExpId,
        data: buildExpenseCreatePayload(uid, nextExpId, {
          ...exp,
          tripId: cloudTripId,
          placeId: mappedPlaceId,
        }),
      });
    }

    for (const item of checklistItems) {
      const nextItemId =
        !forceFreshIds && item.id && item.id > 0 ? item.id : generateEntityId();
      childWrites.push({
        sub: 'checklistItems',
        id: nextItemId,
        data: buildChecklistCreatePayload(uid, nextItemId, {
          ...item,
          tripId: cloudTripId,
        }),
      });
    }

    for (let i = 0; i < childWrites.length; i += 400) {
      const batch = writeBatch(firestoreDb);
      const chunk = childWrites.slice(i, i + 400);
      chunk.forEach((entry) => {
        const ref = doc(
          firestoreDb,
          'users',
          uid,
          'trips',
          tripIdStr,
          entry.sub,
          String(entry.id)
        );
        batch.set(ref, entry.data);
      });
      await batch.commit();
    }

    return cloudTripId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, tripPath);
  }
}

export async function migrateLocalDexieToCloud(
  uid: string,
  onlyUnmigrated = true
): Promise<number> {
  const localTrips = await db.trips.toArray();
  const migratedSet = getMigratedTripIds(uid);

  const tripsToUpload = onlyUnmigrated
    ? localTrips.filter((t) => t.id !== undefined && !migratedSet.has(t.id))
    : localTrips;

  if (tripsToUpload.length === 0) return 0;

  let existingCloudIds = new Set<number>();
  const tripsListPath = `users/${uid}/trips`;
  try {
    const existingCloudSnap = await getDocs(
      query(collection(firestoreDb, tripsListPath), where('ownerId', '==', uid))
    );
    existingCloudIds = new Set(existingCloudSnap.docs.map((d) => Number(d.id)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, tripsListPath);
  }

  const uploadedLocalIds: number[] = [];

  for (const trip of tripsToUpload) {
    if (trip.id === undefined) continue;
    const [places, expenses, checklistItems] = await Promise.all([
      db.places.where('tripId').equals(trip.id).toArray(),
      db.expenses.where('tripId').equals(trip.id).toArray(),
      db.checklistItems.where('tripId').equals(trip.id).toArray(),
    ]);

    const collision = existingCloudIds.has(trip.id);
    await writeTripBundleCloud(uid, trip, places, expenses, checklistItems, collision);
    uploadedLocalIds.push(trip.id);
  }

  addMigratedTripIds(uid, uploadedLocalIds);
  return uploadedLocalIds.length;
}

export async function fetchAllCloudData(uid: string): Promise<{
  trips: Trip[];
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
}> {
  const tripsPath = `users/${uid}/trips`;
  try {
    const tripSnap = await getDocs(
      query(collection(firestoreDb, 'users', uid, 'trips'), where('ownerId', '==', uid))
    );
    const trips: Trip[] = tripSnap.docs.map((d) => {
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
    });

    const places: Place[] = [];
    const expenses: Expense[] = [];
    const checklistItems: ChecklistItem[] = [];

    await Promise.all(
      trips.map(async (trip) => {
        if (trip.id === undefined) return;
        const tid = String(trip.id);
        const [pSnap, eSnap, cSnap] = await Promise.all([
          getDocs(
            query(
              collection(firestoreDb, 'users', uid, 'trips', tid, 'places'),
              where('ownerId', '==', uid)
            )
          ),
          getDocs(
            query(
              collection(firestoreDb, 'users', uid, 'trips', tid, 'expenses'),
              where('ownerId', '==', uid)
            )
          ),
          getDocs(
            query(
              collection(firestoreDb, 'users', uid, 'trips', tid, 'checklistItems'),
              where('ownerId', '==', uid)
            )
          ),
        ]);

        pSnap.docs.forEach((docSnap) => {
          const data = docSnap.data();
          places.push({
            id: Number(data.id ?? docSnap.id),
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
          });
        });

        eSnap.docs.forEach((docSnap) => {
          const data = docSnap.data();
          expenses.push({
            id: Number(data.id ?? docSnap.id),
            tripId: Number(data.tripId ?? tid),
            amount: data.amount,
            currency: data.currency,
            category: data.category,
            date: data.date,
            note: data.note,
            placeId: data.placeId,
            paidBy: data.paidBy,
          });
        });

        cSnap.docs.forEach((docSnap) => {
          const data = docSnap.data();
          checklistItems.push({
            id: Number(data.id ?? docSnap.id),
            tripId: Number(data.tripId ?? tid),
            text: data.text,
            completed: Boolean(data.completed),
            category: data.category,
            order: data.order,
          });
        });
      })
    );

    return { trips, places, expenses, checklistItems };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, tripsPath);
  }
}

export async function clearAllCloudTrips(uid: string): Promise<void> {
  const tripsPath = `users/${uid}/trips`;
  try {
    const tripSnap = await getDocs(
      query(collection(firestoreDb, tripsPath), where('ownerId', '==', uid))
    );
    for (const tripDoc of tripSnap.docs) {
      await deleteTripCascadeCloud(uid, Number(tripDoc.id));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, tripsPath);
  }
}
