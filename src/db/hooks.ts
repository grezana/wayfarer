import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './index';
import {
  canEditTrip,
  canViewTripBudget,
  getTripRole,
  isTripOwner,
  type ChecklistItem,
  type Expense,
  type NewChecklistItem,
  type NewExpense,
  type NewPlace,
  type NewTrip,
  type Place,
  type Trip,
  type TripActivity,
  type TripComment,
  type TripNote,
  type TripSettlement,
} from './types';
import { useAuth } from '../firebase/AuthContext';
import {
  acquireSharedTripChildrenSync,
  createSharedExpenseCloud,
  createSharedPackingCloud,
  createSharedSettlementCloud,
  createSharedStopCloud,
  postTripCommentCloud,
  reorderSharedStopsCloud,
  restoreSharedExpenseCloud,
  restoreSharedPackingCloud,
  restoreSharedSettlementCloud,
  restoreSharedStopCloud,
  restoreSharedTripCloud,
  softDeleteSharedExpenseCloud,
  softDeleteSharedPackingCloud,
  softDeleteSharedSettlementCloud,
  softDeleteSharedStopCloud,
  softDeleteSharedTripCloud,
  softDeleteTripCommentCloud,
  updateSharedExpenseCloud,
  updateSharedPackingCloud,
  updateSharedStopCloud,
  updateSharedTripCloud,
} from '../firebase/syncService';
import { generateCollabId } from '../firebase/validators';
import { markMyCollabEntity } from '../firebase/syncStatusStore';
import {
  computeExpenseLockedFx,
  getTripMemberUids,
} from '../features/budget/splitSettle';

function isTripVisibleToUser(trip: Trip, uid?: string): boolean {
  if (trip.deleted) return false;
  if (!trip.cloudId) return true;
  if (!uid) return false;
  return Boolean(trip.members?.[uid] || trip.ownerId === uid);
}

function useSharedTripChildrenListener(
  trip: Trip | undefined,
  uid: string | undefined,
  authReady: boolean,
  onError?: (err: Error) => void
): void {
  const localId = trip?.id;
  const cloudId = trip?.cloudId;
  const role = getTripRole(trip, uid);
  const hideBudget = Boolean(trip?.hideBudgetFromViewers);

  useEffect(() => {
    if (!authReady || !uid || localId === undefined || !cloudId || !role) {
      return;
    }
    return acquireSharedTripChildrenSync(
      localId,
      cloudId,
      role,
      hideBudget,
      onError
    );
  }, [authReady, uid, localId, cloudId, role, hideBudget, onError]);
}

export function useTrips() {
  const { user, authReady } = useAuth();

  const rawTrips = useLiveQuery(
    () => db.trips.orderBy('startDate').reverse().toArray(),
    []
  );

  const trips = useMemo(
    () => (rawTrips ?? []).filter((t) => isTripVisibleToUser(t, user?.uid)),
    [rawTrips, user?.uid]
  );

  const addTrip = async (data: NewTrip): Promise<number> => {
    const now = Date.now();
    // Local trips always stay local until the user explicitly taps Share
    const id = await db.trips.add({
      ...data,
      isShared: false,
      deleted: false,
      createdAt: now,
      updatedAt: now,
    });
    return id as number;
  };

  const updateTrip = async (
    id: number,
    changes: Partial<Omit<Trip, 'id' | 'createdAt'>>
  ) => {
    const existing = await db.trips.get(id);
    if (!existing) return;

    const now = Date.now();
    if (existing.cloudId) {
      if (!user || !canEditTrip(existing, user.uid)) {
        throw new Error('You do not have edit permissions for this shared trip.');
      }
      await db.trips.update(id, {
        ...changes,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await updateSharedTripCloud(existing.cloudId, user.uid, changes, {
        isOwner: isTripOwner(existing, user.uid),
        ownerId: existing.ownerId,
      });
      return;
    }

    await db.trips.update(id, {
      ...changes,
      updatedAt: now,
    });
  };

  const deleteTrip = async (id: number) => {
    const existing = await db.trips.get(id);
    if (!existing) return;

    if (existing.cloudId) {
      if (!user || !isTripOwner(existing, user.uid)) {
        throw new Error('Only the trip owner can delete a shared trip.');
      }
      await db.trips.update(id, {
        deleted: true,
        updatedAt: Date.now(),
        updatedBy: user.uid,
      });
      await softDeleteSharedTripCloud(
        existing.cloudId,
        user.uid,
        existing.ownerId ?? user.uid
      );
      return;
    }

    await db.deleteTripCascade(id);
  };

  const restoreDeletedTrip = async (snapshot: {
    trip: Trip;
    places: Place[];
    expenses: Expense[];
    checklistItems: ChecklistItem[];
  }) => {
    const { trip, places, expenses, checklistItems } = snapshot;

    if (trip.cloudId && trip.id !== undefined) {
      if (!user || !isTripOwner(trip, user.uid)) {
        throw new Error('Only the trip owner can restore this shared trip.');
      }
      await db.trips.update(trip.id, {
        deleted: false,
        updatedAt: Date.now(),
        updatedBy: user.uid,
      });
      await restoreSharedTripCloud(
        trip.cloudId,
        user.uid,
        trip.ownerId ?? user.uid
      );
      return;
    }

    await db.transaction(
      'rw',
      [db.trips, db.places, db.expenses, db.checklistItems],
      async () => {
        await db.trips.put(trip);
        if (places.length > 0) await db.places.bulkPut(places);
        if (expenses.length > 0) await db.expenses.bulkPut(expenses);
        if (checklistItems.length > 0) await db.checklistItems.bulkPut(checklistItems);
      }
    );
  };

  return {
    trips,
    isLoading: !authReady || rawTrips === undefined,
    addTrip,
    updateTrip,
    deleteTrip,
    restoreDeletedTrip,
  };
}

export function useTrip(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const rawTrip = useLiveQuery(
    async () => (tripId !== undefined ? db.trips.get(tripId) : undefined),
    [tripId]
  );

  const visibleTrip =
    rawTrip && isTripVisibleToUser(rawTrip, user?.uid) ? rawTrip : undefined;

  useSharedTripChildrenListener(visibleTrip, user?.uid, authReady, setSyncError);

  const role = getTripRole(visibleTrip, user?.uid);
  const owner = isTripOwner(visibleTrip, user?.uid);
  const editable = canEditTrip(visibleTrip, user?.uid);
  const budgetVisible = canViewTripBudget(visibleTrip, user?.uid);

  return {
    trip: visibleTrip,
    role,
    isOwner: owner,
    canEdit: editable,
    canViewBudget: budgetVisible,
    isLoading:
      !authReady || (tripId !== undefined && rawTrip === undefined),
  };
}

export function usePlaces(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const parentTrip = useLiveQuery(
    async () => (tripId !== undefined ? db.trips.get(tripId) : undefined),
    [tripId]
  );

  const visibleParentTrip =
    parentTrip && isTripVisibleToUser(parentTrip, user?.uid) ? parentTrip : undefined;

  useSharedTripChildrenListener(visibleParentTrip, user?.uid, authReady, setSyncError);

  const rawPlaces = useLiveQuery(async () => {
    if (tripId === undefined) return [] as Place[];
    const items = await db.places.where('tripId').equals(tripId).toArray();
    return items
      .filter((p) => !p.deleted)
      .sort((a, b) => (a.day !== b.day ? a.day - b.day : a.order - b.order));
  }, [tripId]);

  const addPlace = async (data: NewPlace): Promise<number> => {
    const trip = await db.trips.get(data.tripId);
    const now = Date.now();

    if (trip?.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot edit this shared itinerary.');
      }
      const stopCloudId = generateCollabId('stp');
      markMyCollabEntity(user.uid, 'stop', stopCloudId);
      const localId = (await db.places.add({
        ...data,
        cloudId: stopCloudId,
        createdAt: now,
        updatedAt: now,
        updatedBy: user.uid,
        deleted: false,
      })) as number;
      await db.trips.update(data.tripId, { updatedAt: now, updatedBy: user.uid });
      await createSharedStopCloud(trip.cloudId, user.uid, data, stopCloudId);
      return localId;
    }

    const id = await db.places.add({
      ...data,
      createdAt: now,
      updatedAt: now,
      deleted: false,
    });
    await db.trips.update(data.tripId, { updatedAt: now });
    return id as number;
  };

  const updatePlace = async (id: number, changes: Partial<Omit<Place, 'id'>>) => {
    const existing = await db.places.get(id);
    if (!existing) return;
    const trip = await db.trips.get(existing.tripId);
    const now = Date.now();

    if (trip?.cloudId && existing.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot edit this shared itinerary.');
      }
      markMyCollabEntity(user.uid, 'stop', existing.cloudId);
      await db.places.update(id, {
        ...changes,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await db.trips.update(existing.tripId, { updatedAt: now, updatedBy: user.uid });
      await updateSharedStopCloud(
        trip.cloudId,
        existing.cloudId,
        user.uid,
        changes,
        existing.name
      );
      return;
    }

    await db.places.update(id, { ...changes, updatedAt: now });
    await db.trips.update(existing.tripId, { updatedAt: now });
  };

  const deletePlace = async (id: number) => {
    const existing = await db.places.get(id);
    if (!existing) return;
    const trip = await db.trips.get(existing.tripId);
    const now = Date.now();

    if (trip?.cloudId && existing.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot delete stops in this shared trip.');
      }
      const linkedExpenses = await db.expenses
        .where('placeId')
        .equals(id)
        .toArray();
      const linkedCloudIds = linkedExpenses
        .map((e) => e.cloudId)
        .filter((cid): cid is string => Boolean(cid));

      await db.transaction('rw', [db.places, db.expenses, db.trips], async () => {
        await db.expenses
          .where('placeId')
          .equals(id)
          .modify({ placeId: undefined, stopId: undefined, updatedAt: now });
        await db.places.update(id, {
          deleted: true,
          updatedAt: now,
          updatedBy: user.uid,
        });
        await db.trips.update(existing.tripId, {
          updatedAt: now,
          updatedBy: user.uid,
        });
      });

      await softDeleteSharedStopCloud(
        trip.cloudId,
        existing.cloudId,
        user.uid,
        linkedCloudIds,
        existing.name
      );
      return;
    }

    await db.transaction('rw', [db.places, db.expenses, db.trips], async () => {
      await db.expenses.where('placeId').equals(id).modify({ placeId: undefined });
      await db.places.delete(id);
      await db.trips.update(existing.tripId, { updatedAt: now });
    });
  };

  const restorePlace = async (snapshot: Place, linkedExpense?: Expense) => {
    const trip = await db.trips.get(snapshot.tripId);
    const now = Date.now();

    if (trip?.cloudId && snapshot.cloudId && snapshot.id !== undefined) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot restore stops in this shared trip.');
      }
      const linkedCloudIds =
        linkedExpense?.cloudId && linkedExpense.id !== undefined
          ? [linkedExpense.cloudId]
          : [];

      markMyCollabEntity(user.uid, 'stop', snapshot.cloudId);
      await db.transaction('rw', [db.places, db.expenses, db.trips], async () => {
        await db.places.put({
          ...snapshot,
          deleted: false,
          updatedAt: now,
          updatedBy: user.uid,
        });
        if (linkedExpense?.id !== undefined) {
          await db.expenses.update(linkedExpense.id, {
            placeId: snapshot.id,
            stopId: snapshot.cloudId,
            updatedAt: now,
            updatedBy: user.uid,
          });
        }
        await db.trips.update(snapshot.tripId, {
          updatedAt: now,
          updatedBy: user.uid,
        });
      });

      await restoreSharedStopCloud(
        trip.cloudId,
        snapshot.cloudId,
        user.uid,
        snapshot.name,
        linkedCloudIds
      );
      return;
    }

    await db.transaction('rw', [db.places, db.expenses, db.trips], async () => {
      const restoredId = (await db.places.put({
        ...snapshot,
        deleted: false,
        updatedAt: now,
      })) as number;
      if (linkedExpense?.id !== undefined) {
        await db.expenses.update(linkedExpense.id, {
          placeId: restoredId,
          updatedAt: now,
        });
      }
      await db.trips.update(snapshot.tripId, { updatedAt: now });
    });
  };

  const reorderPlaces = async (
    updates: Array<{ id: number; day: number; order: number }>
  ) => {
    if (updates.length === 0) return;
    const targetTripId = tripId ?? (await db.places.get(updates[0].id))?.tripId;
    const trip = targetTripId !== undefined ? await db.trips.get(targetTripId) : undefined;
    const now = Date.now();

    if (trip?.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot reorder stops in this shared trip.');
      }
      const cloudUpdates: Array<{ cloudId: string; day: number; order: number }> = [];
      await db.transaction('rw', db.places, async () => {
        for (const item of updates) {
          const row = await db.places.get(item.id);
          await db.places.update(item.id, {
            day: item.day,
            order: item.order,
            updatedAt: now,
            updatedBy: user.uid,
          });
          if (row?.cloudId) {
            cloudUpdates.push({
              cloudId: row.cloudId,
              day: item.day,
              order: item.order,
            });
          }
        }
      });
      await reorderSharedStopsCloud(trip.cloudId, user.uid, cloudUpdates);
      return;
    }

    await db.transaction('rw', db.places, async () => {
      for (const item of updates) {
        await db.places.update(item.id, {
          day: item.day,
          order: item.order,
          updatedAt: now,
        });
      }
    });
  };

  return {
    places: rawPlaces ?? [],
    isLoading: !authReady || (tripId !== undefined && rawPlaces === undefined),
    addPlace,
    updatePlace,
    deletePlace,
    restorePlace,
    reorderPlaces,
  };
}

export function useExpenses(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const parentTrip = useLiveQuery(
    async () => (tripId !== undefined ? db.trips.get(tripId) : undefined),
    [tripId]
  );

  const visibleParentTrip =
    parentTrip && isTripVisibleToUser(parentTrip, user?.uid) ? parentTrip : undefined;
  const budgetAllowed =
    !visibleParentTrip || canViewTripBudget(visibleParentTrip, user?.uid);

  useSharedTripChildrenListener(visibleParentTrip, user?.uid, authReady, setSyncError);

  const rawExpenses = useLiveQuery(async () => {
    if (tripId === undefined || !budgetAllowed) return [] as Expense[];
    const items = await db.expenses.where('tripId').equals(tripId).toArray();
    return items
      .filter((e) => !e.deleted)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [tripId, budgetAllowed]);

  const addExpense = async (data: NewExpense): Promise<number> => {
    const trip = await db.trips.get(data.tripId);
    const now = Date.now();
    const fx = trip ? computeExpenseLockedFx(data.currency, trip) : undefined;
    const enriched: NewExpense = {
      ...data,
      paidBy: data.paidBy ?? (trip?.cloudId ? user?.uid : undefined),
      splitBetween:
        data.splitBetween && data.splitBetween.length > 0
          ? data.splitBetween
          : trip?.cloudId
            ? getTripMemberUids(trip, user?.uid)
            : undefined,
      lockedFxRate: data.lockedFxRate ?? fx?.lockedFxRate,
      lockedHomeCurrency: data.lockedHomeCurrency ?? fx?.lockedHomeCurrency,
    };

    if (trip?.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot add expenses to this shared trip.');
      }
      const linkedPlace =
        enriched.placeId !== undefined ? await db.places.get(enriched.placeId) : undefined;
      const stopCloudId = linkedPlace?.cloudId ?? enriched.stopId;
      const expCloudId = generateCollabId('exp');
      markMyCollabEntity(user.uid, 'expense', expCloudId);

      const localId = (await db.expenses.add({
        ...enriched,
        cloudId: expCloudId,
        stopId: stopCloudId,
        createdAt: now,
        updatedAt: now,
        updatedBy: user.uid,
        deleted: false,
      })) as number;
      await db.trips.update(enriched.tripId, { updatedAt: now, updatedBy: user.uid });
      await createSharedExpenseCloud(
        trip.cloudId,
        user.uid,
        enriched,
        stopCloudId,
        expCloudId
      );
      return localId;
    }

    const id = await db.expenses.add({
      ...enriched,
      createdAt: now,
      updatedAt: now,
      deleted: false,
    });
    await db.trips.update(enriched.tripId, { updatedAt: now });
    return id as number;
  };

  const updateExpense = async (
    id: number,
    changes: Partial<Omit<Expense, 'id'>>
  ) => {
    const existing = await db.expenses.get(id);
    if (!existing) return;
    const trip = await db.trips.get(existing.tripId);
    const now = Date.now();

    let nextChanges = { ...changes };
    if (
      trip &&
      ('amount' in nextChanges || 'currency' in nextChanges) &&
      !('lockedFxRate' in nextChanges)
    ) {
      const targetCurrency = nextChanges.currency ?? existing.currency;
      const fx = computeExpenseLockedFx(targetCurrency, trip);
      nextChanges = {
        ...nextChanges,
        lockedFxRate: fx.lockedFxRate,
        lockedHomeCurrency: fx.lockedHomeCurrency,
      };
    }

    if (trip?.cloudId && existing.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot edit expenses in this shared trip.');
      }
      let nextStopCloudId: string | null | undefined = undefined;
      if ('placeId' in nextChanges) {
        if (nextChanges.placeId !== undefined && nextChanges.placeId > 0) {
          const linkedPlace = await db.places.get(nextChanges.placeId);
          nextStopCloudId = linkedPlace?.cloudId ?? nextChanges.stopId ?? null;
        } else {
          nextStopCloudId = null;
        }
      }

      markMyCollabEntity(user.uid, 'expense', existing.cloudId);
      await db.expenses.update(id, {
        ...nextChanges,
        ...(nextStopCloudId !== undefined
          ? { stopId: nextStopCloudId ?? undefined }
          : {}),
        updatedAt: now,
        updatedBy: user.uid,
      });
      await db.trips.update(existing.tripId, { updatedAt: now, updatedBy: user.uid });
      await updateSharedExpenseCloud(
        trip.cloudId,
        existing.cloudId,
        user.uid,
        nextChanges,
        nextStopCloudId,
        existing.note
      );
      return;
    }

    await db.expenses.update(id, { ...nextChanges, updatedAt: now });
    await db.trips.update(existing.tripId, { updatedAt: now });
  };

  const deleteExpense = async (id: number) => {
    const existing = await db.expenses.get(id);
    if (!existing) return;
    const trip = await db.trips.get(existing.tripId);
    const now = Date.now();

    if (trip?.cloudId && existing.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot delete expenses in this shared trip.');
      }
      await db.expenses.update(id, {
        deleted: true,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await db.trips.update(existing.tripId, { updatedAt: now, updatedBy: user.uid });
      await softDeleteSharedExpenseCloud(
        trip.cloudId,
        existing.cloudId,
        user.uid,
        existing.note
      );
      return;
    }

    await db.expenses.delete(id);
    await db.trips.update(existing.tripId, { updatedAt: now });
  };

  const restoreExpense = async (snapshot: Expense) => {
    const trip = await db.trips.get(snapshot.tripId);
    const now = Date.now();

    if (trip?.cloudId && snapshot.cloudId && snapshot.id !== undefined) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot restore expenses in this shared trip.');
      }
      markMyCollabEntity(user.uid, 'expense', snapshot.cloudId);
      await db.expenses.put({
        ...snapshot,
        deleted: false,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await db.trips.update(snapshot.tripId, { updatedAt: now, updatedBy: user.uid });
      await restoreSharedExpenseCloud(
        trip.cloudId,
        snapshot.cloudId,
        user.uid,
        snapshot.note,
        snapshot.stopId
      );
      return;
    }

    await db.expenses.put({
      ...snapshot,
      deleted: false,
      updatedAt: now,
    });
    await db.trips.update(snapshot.tripId, { updatedAt: now });
  };

  return {
    expenses: rawExpenses ?? [],
    isLoading: !authReady || (tripId !== undefined && rawExpenses === undefined),
    addExpense,
    updateExpense,
    deleteExpense,
    restoreExpense,
  };
}

export function useSettlements(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const parentTrip = useLiveQuery(
    async () => (tripId !== undefined ? db.trips.get(tripId) : undefined),
    [tripId]
  );

  const visibleParentTrip =
    parentTrip && isTripVisibleToUser(parentTrip, user?.uid) ? parentTrip : undefined;
  const budgetAllowed =
    !visibleParentTrip || canViewTripBudget(visibleParentTrip, user?.uid);

  useSharedTripChildrenListener(visibleParentTrip, user?.uid, authReady, setSyncError);

  const rawSettlements = useLiveQuery(async () => {
    if (tripId === undefined || !budgetAllowed) return [] as TripSettlement[];
    const items = await db.tripSettlements.where('tripId').equals(tripId).toArray();
    return items
      .filter((s) => !s.deleted)
      .sort((a, b) => {
        const dateDiff = b.date.localeCompare(a.date);
        if (dateDiff !== 0) return dateDiff;
        return b.createdAt - a.createdAt;
      });
  }, [tripId, budgetAllowed]);

  const addSettlement = async (
    input: {
      tripId: number;
      fromUid: string;
      toUid: string;
      amount: number;
      currency: string;
      date: string;
      note?: string;
    },
    activitySummary?: string
  ): Promise<number> => {
    const trip = await db.trips.get(input.tripId);
    const now = Date.now();

    if (trip?.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot record settlements on this shared trip.');
      }
      const stlCloudId = generateCollabId('stl');
      const record: Omit<TripSettlement, 'id'> = {
        cloudId: stlCloudId,
        tripId: input.tripId,
        fromUid: input.fromUid,
        toUid: input.toUid,
        amount: input.amount,
        currency: input.currency,
        note: input.note?.trim() || undefined,
        date: input.date,
        createdAt: now,
        updatedAt: now,
        updatedBy: user.uid,
        deleted: false,
      };
      const localId = (await db.tripSettlements.add(record)) as number;
      await db.trips.update(input.tripId, { updatedAt: now, updatedBy: user.uid });
      await createSharedSettlementCloud(
        trip.cloudId,
        user.uid,
        record,
        stlCloudId,
        activitySummary
      );
      return localId;
    }

    const id = (await db.tripSettlements.add({
      tripId: input.tripId,
      fromUid: input.fromUid,
      toUid: input.toUid,
      amount: input.amount,
      currency: input.currency,
      note: input.note?.trim() || undefined,
      date: input.date,
      createdAt: now,
      updatedAt: now,
      deleted: false,
    })) as number;
    await db.trips.update(input.tripId, { updatedAt: now });
    return id;
  };

  const deleteSettlement = async (
    settlement: TripSettlement,
    activitySummary?: string
  ) => {
    if (settlement.id === undefined) return;
    const trip = await db.trips.get(settlement.tripId);
    const now = Date.now();

    if (trip?.cloudId && settlement.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot remove settlements on this shared trip.');
      }
      await db.tripSettlements.update(settlement.id, {
        deleted: true,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await db.trips.update(settlement.tripId, { updatedAt: now, updatedBy: user.uid });
      await softDeleteSharedSettlementCloud(
        trip.cloudId,
        settlement.cloudId,
        user.uid,
        activitySummary
      );
      return;
    }

    await db.tripSettlements.delete(settlement.id);
    await db.trips.update(settlement.tripId, { updatedAt: now });
  };

  const restoreSettlement = async (
    snapshot: TripSettlement,
    activitySummary?: string
  ) => {
    const trip = await db.trips.get(snapshot.tripId);
    const now = Date.now();

    if (trip?.cloudId && snapshot.cloudId && snapshot.id !== undefined) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot restore settlements on this shared trip.');
      }
      await db.tripSettlements.put({
        ...snapshot,
        deleted: false,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await db.trips.update(snapshot.tripId, { updatedAt: now, updatedBy: user.uid });
      await restoreSharedSettlementCloud(
        trip.cloudId,
        snapshot.cloudId,
        user.uid,
        activitySummary
      );
      return;
    }

    await db.tripSettlements.put({
      ...snapshot,
      deleted: false,
      updatedAt: now,
    });
    await db.trips.update(snapshot.tripId, { updatedAt: now });
  };

  return {
    settlements: rawSettlements ?? [],
    isLoading: !authReady || (tripId !== undefined && rawSettlements === undefined),
    addSettlement,
    deleteSettlement,
    restoreSettlement,
  };
}

export function useAllExpenses(trips: Trip[]) {
  const { user, authReady } = useAuth();

  const sharedTripsKey = trips
    .filter((t) => Boolean(t.cloudId) && t.id !== undefined)
    .map((t) => `${t.id}:${t.cloudId}:${getTripRole(t, user?.uid) ?? ''}:${t.hideBudgetFromViewers ? 1 : 0}`)
    .sort()
    .join('|');

  useEffect(() => {
    if (!authReady || !user || !sharedTripsKey) return;
    const unsubs: Array<() => void> = [];
    for (const trip of trips) {
      const role = getTripRole(trip, user.uid);
      if (trip.cloudId && trip.id !== undefined && role) {
        unsubs.push(
          acquireSharedTripChildrenSync(
            trip.id,
            trip.cloudId,
            role,
            Boolean(trip.hideBudgetFromViewers)
          )
        );
      }
    }
    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, user?.uid, sharedTripsKey]);

  const rawExpenses = useLiveQuery(() => db.expenses.toArray(), []);

  const expenses = useMemo(() => {
    if (!rawExpenses) return [];
    const allowedTripIds = new Set(
      trips
        .filter((t) => t.id !== undefined && canViewTripBudget(t, user?.uid))
        .map((t) => t.id as number)
    );
    return rawExpenses.filter((e) => !e.deleted && allowedTripIds.has(e.tripId));
  }, [rawExpenses, trips, user?.uid]);

  return {
    expenses,
    isLoading: !authReady || rawExpenses === undefined,
  };
}

export function useAllPlaces(trips: Trip[]) {
  const { authReady } = useAuth();
  const rawPlaces = useLiveQuery(() => db.places.toArray(), []);

  const places = useMemo(() => {
    if (!rawPlaces) return [];
    const visibleTripIds = new Set(
      trips.map((t) => t.id).filter((id): id is number => id !== undefined)
    );
    return rawPlaces.filter((p) => !p.deleted && visibleTripIds.has(p.tripId));
  }, [rawPlaces, trips]);

  return { places, isLoading: !authReady || rawPlaces === undefined };
}

export function useAllChecklistItems(trips: Trip[]) {
  const { authReady } = useAuth();
  const rawItems = useLiveQuery(() => db.checklistItems.toArray(), []);

  const checklistItems = useMemo(() => {
    if (!rawItems) return [];
    const visibleTripIds = new Set(
      trips.map((t) => t.id).filter((id): id is number => id !== undefined)
    );
    return rawItems.filter((c) => !c.deleted && visibleTripIds.has(c.tripId));
  }, [rawItems, trips]);

  return { checklistItems, isLoading: !authReady || rawItems === undefined };
}

export function useChecklist(tripId: number | undefined) {
  const { user, authReady } = useAuth();
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) throw syncError;

  const parentTrip = useLiveQuery(
    async () => (tripId !== undefined ? db.trips.get(tripId) : undefined),
    [tripId]
  );

  const visibleParentTrip =
    parentTrip && isTripVisibleToUser(parentTrip, user?.uid) ? parentTrip : undefined;

  useSharedTripChildrenListener(visibleParentTrip, user?.uid, authReady, setSyncError);

  const rawItems = useLiveQuery(async () => {
    if (tripId === undefined) return [] as ChecklistItem[];
    const list = await db.checklistItems.where('tripId').equals(tripId).toArray();
    return list
      .filter((i) => !i.deleted)
      .sort((a, b) => {
        if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
        return a.order - b.order;
      });
  }, [tripId]);

  const addChecklistItem = async (data: NewChecklistItem): Promise<number> => {
    const trip = await db.trips.get(data.tripId);
    const now = Date.now();

    if (trip?.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot edit packing items in this shared trip.');
      }
      const pkgCloudId = generateCollabId('pkg');
      markMyCollabEntity(user.uid, 'packing', pkgCloudId);
      const localId = (await db.checklistItems.add({
        ...data,
        cloudId: pkgCloudId,
        createdAt: now,
        updatedAt: now,
        updatedBy: user.uid,
        deleted: false,
      })) as number;
      await createSharedPackingCloud(trip.cloudId, user.uid, data, pkgCloudId);
      return localId;
    }

    const id = await db.checklistItems.add({
      ...data,
      createdAt: now,
      updatedAt: now,
      deleted: false,
    });
    return id as number;
  };

  const toggleChecklistItem = async (id: number) => {
    const item = await db.checklistItems.get(id);
    if (!item) return;
    const trip = await db.trips.get(item.tripId);
    const now = Date.now();
    const nextCompleted = !item.completed;

    if (trip?.cloudId && item.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot check off packing items in this shared trip.');
      }
      await db.checklistItems.update(id, {
        completed: nextCompleted,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await updateSharedPackingCloud(
        trip.cloudId,
        item.cloudId,
        user.uid,
        { completed: nextCompleted },
        item.text
      );
      return;
    }

    await db.checklistItems.update(id, { completed: nextCompleted, updatedAt: now });
  };

  const updateChecklistItem = async (
    id: number,
    changes: Partial<Omit<ChecklistItem, 'id'>>
  ) => {
    const item = await db.checklistItems.get(id);
    if (!item) return;
    const trip = await db.trips.get(item.tripId);
    const now = Date.now();

    if (trip?.cloudId && item.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot edit packing items in this shared trip.');
      }
      markMyCollabEntity(user.uid, 'packing', item.cloudId);
      await db.checklistItems.update(id, {
        ...changes,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await updateSharedPackingCloud(
        trip.cloudId,
        item.cloudId,
        user.uid,
        changes,
        item.text
      );
      return;
    }

    await db.checklistItems.update(id, { ...changes, updatedAt: now });
  };

  const deleteChecklistItem = async (id: number) => {
    const item = await db.checklistItems.get(id);
    if (!item) return;
    const trip = await db.trips.get(item.tripId);
    const now = Date.now();

    if (trip?.cloudId && item.cloudId) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot delete packing items in this shared trip.');
      }
      await db.checklistItems.update(id, {
        deleted: true,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await softDeleteSharedPackingCloud(trip.cloudId, item.cloudId, user.uid, item.text);
      return;
    }

    await db.checklistItems.delete(id);
  };

  const restoreChecklistItem = async (snapshot: ChecklistItem) => {
    const trip = await db.trips.get(snapshot.tripId);
    const now = Date.now();

    if (trip?.cloudId && snapshot.cloudId && snapshot.id !== undefined) {
      if (!user || !canEditTrip(trip, user.uid)) {
        throw new Error('Viewers cannot restore packing items in this shared trip.');
      }
      markMyCollabEntity(user.uid, 'packing', snapshot.cloudId);
      await db.checklistItems.put({
        ...snapshot,
        deleted: false,
        updatedAt: now,
        updatedBy: user.uid,
      });
      await restoreSharedPackingCloud(
        trip.cloudId,
        snapshot.cloudId,
        user.uid,
        snapshot.text
      );
      return;
    }

    await db.checklistItems.put({
      ...snapshot,
      deleted: false,
      updatedAt: now,
    });
  };

  return {
    items: rawItems ?? [],
    isLoading: !authReady || (tripId !== undefined && rawItems === undefined),
    addChecklistItem,
    toggleChecklistItem,
    updateChecklistItem,
    deleteChecklistItem,
    restoreChecklistItem,
  };
}

export function useTripNotes(tripId: number | undefined): TripNote[] {
  const rows = useLiveQuery(async () => {
    if (tripId === undefined) return [] as TripNote[];
    const items = await db.tripNotes.where('tripId').equals(tripId).toArray();
    return items
      .filter((n) => !n.deleted)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [tripId]);

  return rows ?? [];
}

export function useTripComments(tripId: number | undefined): TripComment[] {
  const rows = useLiveQuery(async () => {
    if (tripId === undefined) return [] as TripComment[];
    const items = await db.tripComments.where('tripId').equals(tripId).toArray();
    const deduped = new Map<string, TripComment>();
    const localOnly: TripComment[] = [];
    for (const item of items) {
      if (item.cloudId) {
        const prev = deduped.get(item.cloudId);
        if (!prev || (item.updatedAt ?? 0) >= (prev.updatedAt ?? 0)) {
          deduped.set(item.cloudId, item);
        }
      } else {
        localOnly.push(item);
      }
    }
    return [...deduped.values(), ...localOnly]
      .filter((c) => !c.deleted)
      .sort((a, b) => a.createdAt - b.createdAt);
  }, [tripId]);

  return rows ?? [];
}

export function useTripActivity(tripId: number | undefined): TripActivity[] {
  const rows = useLiveQuery(async () => {
    if (tripId === undefined) return [] as TripActivity[];
    const items = await db.tripActivity.where('tripId').equals(tripId).toArray();
    return items
      .filter((a) => !a.deleted)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [tripId]);

  return rows ?? [];
}

export function useCommentActions(trip: Trip | undefined) {
  const { user } = useAuth();

  const addComment = async (
    targetType: TripComment['targetType'],
    targetId: string | undefined,
    text: string,
    targetLabel?: string
  ) => {
    const trimmed = text.trim();
    if (!trimmed || !trip?.id || !trip.cloudId) return;
    if (!user || !canEditTrip(trip, user.uid)) {
      throw new Error('Viewers cannot post comments on this shared trip.');
    }

    const authorName =
      user.displayName?.trim() || user.email?.split('@')[0] || 'Collaborator';
    const commentCloudId = await postTripCommentCloud(
      trip.cloudId,
      user.uid,
      authorName,
      user.photoURL,
      {
        targetType,
        targetId,
        text: trimmed,
        targetLabel,
      }
    );

    const now = Date.now();
    await db.transaction('rw', db.tripComments, async () => {
      const existing = await db.tripComments
        .where('cloudId')
        .equals(commentCloudId)
        .toArray();
      const payload: Omit<TripComment, 'id'> = {
        cloudId: commentCloudId,
        tripId: trip.id!,
        targetType,
        targetId,
        authorId: user.uid,
        authorName,
        authorPhoto: user.photoURL ?? undefined,
        text: trimmed,
        createdAt: now,
        updatedAt: now,
        updatedBy: user.uid,
        deleted: false,
      };
      if (existing.length > 0 && existing[0].id !== undefined) {
        const keepId = existing[0].id;
        await db.tripComments.update(keepId, {
          ...payload,
          id: keepId,
          createdAt: existing[0].createdAt || now,
        });
        const extraIds = existing
          .slice(1)
          .map((row) => row.id)
          .filter((id): id is number => id !== undefined);
        if (extraIds.length > 0) {
          await db.tripComments.bulkDelete(extraIds);
        }
      } else {
        await db.tripComments.add(payload);
      }
    });
  };

  const deleteComment = async (comment: TripComment) => {
    if (!trip?.cloudId || !comment.cloudId || comment.id === undefined || !user) return;
    const isAuthor = comment.authorId === user.uid;
    const owner = isTripOwner(trip, user.uid);
    if (!isAuthor && !owner) {
      throw new Error('Only the comment author or trip owner can remove this comment.');
    }

    const now = Date.now();
    await db.transaction('rw', db.tripComments, async () => {
      const matching = await db.tripComments
        .where('cloudId')
        .equals(comment.cloudId!)
        .toArray();
      if (matching.length > 0) {
        await Promise.all(
          matching
            .filter((row): row is TripComment & { id: number } => row.id !== undefined)
            .map((row) =>
              db.tripComments.update(row.id, {
                deleted: true,
                updatedAt: now,
                updatedBy: user.uid,
              })
            )
        );
      } else {
        await db.tripComments.update(comment.id!, {
          deleted: true,
          updatedAt: now,
          updatedBy: user.uid,
        });
      }
    });
    await softDeleteTripCommentCloud(trip.cloudId, comment.cloudId, user.uid);
  };

  return { addComment, deleteComment };
}

