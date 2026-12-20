import { type User } from 'firebase/auth';
import {
  FieldPath,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../db/index';
import type {
  ActivityTargetType,
  ChecklistItem,
  CommentTargetType,
  Expense,
  NewChecklistItem,
  NewExpense,
  NewPlace,
  NewTrip,
  NewTripSettlement,
  Place,
  Trip,
  TripActivity,
  TripComment,
  TripInvite,
  TripNote,
  TripRole,
  TripSettlement,
} from '../db/types';
import { auth, firestoreDb } from './config';
import { OperationType, handleFirestoreError } from './errorHandling';
import {
  buildCollabActivityCreatePayload,
  buildCollabCommentCreatePayload,
  buildCollabExpenseCreatePayload,
  buildCollabExpenseUpdatePayload,
  buildCollabInviteCreatePayload,
  buildCollabNoteCreatePayload,
  buildCollabNoteUpdatePayload,
  buildCollabPackingCreatePayload,
  buildCollabPackingUpdatePayload,
  buildCollabPresencePayload,
  buildCollabSettlementCreatePayload,
  buildCollabStopCreatePayload,
  buildCollabStopUpdatePayload,
  buildCollabTripCreatePayload,
  buildCollabTripUpdatePayload,
  buildInviteLinkPreviewPayload,
  buildPublicUserProfilePayload,
  buildRedemptionCreatePayload,
  generateCollabId,
  generateInviteToken,
  timestampToMillis,
} from './validators';
import { computeExpenseLockedFx } from '../features/budget/splitSettle';
import {
  clearPendingOpsByKeys,
  completePendingOp,
  dispatchQueuedCloudWrite,
  emitCollabConflictOnce,
  getPendingFieldsForEntity,
  getRecentLocalEditedFields,
  setFirestorePendingWritesFlag,
} from './syncStatusStore';

export interface PublicUserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
}

const publicProfileMemoryCache = new Map<string, PublicUserProfile>();
const publicProfileInFlight = new Map<string, Promise<PublicUserProfile | null>>();
const removingCloudTripIds = new Set<string>();
const sharingInFlightCloudIds = new Set<string>();

export function getCachedPublicMemberProfile(
  uid: string
): PublicUserProfile | undefined {
  return publicProfileMemoryCache.get(uid);
}

export async function upsertUserProfile(user: User): Promise<void> {
  const profilePath = `users/${user.uid}/private/profile`;
  const profileRef = doc(firestoreDb, 'users', user.uid, 'private', 'profile');
  const publicRef = doc(firestoreDb, 'users', user.uid, 'public', 'profile');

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

    // Keep non-PII public member profile updated for collaborator avatar stacks
    const publicPayload = buildPublicUserProfilePayload(user);
    await setDoc(publicRef, publicPayload, { merge: true });
    publicProfileMemoryCache.set(user.uid, {
      uid: user.uid,
      displayName: String(publicPayload.displayName ?? 'Tripmate Member'),
      photoURL:
        typeof publicPayload.photoURL === 'string'
          ? publicPayload.photoURL
          : undefined,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function fetchPublicMemberProfile(
  uid: string
): Promise<PublicUserProfile | null> {
  const cleanUid = uid.trim();
  if (!cleanUid) return null;

  const cached = publicProfileMemoryCache.get(cleanUid);
  if (cached) return cached;

  const existingReq = publicProfileInFlight.get(cleanUid);
  if (existingReq) return existingReq;

  const req = (async () => {
    try {
      const snap = await getDoc(
        doc(firestoreDb, 'users', cleanUid, 'public', 'profile')
      );
      if (!snap.exists()) return null;
      const data = snap.data();
      const profile: PublicUserProfile = {
        uid: cleanUid,
        displayName: String(data.displayName ?? 'Collaborator'),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
      };
      publicProfileMemoryCache.set(cleanUid, profile);
      return profile;
    } catch {
      return null;
    } finally {
      publicProfileInFlight.delete(cleanUid);
    }
  })();

  publicProfileInFlight.set(cleanUid, req);
  return req;
}

export async function fetchPublicMemberProfiles(
  uids: string[]
): Promise<Record<string, PublicUserProfile>> {
  const unique = Array.from(new Set(uids.map((u) => u.trim()).filter(Boolean)));
  const entries = await Promise.all(
    unique.map(async (uid) => {
      const profile = await fetchPublicMemberProfile(uid);
      return [uid, profile] as const;
    })
  );
  const result: Record<string, PublicUserProfile> = {};
  for (const [uid, profile] of entries) {
    if (profile) {
      result[uid] = profile;
    }
  }
  return result;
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

function mapCloudTripData(cloudId: string, data: Record<string, unknown>): Omit<Trip, 'id'> {
  return {
    cloudId,
    isShared: true,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
    members:
      data.members && typeof data.members === 'object'
        ? (data.members as Record<string, TripRole>)
        : undefined,
    hideBudgetFromViewers: Boolean(data.hideBudgetFromViewers),
    name: String(data.name ?? 'Untitled Trip'),
    destination: String(data.destination ?? ''),
    startDate: String(data.startDate ?? ''),
    endDate: String(data.endDate ?? ''),
    currency: String(data.currency ?? 'SGD'),
    budget: Number(data.budget ?? 0),
    exchangeRates:
      data.exchangeRates && typeof data.exchangeRates === 'object'
        ? (data.exchangeRates as Record<string, number>)
        : undefined,
    notes: typeof data.notes === 'string' ? data.notes : undefined,
    documents: Array.isArray(data.documents)
      ? (data.documents as Trip['documents'])
      : undefined,
    cover: typeof data.cover === 'string' ? data.cover : undefined,
    createdAt: timestampToMillis(data.createdAt),
    updatedAt: timestampToMillis(data.updatedAt),
    updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
    deleted: Boolean(data.deleted),
  };
}

/**
 * Migration: uploads a local IndexedDB trip and all of its child records
 * into collaborative Firestore `/trips/{tripId}` with subcollections,
 * keeping IndexedDB updated as the synced local cache.
 */
export async function shareLocalTripToCloud(
  localTripId: number,
  user: User
): Promise<string> {
  const localTrip = await db.trips.get(localTripId);
  if (!localTrip) {
    throw new Error('Local trip could not be found.');
  }
  if (localTrip.cloudId) {
    return localTrip.cloudId;
  }

  const cloudTripId = generateCollabId('trp');
  const tripPath = `trips/${cloudTripId}`;
  const actorName = (user.displayName || user.email || 'Owner').trim().slice(0, 120);

  const [allPlaces, allExpenses, allChecklist] = await Promise.all([
    db.places.where('tripId').equals(localTripId).toArray(),
    db.expenses.where('tripId').equals(localTripId).toArray(),
    db.checklistItems.where('tripId').equals(localTripId).toArray(),
  ]);

  const places = allPlaces.filter((p) => !p.deleted);
  const expenses = allExpenses.filter((e) => !e.deleted && e.amount > 0);
  const checklistItems = allChecklist.filter((i) => !i.deleted);

  const placeCloudIdByLocalId = new Map<number, string>();
  const childWrites: Array<{
    sub: 'stops' | 'expenses' | 'packing' | 'notes' | 'activity';
    docId: string;
    payload: Record<string, unknown>;
  }> = [];

  const updatedPlaces: Array<{ id: number; cloudId: string }> = [];
  for (const place of places) {
    const stopCloudId = place.cloudId || generateCollabId('stp');
    if (place.id !== undefined) {
      placeCloudIdByLocalId.set(place.id, stopCloudId);
      updatedPlaces.push({ id: place.id, cloudId: stopCloudId });
    }
    childWrites.push({
      sub: 'stops',
      docId: stopCloudId,
      payload: buildCollabStopCreatePayload(user.uid, place),
    });
  }

  const updatedExpenses: Array<{
    id: number;
    cloudId: string;
    stopId?: string;
    paidBy: string;
    splitBetween: string[];
    lockedFxRate?: number;
    lockedHomeCurrency: string;
  }> = [];
  for (const exp of expenses) {
    const expCloudId = exp.cloudId || generateCollabId('exp');
    const resolvedStopId =
      exp.placeId !== undefined
        ? placeCloudIdByLocalId.get(exp.placeId) ?? exp.stopId
        : exp.stopId;
    const fx = computeExpenseLockedFx(exp.currency, localTrip);
    const enrichedExp: Expense = {
      ...exp,
      paidBy: exp.paidBy?.trim() || user.uid,
      splitBetween:
        exp.splitBetween && exp.splitBetween.length > 0
          ? exp.splitBetween
          : [user.uid],
      lockedFxRate: exp.lockedFxRate ?? fx.lockedFxRate,
      lockedHomeCurrency: exp.lockedHomeCurrency ?? fx.lockedHomeCurrency,
    };
    if (exp.id !== undefined) {
      updatedExpenses.push({
        id: exp.id,
        cloudId: expCloudId,
        stopId: resolvedStopId,
        paidBy: enrichedExp.paidBy!,
        splitBetween: enrichedExp.splitBetween!,
        lockedFxRate: enrichedExp.lockedFxRate,
        lockedHomeCurrency: enrichedExp.lockedHomeCurrency!,
      });
    }
    childWrites.push({
      sub: 'expenses',
      docId: expCloudId,
      payload: buildCollabExpenseCreatePayload(user.uid, enrichedExp, resolvedStopId),
    });
  }

  const updatedChecklist: Array<{ id: number; cloudId: string }> = [];
  for (const item of checklistItems) {
    const pkgCloudId = item.cloudId || generateCollabId('pkg');
    if (item.id !== undefined) {
      updatedChecklist.push({ id: item.id, cloudId: pkgCloudId });
    }
    childWrites.push({
      sub: 'packing',
      docId: pkgCloudId,
      payload: buildCollabPackingCreatePayload(user.uid, item),
    });
  }

  const localNotesToCache: TripNote[] = [];
  if (localTrip.notes?.trim()) {
    const noteCloudId = generateCollabId('nt');
    const notePayload = buildCollabNoteCreatePayload(user.uid, {
      title: 'Trip Notes',
      content: localTrip.notes,
      category: 'notes',
    });
    childWrites.push({
      sub: 'notes',
      docId: noteCloudId,
      payload: notePayload,
    });
    localNotesToCache.push({
      cloudId: noteCloudId,
      tripId: localTripId,
      title: 'Trip Notes',
      content: localTrip.notes,
      category: 'notes',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      updatedBy: user.uid,
      deleted: false,
    });
  }

  for (const docItem of localTrip.documents ?? []) {
    const noteCloudId = generateCollabId('nt');
    const notePayload = buildCollabNoteCreatePayload(user.uid, {
      title: docItem.title || 'Document',
      content: docItem.details ?? '',
      category: docItem.type,
      reference: docItem.reference,
    });
    childWrites.push({
      sub: 'notes',
      docId: noteCloudId,
      payload: notePayload,
    });
    localNotesToCache.push({
      cloudId: noteCloudId,
      tripId: localTripId,
      title: docItem.title || 'Document',
      content: docItem.details ?? '',
      category: docItem.type,
      reference: docItem.reference,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      updatedBy: user.uid,
      deleted: false,
    });
  }

  const initialActivityId = generateCollabId('act');
  const activitySummary = `${actorName} enabled cloud sharing for "${localTrip.name}"`.slice(
    0,
    280
  );
  childWrites.push({
    sub: 'activity',
    docId: initialActivityId,
    payload: buildCollabActivityCreatePayload(user.uid, actorName, {
      action: 'trip_shared',
      targetType: 'trip',
      targetId: cloudTripId,
      summary: activitySummary,
    }),
  });

  sharingInFlightCloudIds.add(cloudTripId);
  try {
    // 1. Write parent trip doc first so subcollection security rules (`isParentEditor`/`isParentOwner`) succeed
    await setDoc(
      doc(firestoreDb, 'trips', cloudTripId),
      buildCollabTripCreatePayload(user.uid, {
        ...localTrip,
        hideBudgetFromViewers: Boolean(localTrip.hideBudgetFromViewers),
      })
    );

    // 2. Write subcollection documents in 400-operation batches
    for (let i = 0; i < childWrites.length; i += 400) {
      const batch = writeBatch(firestoreDb);
      const chunk = childWrites.slice(i, i + 400);
      chunk.forEach((entry) => {
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, entry.sub, entry.docId),
          entry.payload
        );
      });
      await batch.commit();
    }

    // 3. Mark IndexedDB records as synced cloud cache
    const now = Date.now();
    await db.transaction(
      'rw',
      [
        db.trips,
        db.places,
        db.expenses,
        db.checklistItems,
        db.tripNotes,
        db.tripActivity,
      ],
      async () => {
        await db.trips.update(localTripId, {
          cloudId: cloudTripId,
          isShared: true,
          ownerId: user.uid,
          members: { [user.uid]: 'owner' },
          hideBudgetFromViewers: Boolean(localTrip.hideBudgetFromViewers),
          updatedAt: now,
          updatedBy: user.uid,
          deleted: false,
        });

        for (const p of updatedPlaces) {
          await db.places.update(p.id, {
            cloudId: p.cloudId,
            updatedAt: now,
            updatedBy: user.uid,
            deleted: false,
          });
        }

        for (const exp of updatedExpenses) {
          await db.expenses.update(exp.id, {
            cloudId: exp.cloudId,
            stopId: exp.stopId,
            paidBy: exp.paidBy,
            splitBetween: exp.splitBetween,
            lockedFxRate: exp.lockedFxRate,
            lockedHomeCurrency: exp.lockedHomeCurrency,
            updatedAt: now,
            updatedBy: user.uid,
            deleted: false,
          });
        }

        for (const item of updatedChecklist) {
          await db.checklistItems.update(item.id, {
            cloudId: item.cloudId,
            updatedAt: now,
            updatedBy: user.uid,
            deleted: false,
          });
        }

        if (localNotesToCache.length > 0) {
          await db.tripNotes.bulkPut(localNotesToCache);
        }

        const initialActivity: TripActivity = {
          cloudId: initialActivityId,
          tripId: localTripId,
          actorId: user.uid,
          actorName,
          action: 'trip_shared',
          targetType: 'trip',
          targetId: cloudTripId,
          summary: activitySummary,
          createdAt: now,
          updatedAt: now,
          updatedBy: user.uid,
          deleted: false,
        };
        await db.tripActivity.put(initialActivity);
      }
    );

    return cloudTripId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, tripPath);
  } finally {
    sharingInFlightCloudIds.delete(cloudTripId);
  }
}

function getActorDisplayName(fallback = 'Collaborator'): string {
  const u = auth.currentUser;
  const raw = u?.displayName || u?.email?.split('@')[0] || fallback;
  return raw.trim().slice(0, 120) || fallback;
}

function toFirstName(name: string): string {
  const clean = name.trim();
  if (!clean) return 'A collaborator';
  const part = clean.split(/\s+/)[0];
  return part || clean;
}

function stableFieldEquals(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null && b == null) return true;
  if (typeof a !== typeof b) return false;
  if (typeof a === 'object') {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  return false;
}

function mergeFieldsWithPendingOps<T extends Record<string, unknown>>(
  entityKey: string,
  incoming: T,
  existing: T | undefined,
  docHasPendingWrites: boolean
): T {
  if (!existing) return incoming;
  const queuedFields = getPendingFieldsForEntity(entityKey);
  if (!queuedFields && !docHasPendingWrites) {
    return incoming;
  }
  // If Firestore itself says local writes are pending, Firestore's cache already holds them.
  // If Firestore snapshot came from cache/server while offline queue still tracks pending fields,
  // preserve those pending local fields on this item so offline edits aren't clobbered.
  if (!queuedFields) return incoming;
  const merged = { ...incoming };
  for (const field of queuedFields) {
    if (field in existing) {
      (merged as Record<string, unknown>)[field] = existing[field];
    }
  }
  return merged;
}

interface ConflictUndoTarget {
  kind: 'trip' | 'stop' | 'expense' | 'packing';
  cloudTripId: string;
  entityCloudId: string;
  localId: number;
  ownerId?: string;
}

function cloneConflictFieldValue(value: unknown): unknown {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  try {
    return typeof structuredClone === 'function'
      ? structuredClone(value)
      : JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

async function restoreConflictFieldsCloud(
  target: ConflictUndoTarget,
  previousFields: Record<string, unknown>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const now = Date.now();

  if (target.kind === 'trip') {
    const patch = previousFields as Partial<Omit<Trip, 'id' | 'createdAt'>>;
    await db.trips.update(target.localId, {
      ...patch,
      updatedAt: now,
      updatedBy: uid,
    });
    await updateSharedTripCloud(target.cloudTripId, uid, patch, {
      isOwner: target.ownerId === uid,
      ownerId: target.ownerId,
    });
    return;
  }

  if (target.kind === 'stop') {
    const patch = previousFields as Partial<Omit<Place, 'id' | 'tripId'>>;
    await db.places.update(target.localId, {
      ...patch,
      updatedAt: now,
      updatedBy: uid,
    });
    await updateSharedStopCloud(target.cloudTripId, target.entityCloudId, uid, patch);
    return;
  }

  if (target.kind === 'expense') {
    const patch = previousFields as Partial<Omit<Expense, 'id' | 'tripId'>>;
    await db.expenses.update(target.localId, {
      ...patch,
      updatedAt: now,
      updatedBy: uid,
    });
    await updateSharedExpenseCloud(
      target.cloudTripId,
      target.entityCloudId,
      uid,
      patch
    );
    return;
  }

  if (target.kind === 'packing') {
    const patch = previousFields as Partial<Omit<ChecklistItem, 'id' | 'tripId'>>;
    await db.checklistItems.update(target.localId, {
      ...patch,
      updatedAt: now,
      updatedBy: uid,
    });
    await updateSharedPackingCloud(target.cloudTripId, target.entityCloudId, uid, patch);
  }
}

function checkSameFieldConcurrentConflict<T extends Record<string, unknown>>(params: {
  entityKey: string;
  existing: T | undefined;
  incoming: T;
  compareFields: string[];
  currentUid: string | undefined;
  remoteUpdatedBy: string | undefined;
  remoteUpdatedAt: number;
  fromCache: boolean;
  docHasPendingWrites: boolean;
  undoTarget?: ConflictUndoTarget;
}) {
  const {
    entityKey,
    existing,
    incoming,
    compareFields,
    currentUid,
    remoteUpdatedBy,
    remoteUpdatedAt,
    fromCache,
    docHasPendingWrites,
    undoTarget,
  } = params;

  if (
    fromCache ||
    docHasPendingWrites ||
    !existing ||
    !currentUid ||
    !remoteUpdatedBy ||
    remoteUpdatedBy === currentUid
  ) {
    return;
  }

  const recentFields = getRecentLocalEditedFields(entityKey);
  const existingUpdatedAt =
    typeof existing.updatedAt === 'number' ? existing.updatedAt : 0;
  const wasAlsoRecentlyEditedByMe =
    Boolean(recentFields) ||
    (existing.updatedBy === currentUid &&
      Math.abs(remoteUpdatedAt - existingUpdatedAt) <= 120_000);

  if (!wasAlsoRecentlyEditedByMe) return;

  const changedFields = compareFields.filter(
    (field) => !stableFieldEquals(existing[field], incoming[field])
  );
  if (changedFields.length === 0) return;

  const overlappingSameField =
    !recentFields ||
    recentFields.has('*') ||
    changedFields.some((field) => recentFields.has(field));

  if (!overlappingSameField) return;

  const previousFields: Record<string, unknown> = {};
  for (const field of changedFields) {
    previousFields[field] = cloneConflictFieldValue(existing[field]);
  }
  const onUndo = undoTarget
    ? () => restoreConflictFieldsCloud(undoTarget, previousFields)
    : undefined;

  const dedupeKey = `${entityKey}:${remoteUpdatedBy}:${remoteUpdatedAt}`;
  const cachedProfile = getCachedPublicMemberProfile(remoteUpdatedBy);

  if (cachedProfile?.displayName) {
    const shortName = toFirstName(cachedProfile.displayName);
    emitCollabConflictOnce(dedupeKey, {
      actorUid: remoteUpdatedBy,
      actorName: shortName,
      message: `${shortName} also edited this`,
      entityKey,
      onUndo,
    });
    return;
  }

  void fetchPublicMemberProfile(remoteUpdatedBy).then((profile) => {
    const shortName = profile?.displayName
      ? toFirstName(profile.displayName)
      : 'A collaborator';
    emitCollabConflictOnce(dedupeKey, {
      actorUid: remoteUpdatedBy,
      actorName: shortName,
      message: `${shortName} also edited this`,
      entityKey,
      onUndo,
    });
  });
}

/**
 * Keeps IndexedDB synchronized with all Firestore shared trips the signed-in user belongs to.
 * Local-only trips (`!trip.cloudId`) are left completely untouched.
 */
export function syncSharedTripsCollectionToCache(
  uid: string,
  onError?: (err: Error) => void
): Unsubscribe {
  const tripsPath = 'trips';
  const q = query(
    collection(firestoreDb, 'trips'),
    where(new FieldPath('members', uid), 'in', ['owner', 'editor', 'viewer']),
    limit(50)
  );

  let writeChain = Promise.resolve();

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      setFirestorePendingWritesFlag(snapshot.metadata.hasPendingWrites);

      writeChain = writeChain
        .then(async () => {
          const remoteTrips = snapshot.docs.map((d) => ({
            cloudId: d.id,
            hasPendingWrites: d.metadata.hasPendingWrites,
            mapped: mapCloudTripData(d.id, d.data() as Record<string, unknown>),
          }));
          const remoteByCloudId = new Map(
            remoteTrips.map((entry) => [entry.cloudId, entry.mapped])
          );

          const toCascadeDelete: number[] = [];

          await db.transaction('rw', db.trips, async () => {
            const allCached = await db.trips.toArray();
            const existingByCloudId = new Map<string, Trip>();

            for (const row of allCached) {
              if (row.cloudId) {
                existingByCloudId.set(row.cloudId, row);
              }
            }

            for (const { cloudId, hasPendingWrites, mapped } of remoteTrips) {
              if (
                removingCloudTripIds.has(cloudId) ||
                sharingInFlightCloudIds.has(cloudId)
              ) {
                continue;
              }
              const entityKey = `trip:${cloudId}`;
              if (!hasPendingWrites && !snapshot.metadata.fromCache) {
                completePendingOp(entityKey);
              }

              const existing = existingByCloudId.get(cloudId);
              if (existing?.id !== undefined) {
                checkSameFieldConcurrentConflict({
                  entityKey,
                  existing: existing as unknown as Record<string, unknown>,
                  incoming: mapped as unknown as Record<string, unknown>,
                  compareFields: [
                    'name',
                    'destination',
                    'startDate',
                    'endDate',
                    'currency',
                    'budget',
                    'exchangeRates',
                    'notes',
                    'documents',
                    'cover',
                    'hideBudgetFromViewers',
                  ],
                  currentUid: uid,
                  remoteUpdatedBy: mapped.updatedBy,
                  remoteUpdatedAt: mapped.updatedAt,
                  fromCache: snapshot.metadata.fromCache,
                  docHasPendingWrites: hasPendingWrites,
                  undoTarget: {
                    kind: 'trip',
                    cloudTripId: cloudId,
                    entityCloudId: cloudId,
                    localId: existing.id,
                    ownerId: existing.ownerId,
                  },
                });

                const merged = mergeFieldsWithPendingOps(
                  entityKey,
                  mapped as unknown as Record<string, unknown>,
                  existing as unknown as Record<string, unknown>,
                  hasPendingWrites
                ) as unknown as Omit<Trip, 'id'>;

                await db.trips.update(existing.id, {
                  ...merged,
                  id: existing.id,
                });
              } else if (!hasPendingWrites) {
                await db.trips.add(mapped);
              }
            }

            if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
              for (const row of allCached) {
                if (
                  row.cloudId &&
                  row.id !== undefined &&
                  !removingCloudTripIds.has(row.cloudId) &&
                  !sharingInFlightCloudIds.has(row.cloudId) &&
                  !remoteByCloudId.has(row.cloudId) &&
                  (row.members?.[uid] !== undefined || row.ownerId === uid)
                ) {
                  toCascadeDelete.push(row.id);
                }
              }
            }
          });

          for (const localId of toCascadeDelete) {
            await db.deleteTripCascade(localId);
          }
        })
        .catch((err) => {
          console.error('Failed syncing shared trips into local cache:', err);
        });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, tripsPath);
      } catch (wrapped) {
        onError?.(wrapped as Error);
      }
    }
  );
}

interface ChildSubscriptionEntry {
  refCount: number;
  unsubscribe: () => void;
  key: string;
}

const activeChildSubscriptions = new Map<string, ChildSubscriptionEntry>();
const activePresenceUnsubscribes = new Map<string, Set<() => void>>();

function forceUnsubscribeCloudTripListeners(cloudTripId: string): void {
  const childEntries = Array.from(activeChildSubscriptions.entries());
  for (const [key, entry] of childEntries) {
    if (key.split('::')[1] === cloudTripId) {
      try {
        entry.unsubscribe();
      } catch {
        // Ignore unsubscribe cleanup errors
      }
      activeChildSubscriptions.delete(key);
    }
  }

  const presenceSet = activePresenceUnsubscribes.get(cloudTripId);
  if (presenceSet) {
    for (const unsub of Array.from(presenceSet)) {
      try {
        unsub();
      } catch {
        // Ignore unsubscribe cleanup errors
      }
    }
    activePresenceUnsubscribes.delete(cloudTripId);
  }
}

async function handleSubcollectionListenerError(
  cloudTripId: string,
  subcollection: string,
  error: unknown,
  onError?: (err: Error) => void
): Promise<void> {
  const path = `trips/${cloudTripId}/${subcollection}`;
  if (removingCloudTripIds.has(cloudTripId)) {
    return;
  }

  const code = (error as { code?: string })?.code;
  if (code === 'permission-denied') {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      return;
    }
    try {
      const tripRef = doc(firestoreDb, 'trips', cloudTripId);
      const tripSnap =
        typeof navigator === 'undefined' || navigator.onLine
          ? await getDocFromServer(tripRef)
          : await getDoc(tripRef);
      if (!tripSnap.exists()) {
        return;
      }
      const data = tripSnap.data() as Record<string, unknown>;
      if (data.deleted === true) {
        return;
      }
      const members = data.members as Record<string, unknown> | undefined;
      const memberRole = members?.[uid];
      if (!memberRole) {
        return;
      }
      if (
        (subcollection === 'expenses' || subcollection === 'settlements') &&
        memberRole === 'viewer' &&
        data.hideBudgetFromViewers === true
      ) {
        return;
      }
    } catch (lookupErr) {
      const lookupCode = (lookupErr as { code?: string })?.code;
      if (
        lookupCode === 'permission-denied' ||
        lookupCode === 'unavailable' ||
        lookupCode === 'not-found'
      ) {
        return;
      }
    }
  }

  try {
    handleFirestoreError(error, OperationType.LIST, path);
  } catch (wrapped) {
    onError?.(wrapped as Error);
  }
}

function buildChildSyncKey(
  localTripId: number,
  cloudTripId: string,
  role: TripRole,
  hideBudgetFromViewers: boolean
): string {
  return `${localTripId}::${cloudTripId}::${role}::${hideBudgetFromViewers ? 1 : 0}`;
}

export function acquireSharedTripChildrenSync(
  localTripId: number,
  cloudTripId: string,
  role: TripRole,
  hideBudgetFromViewers: boolean,
  onError?: (err: Error) => void
): () => void {
  if (removingCloudTripIds.has(cloudTripId)) {
    return () => {};
  }

  const key = buildChildSyncKey(localTripId, cloudTripId, role, hideBudgetFromViewers);
  const existing = activeChildSubscriptions.get(key);
  if (existing) {
    existing.refCount += 1;
    return () => {
      const current = activeChildSubscriptions.get(key);
      if (!current) return;
      current.refCount -= 1;
      if (current.refCount <= 0) {
        current.unsubscribe();
        activeChildSubscriptions.delete(key);
      }
    };
  }

  const unsubs: Unsubscribe[] = [];
  const currentUid = auth.currentUser?.uid;

  // 1. Stops -> db.places
  let stopsChain = Promise.resolve();
  unsubs.push(
    onSnapshot(
      query(collection(firestoreDb, 'trips', cloudTripId, 'stops'), limit(500)),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (removingCloudTripIds.has(cloudTripId)) return;
        setFirestorePendingWritesFlag(snapshot.metadata.hasPendingWrites);

        stopsChain = stopsChain
          .then(async () => {
            if (removingCloudTripIds.has(cloudTripId)) return;
            const remoteIds = new Set<string>();
            await db.transaction('rw', db.places, async () => {
              const current = await db.places.where('tripId').equals(localTripId).toArray();
              const byCloudId = new Map<string, Place>();
              for (const row of current) {
                if (row.cloudId) byCloudId.set(row.cloudId, row);
              }

              for (const d of snapshot.docs) {
                const data = d.data();
                const entityKey = `stop:${d.id}`;
                const docHasPending = d.metadata.hasPendingWrites;
                if (!docHasPending && !snapshot.metadata.fromCache) {
                  completePendingOp(entityKey);
                }

                remoteIds.add(d.id);
                const mapped: Omit<Place, 'id'> = {
                  cloudId: d.id,
                  tripId: localTripId,
                  day: Number(data.day ?? 1),
                  order: Number(data.order ?? 0),
                  name: String(data.name ?? 'Stop'),
                  lat: Number(data.lat ?? 0),
                  lng: Number(data.lng ?? 0),
                  category: data.category,
                  notes: typeof data.notes === 'string' ? data.notes : undefined,
                  time: typeof data.time === 'string' ? data.time : undefined,
                  status: data.status,
                  flightDetails: data.flightDetails,
                  lodgingDetails: data.lodgingDetails,
                  transitDetails: data.transitDetails,
                  createdAt: timestampToMillis(data.createdAt),
                  updatedAt: timestampToMillis(data.updatedAt),
                  updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
                  deleted: Boolean(data.deleted),
                };

                const match = byCloudId.get(d.id);
                if (match?.id !== undefined) {
                  checkSameFieldConcurrentConflict({
                    entityKey,
                    existing: match as unknown as Record<string, unknown>,
                    incoming: mapped as unknown as Record<string, unknown>,
                    compareFields: [
                      'name',
                      'day',
                      'order',
                      'notes',
                      'time',
                      'category',
                      'status',
                      'lat',
                      'lng',
                      'flightDetails',
                      'lodgingDetails',
                      'transitDetails',
                      'deleted',
                    ],
                    currentUid,
                    remoteUpdatedBy: mapped.updatedBy,
                    remoteUpdatedAt: mapped.updatedAt ?? Date.now(),
                    fromCache: snapshot.metadata.fromCache,
                    docHasPendingWrites: docHasPending,
                    undoTarget: {
                      kind: 'stop',
                      cloudTripId,
                      entityCloudId: d.id,
                      localId: match.id,
                    },
                  });

                  const merged = mergeFieldsWithPendingOps(
                    entityKey,
                    mapped as unknown as Record<string, unknown>,
                    match as unknown as Record<string, unknown>,
                    docHasPending
                  ) as unknown as Omit<Place, 'id'>;

                  await db.places.update(match.id, { ...merged, id: match.id });
                } else {
                  await db.places.add(mapped);
                }
              }

              if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
                for (const row of current) {
                  if (row.cloudId && row.id !== undefined && !remoteIds.has(row.cloudId)) {
                    await db.places.delete(row.id);
                  }
                }
              }
            });
          })
          .catch((err) => console.error('Stops cache sync error:', err));
      },
      (error) => {
        void handleSubcollectionListenerError(cloudTripId, 'stops', error, onError);
      }
    )
  );

  // 2. Expenses -> db.expenses (only if viewer is allowed to view budget)
  const canReadBudget = role !== 'viewer' || !hideBudgetFromViewers;
  if (canReadBudget) {
    let expensesChain = Promise.resolve();
    unsubs.push(
      onSnapshot(
        query(collection(firestoreDb, 'trips', cloudTripId, 'expenses'), limit(500)),
        { includeMetadataChanges: true },
        (snapshot) => {
          if (removingCloudTripIds.has(cloudTripId)) return;
          setFirestorePendingWritesFlag(snapshot.metadata.hasPendingWrites);

          expensesChain = expensesChain
            .then(async () => {
              if (removingCloudTripIds.has(cloudTripId)) return;
              const remoteIds = new Set<string>();
              await db.transaction('rw', [db.expenses, db.places], async () => {
                const [currentExpenses, currentPlaces] = await Promise.all([
                  db.expenses.where('tripId').equals(localTripId).toArray(),
                  db.places.where('tripId').equals(localTripId).toArray(),
                ]);
                const expByCloudId = new Map<string, Expense>();
                for (const row of currentExpenses) {
                  if (row.cloudId) expByCloudId.set(row.cloudId, row);
                }
                const placeIdByCloudId = new Map<string, number>();
                for (const p of currentPlaces) {
                  if (p.cloudId && p.id !== undefined) {
                    placeIdByCloudId.set(p.cloudId, p.id);
                  }
                }

                for (const d of snapshot.docs) {
                  const data = d.data();
                  const entityKey = `expense:${d.id}`;
                  const docHasPending = d.metadata.hasPendingWrites;
                  if (!docHasPending && !snapshot.metadata.fromCache) {
                    completePendingOp(entityKey);
                  }

                  remoteIds.add(d.id);
                  const stopCloudId =
                    typeof data.stopId === 'string' && data.stopId.trim()
                      ? data.stopId.trim()
                      : undefined;
                  const resolvedPlaceId = stopCloudId
                    ? placeIdByCloudId.get(stopCloudId)
                    : undefined;

                  const mapped: Omit<Expense, 'id'> = {
                    cloudId: d.id,
                    tripId: localTripId,
                    amount: Number(data.amount ?? 0),
                    currency: String(data.currency ?? 'SGD'),
                    category: data.category,
                    date: String(data.date ?? ''),
                    note: String(data.note ?? ''),
                    stopId: stopCloudId,
                    placeId: resolvedPlaceId,
                    paidBy: typeof data.paidBy === 'string' ? data.paidBy : undefined,
                    splitBetween: Array.isArray(data.splitBetween)
                      ? data.splitBetween.filter(
                          (u): u is string => typeof u === 'string' && u.trim().length > 0
                        )
                      : undefined,
                    lockedFxRate:
                      typeof data.lockedFxRate === 'number' &&
                      Number.isFinite(data.lockedFxRate) &&
                      data.lockedFxRate > 0
                        ? data.lockedFxRate
                        : undefined,
                    lockedHomeCurrency:
                      typeof data.lockedHomeCurrency === 'string' &&
                      data.lockedHomeCurrency.trim()
                        ? data.lockedHomeCurrency.trim()
                        : undefined,
                    createdAt: timestampToMillis(data.createdAt),
                    updatedAt: timestampToMillis(data.updatedAt),
                    updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
                    deleted: Boolean(data.deleted),
                  };

                  const match = expByCloudId.get(d.id);
                  if (match?.id !== undefined) {
                    checkSameFieldConcurrentConflict({
                      entityKey,
                      existing: match as unknown as Record<string, unknown>,
                      incoming: mapped as unknown as Record<string, unknown>,
                      compareFields: [
                        'amount',
                        'currency',
                        'category',
                        'date',
                        'note',
                        'paidBy',
                        'splitBetween',
                        'lockedFxRate',
                        'lockedHomeCurrency',
                        'stopId',
                        'deleted',
                      ],
                      currentUid,
                      remoteUpdatedBy: mapped.updatedBy,
                      remoteUpdatedAt: mapped.updatedAt ?? Date.now(),
                      fromCache: snapshot.metadata.fromCache,
                      docHasPendingWrites: docHasPending,
                      undoTarget: {
                        kind: 'expense',
                        cloudTripId,
                        entityCloudId: d.id,
                        localId: match.id,
                      },
                    });

                    const merged = mergeFieldsWithPendingOps(
                      entityKey,
                      mapped as unknown as Record<string, unknown>,
                      match as unknown as Record<string, unknown>,
                      docHasPending
                    ) as unknown as Omit<Expense, 'id'>;

                    await db.expenses.update(match.id, { ...merged, id: match.id });
                  } else {
                    await db.expenses.add(mapped);
                  }
                }

                if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
                  for (const row of currentExpenses) {
                    if (row.cloudId && row.id !== undefined && !remoteIds.has(row.cloudId)) {
                      await db.expenses.delete(row.id);
                    }
                  }
                }
              });
            })
            .catch((err) => console.error('Expenses cache sync error:', err));
        },
        (error) => {
          void handleSubcollectionListenerError(cloudTripId, 'expenses', error, onError);
        }
      )
    );
  } else {
    void db.expenses.where('tripId').equals(localTripId).delete();
  }

  // 2b. Settlements -> db.tripSettlements (only if viewer is allowed to view budget)
  if (canReadBudget) {
    let settlementsChain = Promise.resolve();
    unsubs.push(
      onSnapshot(
        query(collection(firestoreDb, 'trips', cloudTripId, 'settlements'), limit(500)),
        { includeMetadataChanges: true },
        (snapshot) => {
          if (removingCloudTripIds.has(cloudTripId)) return;
          setFirestorePendingWritesFlag(snapshot.metadata.hasPendingWrites);

          settlementsChain = settlementsChain
            .then(async () => {
              if (removingCloudTripIds.has(cloudTripId)) return;
              const remoteIds = new Set<string>();
              await db.transaction('rw', db.tripSettlements, async () => {
                const current = await db.tripSettlements
                  .where('tripId')
                  .equals(localTripId)
                  .toArray();
                const byCloudId = new Map<string, TripSettlement>();
                for (const row of current) {
                  if (row.cloudId) byCloudId.set(row.cloudId, row);
                }

                for (const d of snapshot.docs) {
                  const data = d.data();
                  const entityKey = `settlement:${d.id}`;
                  const docHasPending = d.metadata.hasPendingWrites;
                  if (!docHasPending && !snapshot.metadata.fromCache) {
                    completePendingOp(entityKey);
                  }

                  remoteIds.add(d.id);
                  const mapped: Omit<TripSettlement, 'id'> = {
                    cloudId: d.id,
                    tripId: localTripId,
                    fromUid: String(data.fromUid ?? ''),
                    toUid: String(data.toUid ?? ''),
                    amount: Number(data.amount ?? 0),
                    currency: String(data.currency ?? 'SGD'),
                    note: typeof data.note === 'string' ? data.note : undefined,
                    date: String(data.date ?? ''),
                    createdAt: timestampToMillis(data.createdAt),
                    updatedAt: timestampToMillis(data.updatedAt),
                    updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
                    deleted: Boolean(data.deleted),
                  };

                  const match = byCloudId.get(d.id);
                  if (match?.id !== undefined) {
                    const merged = mergeFieldsWithPendingOps(
                      entityKey,
                      mapped as unknown as Record<string, unknown>,
                      match as unknown as Record<string, unknown>,
                      docHasPending
                    ) as unknown as Omit<TripSettlement, 'id'>;

                    await db.tripSettlements.update(match.id, {
                      ...merged,
                      id: match.id,
                    });
                  } else {
                    await db.tripSettlements.add(mapped);
                  }
                }

                if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
                  for (const row of current) {
                    if (row.cloudId && row.id !== undefined && !remoteIds.has(row.cloudId)) {
                      await db.tripSettlements.delete(row.id);
                    }
                  }
                }
              });
            })
            .catch((err) => console.error('Settlements cache sync error:', err));
        },
        (error) => {
          void handleSubcollectionListenerError(cloudTripId, 'settlements', error, onError);
        }
      )
    );
  } else {
    void db.tripSettlements.where('tripId').equals(localTripId).delete();
  }

  // 3. Packing -> db.checklistItems
  let packingChain = Promise.resolve();
  unsubs.push(
    onSnapshot(
      query(collection(firestoreDb, 'trips', cloudTripId, 'packing'), limit(500)),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (removingCloudTripIds.has(cloudTripId)) return;
        setFirestorePendingWritesFlag(snapshot.metadata.hasPendingWrites);

        packingChain = packingChain
          .then(async () => {
            if (removingCloudTripIds.has(cloudTripId)) return;
            const remoteIds = new Set<string>();
            await db.transaction('rw', db.checklistItems, async () => {
              const current = await db.checklistItems
                .where('tripId')
                .equals(localTripId)
                .toArray();
              const byCloudId = new Map<string, ChecklistItem>();
              for (const row of current) {
                if (row.cloudId) byCloudId.set(row.cloudId, row);
              }

              for (const d of snapshot.docs) {
                const data = d.data();
                const entityKey = `packing:${d.id}`;
                const docHasPending = d.metadata.hasPendingWrites;
                if (!docHasPending && !snapshot.metadata.fromCache) {
                  completePendingOp(entityKey);
                }

                remoteIds.add(d.id);
                const mapped: Omit<ChecklistItem, 'id'> = {
                  cloudId: d.id,
                  tripId: localTripId,
                  text: String(data.text ?? ''),
                  completed: Boolean(data.completed),
                  category: typeof data.category === 'string' ? data.category : undefined,
                  order: Number(data.order ?? 0),
                  createdAt: timestampToMillis(data.createdAt),
                  updatedAt: timestampToMillis(data.updatedAt),
                  updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
                  deleted: Boolean(data.deleted),
                };

                const match = byCloudId.get(d.id);
                if (match?.id !== undefined) {
                  checkSameFieldConcurrentConflict({
                    entityKey,
                    existing: match as unknown as Record<string, unknown>,
                    incoming: mapped as unknown as Record<string, unknown>,
                    compareFields: ['text', 'completed', 'category', 'order', 'deleted'],
                    currentUid,
                    remoteUpdatedBy: mapped.updatedBy,
                    remoteUpdatedAt: mapped.updatedAt ?? Date.now(),
                    fromCache: snapshot.metadata.fromCache,
                    docHasPendingWrites: docHasPending,
                    undoTarget: {
                      kind: 'packing',
                      cloudTripId,
                      entityCloudId: d.id,
                      localId: match.id,
                    },
                  });

                  const merged = mergeFieldsWithPendingOps(
                    entityKey,
                    mapped as unknown as Record<string, unknown>,
                    match as unknown as Record<string, unknown>,
                    docHasPending
                  ) as unknown as Omit<ChecklistItem, 'id'>;

                  await db.checklistItems.update(match.id, { ...merged, id: match.id });
                } else {
                  await db.checklistItems.add(mapped);
                }
              }

              if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
                for (const row of current) {
                  if (row.cloudId && row.id !== undefined && !remoteIds.has(row.cloudId)) {
                    await db.checklistItems.delete(row.id);
                  }
                }
              }
            });
          })
          .catch((err) => console.error('Packing cache sync error:', err));
      },
      (error) => {
        void handleSubcollectionListenerError(cloudTripId, 'packing', error, onError);
      }
    )
  );

  // 4. Notes -> db.tripNotes
  let notesChain = Promise.resolve();
  unsubs.push(
    onSnapshot(
      query(collection(firestoreDb, 'trips', cloudTripId, 'notes'), limit(500)),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (removingCloudTripIds.has(cloudTripId)) return;
        setFirestorePendingWritesFlag(snapshot.metadata.hasPendingWrites);
        notesChain = notesChain
          .then(async () => {
            if (removingCloudTripIds.has(cloudTripId)) return;
            await db.transaction('rw', db.tripNotes, async () => {
              const current = await db.tripNotes.where('tripId').equals(localTripId).toArray();
              const byCloudId = new Map<string, TripNote>();
              for (const row of current) {
                if (row.cloudId) byCloudId.set(row.cloudId, row);
              }
              const remoteIds = new Set<string>();

              for (const d of snapshot.docs) {
                remoteIds.add(d.id);
                const data = d.data();
                const mapped: Omit<TripNote, 'id'> = {
                  cloudId: d.id,
                  tripId: localTripId,
                  title: String(data.title ?? 'Note'),
                  content: String(data.content ?? ''),
                  category: typeof data.category === 'string' ? data.category : undefined,
                  reference: typeof data.reference === 'string' ? data.reference : undefined,
                  createdAt: timestampToMillis(data.createdAt),
                  updatedAt: timestampToMillis(data.updatedAt),
                  updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
                  deleted: Boolean(data.deleted),
                };

                const match = byCloudId.get(d.id);
                if (match?.id !== undefined) {
                  await db.tripNotes.update(match.id, { ...mapped, id: match.id });
                } else {
                  await db.tripNotes.add(mapped);
                }
              }

              if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
                for (const row of current) {
                  if (row.cloudId && row.id !== undefined && !remoteIds.has(row.cloudId)) {
                    await db.tripNotes.delete(row.id);
                  }
                }
              }
            });
          })
          .catch((err) => console.error('Notes cache sync error:', err));
      },
      (error) => {
        void handleSubcollectionListenerError(cloudTripId, 'notes', error, onError);
      }
    )
  );

  // 5. Comments -> db.tripComments
  let commentsChain = Promise.resolve();
  unsubs.push(
    onSnapshot(
      query(collection(firestoreDb, 'trips', cloudTripId, 'comments'), limit(150)),
      (snapshot) => {
        if (removingCloudTripIds.has(cloudTripId)) return;
        commentsChain = commentsChain
          .then(async () => {
            if (removingCloudTripIds.has(cloudTripId)) return;
            await db.transaction('rw', db.tripComments, async () => {
              const current = await db.tripComments
                .where('tripId')
                .equals(localTripId)
                .toArray();
              const byCloudId = new Map<string, TripComment>();
              const duplicateIds: number[] = [];
              for (const row of current) {
                if (!row.cloudId) continue;
                if (byCloudId.has(row.cloudId)) {
                  if (row.id !== undefined) duplicateIds.push(row.id);
                } else {
                  byCloudId.set(row.cloudId, row);
                }
              }

              for (const d of snapshot.docs) {
                const data = d.data();
                if (!snapshot.metadata.fromCache && !d.metadata.hasPendingWrites) {
                  completePendingOp(`comment:${d.id}`);
                }
                const mapped: Omit<TripComment, 'id'> = {
                  cloudId: d.id,
                  tripId: localTripId,
                  targetType: (data.targetType as CommentTargetType) ?? 'trip',
                  targetId: typeof data.targetId === 'string' ? data.targetId : undefined,
                  authorId: String(data.authorId ?? ''),
                  authorName: String(data.authorName ?? 'Member'),
                  authorPhoto:
                    typeof data.authorPhoto === 'string' ? data.authorPhoto : undefined,
                  text: String(data.text ?? ''),
                  createdAt: timestampToMillis(data.createdAt),
                  updatedAt: timestampToMillis(data.updatedAt),
                  updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
                  deleted: Boolean(data.deleted),
                };

                const match = byCloudId.get(d.id);
                if (match?.id !== undefined) {
                  await db.tripComments.update(match.id, { ...mapped, id: match.id });
                } else {
                  await db.tripComments.add(mapped);
                }
              }

              if (duplicateIds.length > 0) {
                await db.tripComments.bulkDelete(duplicateIds);
              }
            });
          })
          .catch((err) => console.error('Comments cache sync error:', err));
      },
      (error) => {
        void handleSubcollectionListenerError(cloudTripId, 'comments', error, onError);
      }
    )
  );

  // 6. Activity -> db.tripActivity (ordered newest first, bounded to 50)
  let activityChain = Promise.resolve();
  unsubs.push(
    onSnapshot(
      query(
        collection(firestoreDb, 'trips', cloudTripId, 'activity'),
        orderBy('createdAt', 'desc'),
        limit(50)
      ),
      (snapshot) => {
        if (removingCloudTripIds.has(cloudTripId)) return;
        activityChain = activityChain
          .then(async () => {
            if (removingCloudTripIds.has(cloudTripId)) return;
            await db.transaction('rw', db.tripActivity, async () => {
              const current = await db.tripActivity
                .where('tripId')
                .equals(localTripId)
                .toArray();
              const byCloudId = new Map<string, TripActivity>();
              for (const row of current) {
                if (row.cloudId) byCloudId.set(row.cloudId, row);
              }

              for (const d of snapshot.docs) {
                const data = d.data();
                const mapped: Omit<TripActivity, 'id'> = {
                  cloudId: d.id,
                  tripId: localTripId,
                  actorId: String(data.actorId ?? ''),
                  actorName: String(data.actorName ?? 'Member'),
                  action: String(data.action ?? 'updated'),
                  targetType: (data.targetType as ActivityTargetType) ?? 'trip',
                  targetId: typeof data.targetId === 'string' ? data.targetId : undefined,
                  summary: String(data.summary ?? ''),
                  createdAt: timestampToMillis(data.createdAt),
                  updatedAt: timestampToMillis(data.updatedAt),
                  updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
                  deleted: Boolean(data.deleted),
                };

                const match = byCloudId.get(d.id);
                if (match?.id !== undefined) {
                  await db.tripActivity.update(match.id, { ...mapped, id: match.id });
                } else {
                  await db.tripActivity.add(mapped);
                }
              }
            });
          })
          .catch((err) => console.error('Activity cache sync error:', err));
      },
      (error) => {
        void handleSubcollectionListenerError(cloudTripId, 'activity', error, onError);
      }
    )
  );

  const entry: ChildSubscriptionEntry = {
    refCount: 1,
    key,
    unsubscribe: () => {
      unsubs.forEach((fn) => fn());
    },
  };
  activeChildSubscriptions.set(key, entry);

  return () => {
    const current = activeChildSubscriptions.get(key);
    if (!current) return;
    current.refCount -= 1;
    if (current.refCount <= 0) {
      current.unsubscribe();
      activeChildSubscriptions.delete(key);
    }
  };
}

export async function createSharedTripCloud(
  uid: string,
  data: NewTrip
): Promise<string> {
  const cloudId = generateCollabId('trp');
  const path = `trips/${cloudId}`;
  try {
    await setDoc(
      doc(firestoreDb, 'trips', cloudId),
      buildCollabTripCreatePayload(uid, data)
    );
    return cloudId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function describeTripChangesSummary(
  actorName: string,
  changes: Partial<Omit<Trip, 'id' | 'createdAt'>>
): { action: string; summary: string } | null {
  if ('deleted' in changes) {
    return null;
  }
  if ('hideBudgetFromViewers' in changes) {
    return {
      action: 'budget_visibility',
      summary: changes.hideBudgetFromViewers
        ? `${actorName} hid budget details from viewers`
        : `${actorName} made budget details visible to viewers`,
    };
  }
  if ('documents' in changes) {
    return {
      action: 'documents_updated',
      summary: `${actorName} updated bookings & documents`,
    };
  }
  if ('notes' in changes) {
    return {
      action: 'notes_updated',
      summary: `${actorName} updated trip notes`,
    };
  }
  if ('exchangeRates' in changes) {
    return {
      action: 'rates_updated',
      summary: `${actorName} updated currency exchange rates`,
    };
  }
  if ('budget' in changes || 'currency' in changes) {
    return {
      action: 'budget_updated',
      summary: `${actorName} updated the trip budget`,
    };
  }
  return {
    action: 'trip_updated',
    summary: `${actorName} updated trip details`,
  };
}

export async function updateSharedTripCloud(
  cloudTripId: string,
  uid: string,
  changes: Partial<Omit<Trip, 'id' | 'createdAt'>>,
  options?: { isOwner?: boolean; ownerId?: string }
): Promise<void> {
  const path = `trips/${cloudTripId}`;
  const touchedFields = Object.keys(changes);
  const actorName = getActorDisplayName();
  const activityMeta = describeTripChangesSummary(actorName, changes);

  try {
    await dispatchQueuedCloudWrite(`trip:${cloudTripId}`, touchedFields, async () => {
      if (activityMeta && !('deleted' in changes)) {
        const batch = writeBatch(firestoreDb);
        batch.update(
          doc(firestoreDb, 'trips', cloudTripId),
          buildCollabTripUpdatePayload(uid, changes, options)
        );
        const activityId = generateCollabId('act');
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
          buildCollabActivityCreatePayload(uid, actorName, {
            action: activityMeta.action,
            targetType: activityMeta.action === 'notes_updated' ? 'note' : 'trip',
            targetId: cloudTripId,
            summary: activityMeta.summary,
          })
        );
        await batch.commit();
      } else {
        await updateDoc(
          doc(firestoreDb, 'trips', cloudTripId),
          buildCollabTripUpdatePayload(uid, changes, options)
        );
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function softDeleteSharedTripCloud(
  cloudTripId: string,
  uid: string,
  ownerId: string
): Promise<void> {
  return updateSharedTripCloud(
    cloudTripId,
    uid,
    { deleted: true },
    { isOwner: uid === ownerId, ownerId }
  );
}

export async function restoreSharedTripCloud(
  cloudTripId: string,
  uid: string,
  ownerId: string
): Promise<void> {
  return updateSharedTripCloud(
    cloudTripId,
    uid,
    { deleted: false },
    { isOwner: uid === ownerId, ownerId }
  );
}

export async function createSharedStopCloud(
  cloudTripId: string,
  uid: string,
  data: NewPlace,
  stopCloudId = generateCollabId('stp')
): Promise<string> {
  const path = `trips/${cloudTripId}/stops/${stopCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const fields = ['day', 'order', 'name', 'lat', 'lng', 'category', 'notes', 'time', 'status'];

  try {
    await dispatchQueuedCloudWrite(`stop:${stopCloudId}`, fields, async () => {
      const batch = writeBatch(firestoreDb);
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'stops', stopCloudId),
        buildCollabStopCreatePayload(uid, data)
      );
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'stop_added',
          targetType: 'stop',
          targetId: stopCloudId,
          summary: `${actorName} added "${data.name}"`,
        })
      );
      await batch.commit();
    });
    return stopCloudId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSharedStopCloud(
  cloudTripId: string,
  stopCloudId: string,
  uid: string,
  changes: Partial<Omit<Place, 'id' | 'tripId'>>,
  stopNameHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/stops/${stopCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const displayName = (changes.name ?? stopNameHint ?? 'stop').trim();
  const fields = Object.keys(changes);

  try {
    await dispatchQueuedCloudWrite(`stop:${stopCloudId}`, fields, async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(
        doc(firestoreDb, 'trips', cloudTripId, 'stops', stopCloudId),
        buildCollabStopUpdatePayload(uid, changes)
      );
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'stop_updated',
          targetType: 'stop',
          targetId: stopCloudId,
          summary:
            changes.status !== undefined && fields.length === 1
              ? `${actorName} marked "${displayName}" as ${changes.status}`
              : `${actorName} updated "${displayName}"`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function softDeleteSharedStopCloud(
  cloudTripId: string,
  stopCloudId: string,
  uid: string,
  linkedExpenseCloudIds: string[] = [],
  stopNameHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/stops/${stopCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const displayName = stopNameHint?.trim() || 'stop';

  try {
    await dispatchQueuedCloudWrite(`stop:${stopCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(doc(firestoreDb, 'trips', cloudTripId, 'stops', stopCloudId), {
        deleted: true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      for (const expCloudId of linkedExpenseCloudIds) {
        batch.update(doc(firestoreDb, 'trips', cloudTripId, 'expenses', expCloudId), {
          stopId: deleteField(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'stop_removed',
          targetType: 'stop',
          targetId: stopCloudId,
          summary: `${actorName} removed "${displayName}"`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function restoreSharedStopCloud(
  cloudTripId: string,
  stopCloudId: string,
  uid: string,
  stopNameHint?: string,
  linkedExpenseCloudIds: string[] = []
): Promise<void> {
  const path = `trips/${cloudTripId}/stops/${stopCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const displayName = stopNameHint?.trim() || 'stop';

  try {
    await dispatchQueuedCloudWrite(`stop:${stopCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(doc(firestoreDb, 'trips', cloudTripId, 'stops', stopCloudId), {
        deleted: false,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      for (const expCloudId of linkedExpenseCloudIds) {
        batch.update(doc(firestoreDb, 'trips', cloudTripId, 'expenses', expCloudId), {
          stopId: stopCloudId,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'stop_restored',
          targetType: 'stop',
          targetId: stopCloudId,
          summary: `${actorName} restored "${displayName}"`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function reorderSharedStopsCloud(
  cloudTripId: string,
  uid: string,
  updates: Array<{ cloudId: string; day: number; order: number }>
): Promise<void> {
  if (updates.length === 0) return;
  const path = `trips/${cloudTripId}/stops`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');

  try {
    await dispatchQueuedCloudWrite(
      `stop:${updates[0].cloudId}`,
      ['day', 'order'],
      async () => {
        const batch = writeBatch(firestoreDb);
        updates.forEach((item) => {
          batch.update(doc(firestoreDb, 'trips', cloudTripId, 'stops', item.cloudId), {
            day: Math.trunc(item.day),
            order: Math.trunc(item.order),
            updatedAt: serverTimestamp(),
            updatedBy: uid,
          });
        });
        batch.update(doc(firestoreDb, 'trips', cloudTripId), {
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
          buildCollabActivityCreatePayload(uid, actorName, {
            action: 'stops_reordered',
            targetType: 'stop',
            targetId: updates[0].cloudId,
            summary: `${actorName} reordered itinerary stops`,
          })
        );
        await batch.commit();
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createSharedExpenseCloud(
  cloudTripId: string,
  uid: string,
  data: NewExpense,
  stopCloudId?: string,
  expenseCloudId = generateCollabId('exp')
): Promise<string> {
  const path = `trips/${cloudTripId}/expenses/${expenseCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const notePart = data.note?.trim() ? ` (${data.note.trim()})` : '';
  const summary = `${actorName} added ${data.currency} ${data.amount}${notePart}`.slice(0, 280);

  try {
    await dispatchQueuedCloudWrite(
      `expense:${expenseCloudId}`,
      [
        'amount',
        'currency',
        'category',
        'date',
        'note',
        'paidBy',
        'splitBetween',
        'lockedFxRate',
        'lockedHomeCurrency',
        'stopId',
      ],
      async () => {
        const batch = writeBatch(firestoreDb);
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'expenses', expenseCloudId),
          buildCollabExpenseCreatePayload(uid, data, stopCloudId)
        );
        batch.update(doc(firestoreDb, 'trips', cloudTripId), {
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
          buildCollabActivityCreatePayload(uid, actorName, {
            action: 'expense_added',
            targetType: 'expense',
            targetId: expenseCloudId,
            summary,
          })
        );
        await batch.commit();
      }
    );
    return expenseCloudId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSharedExpenseCloud(
  cloudTripId: string,
  expenseCloudId: string,
  uid: string,
  changes: Partial<Omit<Expense, 'id' | 'tripId'>>,
  stopCloudId?: string | null,
  noteHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/expenses/${expenseCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = (changes.note ?? noteHint ?? '').trim();
  const fields = Object.keys(changes);

  try {
    await dispatchQueuedCloudWrite(`expense:${expenseCloudId}`, fields, async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(
        doc(firestoreDb, 'trips', cloudTripId, 'expenses', expenseCloudId),
        buildCollabExpenseUpdatePayload(uid, changes, stopCloudId)
      );
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'expense_updated',
          targetType: 'expense',
          targetId: expenseCloudId,
          summary: label
            ? `${actorName} updated expense "${label}"`
            : `${actorName} updated an expense`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function softDeleteSharedExpenseCloud(
  cloudTripId: string,
  expenseCloudId: string,
  uid: string,
  noteHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/expenses/${expenseCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = noteHint?.trim();

  try {
    await dispatchQueuedCloudWrite(`expense:${expenseCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(doc(firestoreDb, 'trips', cloudTripId, 'expenses', expenseCloudId), {
        deleted: true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'expense_deleted',
          targetType: 'expense',
          targetId: expenseCloudId,
          summary: label
            ? `${actorName} deleted expense "${label}"`
            : `${actorName} deleted an expense`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function restoreSharedExpenseCloud(
  cloudTripId: string,
  expenseCloudId: string,
  uid: string,
  noteHint?: string,
  stopCloudId?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/expenses/${expenseCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = noteHint?.trim();

  try {
    await dispatchQueuedCloudWrite(`expense:${expenseCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(
        doc(firestoreDb, 'trips', cloudTripId, 'expenses', expenseCloudId),
        {
          deleted: false,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
          ...(stopCloudId?.trim() ? { stopId: stopCloudId.trim() } : {}),
        }
      );
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'expense_restored',
          targetType: 'expense',
          targetId: expenseCloudId,
          summary: label
            ? `${actorName} restored expense "${label}"`
            : `${actorName} restored an expense`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createSharedSettlementCloud(
  cloudTripId: string,
  uid: string,
  data: Omit<NewTripSettlement, 'tripId'>,
  settlementCloudId = generateCollabId('stl'),
  summaryText?: string
): Promise<string> {
  const path = `trips/${cloudTripId}/settlements/${settlementCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const summary = (
    summaryText?.trim() || `${actorName} recorded a settlement of ${data.currency} ${data.amount}`
  ).slice(0, 280);

  try {
    await dispatchQueuedCloudWrite(
      `settlement:${settlementCloudId}`,
      ['fromUid', 'toUid', 'amount', 'currency', 'date'],
      async () => {
        const batch = writeBatch(firestoreDb);
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'settlements', settlementCloudId),
          buildCollabSettlementCreatePayload(uid, data)
        );
        batch.update(doc(firestoreDb, 'trips', cloudTripId), {
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
          buildCollabActivityCreatePayload(uid, actorName, {
            action: 'settlement_recorded',
            targetType: 'expense',
            targetId: settlementCloudId,
            summary,
          })
        );
        await batch.commit();
      }
    );
    return settlementCloudId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function softDeleteSharedSettlementCloud(
  cloudTripId: string,
  settlementCloudId: string,
  uid: string,
  summaryText?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/settlements/${settlementCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const summary = (summaryText?.trim() || `${actorName} removed a settlement`).slice(0, 280);

  try {
    await dispatchQueuedCloudWrite(`settlement:${settlementCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(
        doc(firestoreDb, 'trips', cloudTripId, 'settlements', settlementCloudId),
        {
          deleted: true,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        }
      );
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'settlement_removed',
          targetType: 'expense',
          targetId: settlementCloudId,
          summary,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function restoreSharedSettlementCloud(
  cloudTripId: string,
  settlementCloudId: string,
  uid: string,
  summaryText?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/settlements/${settlementCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const summary = (summaryText?.trim() || `${actorName} restored a settlement`).slice(0, 280);

  try {
    await dispatchQueuedCloudWrite(`settlement:${settlementCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(
        doc(firestoreDb, 'trips', cloudTripId, 'settlements', settlementCloudId),
        {
          deleted: false,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        }
      );
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'settlement_restored',
          targetType: 'expense',
          targetId: settlementCloudId,
          summary,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createSharedPackingCloud(
  cloudTripId: string,
  uid: string,
  data: NewChecklistItem,
  packingCloudId = generateCollabId('pkg')
): Promise<string> {
  const path = `trips/${cloudTripId}/packing/${packingCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');

  try {
    await dispatchQueuedCloudWrite(
      `packing:${packingCloudId}`,
      ['text', 'completed', 'order', 'category'],
      async () => {
        const batch = writeBatch(firestoreDb);
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'packing', packingCloudId),
          buildCollabPackingCreatePayload(uid, data)
        );
        batch.update(doc(firestoreDb, 'trips', cloudTripId), {
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
          buildCollabActivityCreatePayload(uid, actorName, {
            action: 'packing_added',
            targetType: 'packing',
            targetId: packingCloudId,
            summary: `${actorName} added "${data.text}" to packing`,
          })
        );
        await batch.commit();
      }
    );
    return packingCloudId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSharedPackingCloud(
  cloudTripId: string,
  packingCloudId: string,
  uid: string,
  changes: Partial<Omit<ChecklistItem, 'id' | 'tripId'>>,
  itemTextHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/packing/${packingCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = (changes.text ?? itemTextHint ?? 'item').trim();
  const fields = Object.keys(changes);

  try {
    await dispatchQueuedCloudWrite(`packing:${packingCloudId}`, fields, async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(
        doc(firestoreDb, 'trips', cloudTripId, 'packing', packingCloudId),
        buildCollabPackingUpdatePayload(uid, changes)
      );
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'packing_updated',
          targetType: 'packing',
          targetId: packingCloudId,
          summary:
            'completed' in changes && fields.length === 1
              ? `${actorName} ${changes.completed ? 'packed' : 'unpacked'} "${label}"`
              : `${actorName} updated "${label}"`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function softDeleteSharedPackingCloud(
  cloudTripId: string,
  packingCloudId: string,
  uid: string,
  itemTextHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/packing/${packingCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = itemTextHint?.trim() || 'item';

  try {
    await dispatchQueuedCloudWrite(`packing:${packingCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(doc(firestoreDb, 'trips', cloudTripId, 'packing', packingCloudId), {
        deleted: true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'packing_removed',
          targetType: 'packing',
          targetId: packingCloudId,
          summary: `${actorName} removed "${label}" from packing`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function restoreSharedPackingCloud(
  cloudTripId: string,
  packingCloudId: string,
  uid: string,
  itemTextHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/packing/${packingCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = itemTextHint?.trim() || 'item';

  try {
    await dispatchQueuedCloudWrite(`packing:${packingCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(doc(firestoreDb, 'trips', cloudTripId, 'packing', packingCloudId), {
        deleted: false,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'packing_restored',
          targetType: 'packing',
          targetId: packingCloudId,
          summary: `${actorName} restored "${label}" to packing`,
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createSharedNoteCloud(
  cloudTripId: string,
  uid: string,
  data: {
    title: string;
    content: string;
    category?: string;
    reference?: string;
  },
  noteCloudId = generateCollabId('nt')
): Promise<string> {
  const path = `trips/${cloudTripId}/notes/${noteCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');

  try {
    await dispatchQueuedCloudWrite(
      `note:${noteCloudId}`,
      ['title', 'content', 'category', 'reference'],
      async () => {
        const batch = writeBatch(firestoreDb);
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'notes', noteCloudId),
          buildCollabNoteCreatePayload(uid, data)
        );
        batch.update(doc(firestoreDb, 'trips', cloudTripId), {
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
          buildCollabActivityCreatePayload(uid, actorName, {
            action: 'note_added',
            targetType: 'note',
            targetId: noteCloudId,
            summary: `${actorName} added note "${data.title.trim() || 'Note'}"`.slice(0, 280),
          })
        );
        await batch.commit();
      }
    );
    return noteCloudId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSharedNoteCloud(
  cloudTripId: string,
  noteCloudId: string,
  uid: string,
  changes: Partial<{
    title: string;
    content: string;
    category?: string;
    reference?: string;
    deleted?: boolean;
  }>,
  titleHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/notes/${noteCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = (changes.title ?? titleHint ?? 'note').trim();
  const fields = Object.keys(changes);

  try {
    await dispatchQueuedCloudWrite(`note:${noteCloudId}`, fields, async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(
        doc(firestoreDb, 'trips', cloudTripId, 'notes', noteCloudId),
        buildCollabNoteUpdatePayload(uid, changes)
      );
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'note_updated',
          targetType: 'note',
          targetId: noteCloudId,
          summary: `${actorName} updated note "${label}"`.slice(0, 280),
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function softDeleteSharedNoteCloud(
  cloudTripId: string,
  noteCloudId: string,
  uid: string,
  titleHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/notes/${noteCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = titleHint?.trim() || 'note';

  try {
    await dispatchQueuedCloudWrite(`note:${noteCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(doc(firestoreDb, 'trips', cloudTripId, 'notes', noteCloudId), {
        deleted: true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'note_removed',
          targetType: 'note',
          targetId: noteCloudId,
          summary: `${actorName} removed note "${label}"`.slice(0, 280),
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function restoreSharedNoteCloud(
  cloudTripId: string,
  noteCloudId: string,
  uid: string,
  titleHint?: string
): Promise<void> {
  const path = `trips/${cloudTripId}/notes/${noteCloudId}`;
  const actorName = getActorDisplayName();
  const activityId = generateCollabId('act');
  const label = titleHint?.trim() || 'note';

  try {
    await dispatchQueuedCloudWrite(`note:${noteCloudId}`, ['deleted'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.update(doc(firestoreDb, 'trips', cloudTripId, 'notes', noteCloudId), {
        deleted: false,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.update(doc(firestoreDb, 'trips', cloudTripId), {
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, actorName, {
          action: 'note_restored',
          targetType: 'note',
          targetId: noteCloudId,
          summary: `${actorName} restored note "${label}"`.slice(0, 280),
        })
      );
      await batch.commit();
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function postTripCommentCloud(
  cloudTripId: string,
  uid: string,
  authorName: string,
  authorPhoto: string | null | undefined,
  data: {
    targetType: CommentTargetType;
    targetId?: string;
    text: string;
    targetLabel?: string;
  }
): Promise<string> {
  const commentId = generateCollabId('cmt');
  const path = `trips/${cloudTripId}/comments/${commentId}`;
  const activityId = generateCollabId('act');
  const safeActor = authorName.trim().slice(0, 120) || 'Member';
  const targetSuffix = data.targetLabel?.trim() ? ` on "${data.targetLabel.trim()}"` : '';

  try {
    await dispatchQueuedCloudWrite(`comment:${commentId}`, ['text'], async () => {
      const batch = writeBatch(firestoreDb);
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'comments', commentId),
        buildCollabCommentCreatePayload(uid, safeActor, authorPhoto, {
          targetType: data.targetType,
          targetId: data.targetId,
          text: data.text,
        })
      );
      batch.set(
        doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
        buildCollabActivityCreatePayload(uid, safeActor, {
          action: 'comment_added',
          targetType: 'comment',
          targetId: data.targetId ?? commentId,
          summary: `${safeActor} commented${targetSuffix}`.slice(0, 280),
        })
      );
      await batch.commit();
    });
    return commentId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function softDeleteTripCommentCloud(
  cloudTripId: string,
  commentCloudId: string,
  uid: string
): Promise<void> {
  const path = `trips/${cloudTripId}/comments/${commentCloudId}`;
  try {
    await dispatchQueuedCloudWrite(`comment:${commentCloudId}`, ['deleted'], async () => {
      await updateDoc(doc(firestoreDb, 'trips', cloudTripId, 'comments', commentCloudId), {
        deleted: true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface TripPresenceRecord {
  uid: string;
  displayName: string;
  photoURL?: string;
  active: boolean;
  lastSeen: number;
}

export function subscribeTripPresenceCloud(
  cloudTripId: string,
  onUpdate: (entries: TripPresenceRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (removingCloudTripIds.has(cloudTripId)) {
    return () => {};
  }

  const q = query(collection(firestoreDb, 'trips', cloudTripId, 'presence'), limit(50));

  const unsub = onSnapshot(
    q,
    (snapshot) => {
      if (removingCloudTripIds.has(cloudTripId)) return;
      const list: TripPresenceRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid ?? d.id),
          displayName: String(data.displayName ?? 'Collaborator'),
          photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
          active: Boolean(data.active),
          lastSeen: timestampToMillis(data.lastSeen, 0),
        };
      });
      onUpdate(list);
    },
    (error) => {
      void handleSubcollectionListenerError(cloudTripId, 'presence', error, onError);
    }
  );

  let set = activePresenceUnsubscribes.get(cloudTripId);
  if (!set) {
    set = new Set<() => void>();
    activePresenceUnsubscribes.set(cloudTripId, set);
  }
  const wrappedUnsub = () => {
    unsub();
    const currentSet = activePresenceUnsubscribes.get(cloudTripId);
    if (currentSet) {
      currentSet.delete(wrappedUnsub);
      if (currentSet.size === 0) {
        activePresenceUnsubscribes.delete(cloudTripId);
      }
    }
  };
  set.add(wrappedUnsub);
  return wrappedUnsub;
}

export async function writeTripPresenceCloud(
  cloudTripId: string,
  user: User,
  active: boolean
): Promise<void> {
  if (!cloudTripId || !user?.uid) return;
  if (removingCloudTripIds.has(cloudTripId)) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  try {
    await setDoc(
      doc(firestoreDb, 'trips', cloudTripId, 'presence', user.uid),
      buildCollabPresencePayload(user, active)
    );
  } catch {
    // Ephemeral presence failures (e.g., offline transitions or removed membership) should stay non-fatal
  }
}

export async function writeSharedTripBundleCloud(
  uid: string,
  trip: Trip,
  places: Place[],
  expenses: Expense[],
  checklistItems: ChecklistItem[]
): Promise<string> {
  const cloudTripId = generateCollabId('trp');
  const path = `trips/${cloudTripId}`;
  try {
    await setDoc(
      doc(firestoreDb, 'trips', cloudTripId),
      buildCollabTripCreatePayload(uid, trip)
    );

    const stopIdMap = new Map<number, string>();
    const writes: Array<{
      sub: 'stops' | 'expenses' | 'packing';
      docId: string;
      payload: Record<string, unknown>;
    }> = [];

    for (const p of places) {
      if (p.deleted) continue;
      const stopId = generateCollabId('stp');
      if (p.id !== undefined) stopIdMap.set(p.id, stopId);
      writes.push({
        sub: 'stops',
        docId: stopId,
        payload: buildCollabStopCreatePayload(uid, p),
      });
    }

    for (const exp of expenses) {
      if (exp.deleted || !(exp.amount > 0)) continue;
      const stopId =
        exp.placeId !== undefined ? stopIdMap.get(exp.placeId) ?? exp.stopId : exp.stopId;
      writes.push({
        sub: 'expenses',
        docId: generateCollabId('exp'),
        payload: buildCollabExpenseCreatePayload(uid, exp, stopId),
      });
    }

    for (const item of checklistItems) {
      if (item.deleted) continue;
      writes.push({
        sub: 'packing',
        docId: generateCollabId('pkg'),
        payload: buildCollabPackingCreatePayload(uid, item),
      });
    }

    for (let i = 0; i < writes.length; i += 400) {
      const batch = writeBatch(firestoreDb);
      writes.slice(i, i + 400).forEach((entry) => {
        batch.set(
          doc(firestoreDb, 'trips', cloudTripId, entry.sub, entry.docId),
          entry.payload
        );
      });
      await batch.commit();
    }

    return cloudTripId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllAccessibleData(): Promise<{
  trips: Trip[];
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
}> {
  const [rawTrips, rawPlaces, rawExpenses, rawChecklist] = await Promise.all([
    db.trips.toArray(),
    db.places.toArray(),
    db.expenses.toArray(),
    db.checklistItems.toArray(),
  ]);

  const activeTrips = rawTrips.filter((t) => !t.deleted);
  const activeTripIds = new Set(
    activeTrips.map((t) => t.id).filter((id): id is number => id !== undefined)
  );

  return {
    trips: activeTrips,
    places: rawPlaces.filter((p) => !p.deleted && activeTripIds.has(p.tripId)),
    expenses: rawExpenses.filter((e) => !e.deleted && activeTripIds.has(e.tripId)),
    checklistItems: rawChecklist.filter(
      (c) => !c.deleted && activeTripIds.has(c.tripId)
    ),
  };
}

export async function fetchAllCloudData(uid: string): Promise<{
  trips: Trip[];
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
}> {
  const tripsPath = 'trips';
  try {
    const tripSnap = await getDocs(
      query(
        collection(firestoreDb, 'trips'),
        where(new FieldPath('members', uid), 'in', ['owner', 'editor', 'viewer']),
        limit(50)
      )
    );

    const trips: Trip[] = [];
    const places: Place[] = [];
    const expenses: Expense[] = [];
    const checklistItems: ChecklistItem[] = [];

    let syntheticTripId = 1;
    for (const d of tripSnap.docs) {
      const data = d.data() as Record<string, unknown>;
      if (data.deleted) continue;
      const numericTripId = syntheticTripId++;
      const mappedTrip = mapCloudTripData(d.id, data);
      const role = mappedTrip.members?.[uid];
      const canReadExpenses = role !== 'viewer' || !mappedTrip.hideBudgetFromViewers;

      trips.push({ ...mappedTrip, id: numericTripId });

      const [stopsSnap, packingSnap, expensesSnap] = await Promise.all([
        getDocs(query(collection(firestoreDb, 'trips', d.id, 'stops'), limit(500))),
        getDocs(query(collection(firestoreDb, 'trips', d.id, 'packing'), limit(500))),
        canReadExpenses
          ? getDocs(query(collection(firestoreDb, 'trips', d.id, 'expenses'), limit(500)))
          : Promise.resolve(null),
      ]);

      const stopNumIdMap = new Map<string, number>();
      let syntheticSubId = 1;

      stopsSnap.docs.forEach((sd) => {
        const sdata = sd.data();
        if (sdata.deleted) return;
        const pid = numericTripId * 100000 + syntheticSubId++;
        stopNumIdMap.set(sd.id, pid);
        places.push({
          id: pid,
          cloudId: sd.id,
          tripId: numericTripId,
          day: Number(sdata.day ?? 1),
          order: Number(sdata.order ?? 0),
          name: String(sdata.name ?? 'Stop'),
          lat: Number(sdata.lat ?? 0),
          lng: Number(sdata.lng ?? 0),
          notes: sdata.notes,
          time: sdata.time,
          category: sdata.category,
          status: sdata.status,
          flightDetails: sdata.flightDetails,
          lodgingDetails: sdata.lodgingDetails,
          transitDetails: sdata.transitDetails,
        });
      });

      if (expensesSnap) {
        expensesSnap.docs.forEach((ed) => {
          const edata = ed.data();
          if (edata.deleted) return;
          const stopCloudId =
            typeof edata.stopId === 'string' ? edata.stopId : undefined;
          expenses.push({
            id: numericTripId * 100000 + syntheticSubId++,
            cloudId: ed.id,
            tripId: numericTripId,
            amount: Number(edata.amount ?? 0),
            currency: String(edata.currency ?? 'SGD'),
            category: edata.category,
            date: String(edata.date ?? ''),
            note: String(edata.note ?? ''),
            stopId: stopCloudId,
            placeId: stopCloudId ? stopNumIdMap.get(stopCloudId) : undefined,
            paidBy: typeof edata.paidBy === 'string' ? edata.paidBy : undefined,
            splitBetween: Array.isArray(edata.splitBetween)
              ? edata.splitBetween.filter(
                  (u): u is string => typeof u === 'string' && u.trim().length > 0
                )
              : undefined,
            lockedFxRate:
              typeof edata.lockedFxRate === 'number' &&
              Number.isFinite(edata.lockedFxRate) &&
              edata.lockedFxRate > 0
                ? edata.lockedFxRate
                : undefined,
            lockedHomeCurrency:
              typeof edata.lockedHomeCurrency === 'string' &&
              edata.lockedHomeCurrency.trim()
                ? edata.lockedHomeCurrency.trim()
                : undefined,
          });
        });
      }

      packingSnap.docs.forEach((pd) => {
        const pdata = pd.data();
        if (pdata.deleted) return;
        checklistItems.push({
          id: numericTripId * 100000 + syntheticSubId++,
          cloudId: pd.id,
          tripId: numericTripId,
          text: String(pdata.text ?? ''),
          completed: Boolean(pdata.completed),
          category: pdata.category,
          order: Number(pdata.order ?? 0),
        });
      });
    }

    return { trips, places, expenses, checklistItems };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, tripsPath);
  }
}

export interface InviteLinkPreview {
  token: string;
  tripId: string;
  inviteId: string;
  role: Exclude<TripRole, 'owner'>;
  inviterId: string;
  inviterName: string;
  inviterPhoto?: string;
  tripName: string;
  tripDestination: string;
  tripStartDate: string;
  tripEndDate: string;
  tripCover?: string;
  revoked: boolean;
  expiresAt?: number;
  createdAt: number;
  deleted: boolean;
}

export type InviteLinkLookupResult =
  | { status: 'valid'; preview: InviteLinkPreview }
  | { status: 'revoked'; preview: InviteLinkPreview }
  | { status: 'expired'; preview: InviteLinkPreview }
  | { status: 'invalid' };

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export async function createTripInviteCloud(
  cloudTripId: string,
  tripMeta: Pick<
    Trip,
    'id' | 'name' | 'destination' | 'startDate' | 'endDate' | 'cover'
  >,
  user: User,
  options: {
    role: Exclude<TripRole, 'owner'>;
    expiresIn7Days: boolean;
  }
): Promise<TripInvite> {
  const inviteId = generateCollabId('inv');
  const token = generateInviteToken(24);
  const now = Date.now();
  const expiresAtMillis = options.expiresIn7Days ? now + SEVEN_DAYS_MS : undefined;
  const inviterName = (user.displayName || user.email?.split('@')[0] || 'Trip Owner')
    .trim()
    .slice(0, 120);

  const invitePath = `trips/${cloudTripId}/invites/${inviteId}`;
  const activityId = generateCollabId('act');

  try {
    const batch = writeBatch(firestoreDb);

    batch.set(
      doc(firestoreDb, 'trips', cloudTripId, 'invites', inviteId),
      buildCollabInviteCreatePayload(user.uid, {
        role: options.role,
        token,
        expiresAtMillis,
      })
    );

    batch.set(
      doc(firestoreDb, 'inviteLinks', token),
      buildInviteLinkPreviewPayload(user.uid, {
        tripId: cloudTripId,
        inviteId,
        role: options.role,
        inviterName,
        inviterPhoto: user.photoURL,
        tripName: tripMeta.name,
        tripDestination: tripMeta.destination,
        tripStartDate: tripMeta.startDate,
        tripEndDate: tripMeta.endDate,
        tripCover: tripMeta.cover,
        expiresAtMillis,
      })
    );

    batch.set(
      doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
      buildCollabActivityCreatePayload(user.uid, inviterName, {
        action: 'invite_created',
        targetType: 'invite',
        targetId: inviteId,
        summary: `${inviterName} created a ${options.role} invite link`.slice(0, 280),
      })
    );

    await batch.commit();

    const created: TripInvite = {
      cloudId: inviteId,
      tripId: tripMeta.id ?? 0,
      role: options.role,
      token,
      createdBy: user.uid,
      revoked: false,
      useCount: 0,
      expiresAt: expiresAtMillis,
      createdAt: now,
      updatedAt: now,
      updatedBy: user.uid,
      deleted: false,
    };

    if (tripMeta.id !== undefined) {
      await db.tripInvites.put(created);
    }

    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, invitePath);
  }
}

export async function fetchTripInvitesCloud(
  cloudTripId: string,
  localTripId = 0
): Promise<TripInvite[]> {
  const path = `trips/${cloudTripId}/invites`;
  try {
    const snap = await getDocs(
      query(collection(firestoreDb, 'trips', cloudTripId, 'invites'), limit(50))
    );
    const now = Date.now();
    const list: TripInvite[] = [];
    for (const d of snap.docs) {
      const data = d.data();
      if (data.deleted || data.revoked) continue;
      const expiresAt =
        data.expiresAt !== undefined ? timestampToMillis(data.expiresAt) : undefined;
      if (expiresAt !== undefined && expiresAt <= now) continue;
      list.push({
        cloudId: d.id,
        tripId: localTripId,
        role: data.role === 'viewer' ? 'viewer' : 'editor',
        token: String(data.token ?? ''),
        createdBy: String(data.createdBy ?? ''),
        revoked: Boolean(data.revoked),
        useCount: Number(data.useCount ?? 0),
        maxUses: typeof data.maxUses === 'number' ? data.maxUses : undefined,
        expiresAt,
        createdAt: timestampToMillis(data.createdAt),
        updatedAt: timestampToMillis(data.updatedAt),
        updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
        deleted: Boolean(data.deleted),
      });
    }
    return list.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function revokeTripInviteCloud(
  cloudTripId: string,
  inviteId: string,
  token: string,
  uid: string
): Promise<void> {
  const path = `trips/${cloudTripId}/invites/${inviteId}`;
  try {
    const batch = writeBatch(firestoreDb);
    batch.update(doc(firestoreDb, 'trips', cloudTripId, 'invites', inviteId), {
      revoked: true,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    if (token && token.length >= 16) {
      batch.update(doc(firestoreDb, 'inviteLinks', token), {
        revoked: true,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
    await batch.commit();

    const cached = await db.tripInvites.where('cloudId').equals(inviteId).first();
    if (cached?.id !== undefined) {
      await db.tripInvites.update(cached.id, {
        revoked: true,
        updatedAt: Date.now(),
        updatedBy: uid,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchInvitePreviewByToken(
  rawToken: string
): Promise<InviteLinkLookupResult> {
  const token = rawToken.trim();
  if (!token || token.length < 16 || !/^[a-zA-Z0-9_-]+$/.test(token)) {
    return { status: 'invalid' };
  }

  try {
    const linkRef = doc(firestoreDb, 'inviteLinks', token);
    const snap =
      typeof navigator === 'undefined' || navigator.onLine
        ? await getDocFromServer(linkRef).catch(() => getDoc(linkRef))
        : await getDoc(linkRef);
    if (!snap.exists()) {
      return { status: 'invalid' };
    }
    const data = snap.data();
    if (data.deleted) {
      return { status: 'invalid' };
    }

    const expiresAt =
      data.expiresAt !== undefined ? timestampToMillis(data.expiresAt) : undefined;
    const preview: InviteLinkPreview = {
      token,
      tripId: String(data.tripId ?? ''),
      inviteId: String(data.inviteId ?? ''),
      role: data.role === 'viewer' ? 'viewer' : 'editor',
      inviterId: String(data.inviterId ?? ''),
      inviterName: String(data.inviterName ?? 'Trip Owner'),
      inviterPhoto:
        typeof data.inviterPhoto === 'string' ? data.inviterPhoto : undefined,
      tripName: String(data.tripName ?? 'Untitled Trip'),
      tripDestination: String(data.tripDestination ?? ''),
      tripStartDate: String(data.tripStartDate ?? ''),
      tripEndDate: String(data.tripEndDate ?? ''),
      tripCover: typeof data.tripCover === 'string' ? data.tripCover : undefined,
      revoked: Boolean(data.revoked),
      expiresAt,
      createdAt: timestampToMillis(data.createdAt),
      deleted: Boolean(data.deleted),
    };

    if (preview.revoked) {
      return { status: 'revoked', preview };
    }
    if (preview.expiresAt !== undefined && preview.expiresAt <= Date.now()) {
      return { status: 'expired', preview };
    }
    return { status: 'valid', preview };
  } catch {
    return { status: 'invalid' };
  }
}

async function upsertJoinedTripInLocalCache(
  cloudTripId: string,
  cloudData: Record<string, unknown>
): Promise<number> {
  const mapped = mapCloudTripData(cloudTripId, cloudData);
  return db.transaction('rw', db.trips, async () => {
    const existing = await db.trips.where('cloudId').equals(cloudTripId).first();
    if (existing?.id !== undefined) {
      await db.trips.update(existing.id, { ...mapped, id: existing.id });
      return existing.id;
    }
    const newId = await db.trips.add(mapped);
    return newId as number;
  });
}

export async function redeemTripInviteCloud(
  rawToken: string,
  user: User
): Promise<{
  localTripId: number;
  cloudTripId: string;
  role: Exclude<TripRole, 'owner'>;
  alreadyMember: boolean;
  tripName: string;
}> {
  const lookup = await fetchInvitePreviewByToken(rawToken);
  if (lookup.status === 'invalid') {
    throw new Error('This invite link is invalid or has been removed.');
  }
  if (lookup.status === 'revoked') {
    throw new Error('This invite link was revoked by the trip owner.');
  }
  if (lookup.status === 'expired') {
    throw new Error('This invite link has expired.');
  }

  const { preview } = lookup;
  const cloudTripId = preview.tripId;
  const tripRef = doc(firestoreDb, 'trips', cloudTripId);

  // Fast check: already in local IndexedDB cache
  const localExisting = await db.trips.where('cloudId').equals(cloudTripId).first();
  if (localExisting?.id !== undefined && localExisting.members?.[user.uid]) {
    return {
      localTripId: localExisting.id,
      cloudTripId,
      role: preview.role,
      alreadyMember: true,
      tripName: localExisting.name,
    };
  }

  // Quiet server check in case user is already a member on Firestore from another device
  try {
    const existingSnap = await getDoc(tripRef);
    if (existingSnap.exists()) {
      const data = existingSnap.data() as Record<string, unknown>;
      if (data.deleted) {
        throw new Error('This trip is no longer available.');
      }
      const members = data.members as Record<string, TripRole> | undefined;
      if (members && user.uid in members) {
        const localTripId = await upsertJoinedTripInLocalCache(cloudTripId, data);
        return {
          localTripId,
          cloudTripId,
          role: preview.role,
          alreadyMember: true,
          tripName: String(data.name ?? preview.tripName),
        };
      }
    }
  } catch (err) {
    // Non-members naturally receive permission-denied on direct getDoc before joining
    const code = (err as { code?: string }).code;
    if (code !== 'permission-denied' && !(err instanceof Error && err.message.includes('no longer available'))) {
      // Proceed to attempt redemption batch
    } else if (err instanceof Error && err.message.includes('no longer available')) {
      throw err;
    }
  }

  const actorName = (user.displayName || user.email?.split('@')[0] || 'Collaborator')
    .trim()
    .slice(0, 120);
  const activityId = generateCollabId('act');

  try {
    const batch = writeBatch(firestoreDb);

    batch.set(
      doc(firestoreDb, 'trips', cloudTripId, 'redemptions', user.uid),
      buildRedemptionCreatePayload(user.uid, preview.inviteId, preview.token, preview.role)
    );

    batch.update(tripRef, {
      [`members.${user.uid}`]: preview.role,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });

    batch.set(
      doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
      buildCollabActivityCreatePayload(user.uid, actorName, {
        action: 'member_joined',
        targetType: 'member',
        targetId: user.uid,
        summary: `${actorName} joined as ${preview.role}`.slice(0, 280),
      })
    );

    await batch.commit();

    const joinedSnap = await getDoc(tripRef);
    if (!joinedSnap.exists()) {
      throw new Error('Unable to load joined trip.');
    }
    const joinedData = joinedSnap.data() as Record<string, unknown>;
    const localTripId = await upsertJoinedTripInLocalCache(cloudTripId, joinedData);

    return {
      localTripId,
      cloudTripId,
      role: preview.role,
      alreadyMember: false,
      tripName: String(joinedData.name ?? preview.tripName),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `trips/${cloudTripId}/redemptions/${user.uid}`);
  }
}

export async function changeTripMemberRoleCloud(
  localTripId: number | undefined,
  cloudTripId: string,
  ownerUid: string,
  targetUid: string,
  newRole: Exclude<TripRole, 'owner'>,
  actorName: string,
  targetName?: string
): Promise<void> {
  if (!cloudTripId || !ownerUid || !targetUid || targetUid === ownerUid) {
    throw new Error('Cannot change the trip owner role directly.');
  }
  const path = `trips/${cloudTripId}`;
  const tripRef = doc(firestoreDb, 'trips', cloudTripId);
  const activityId = generateCollabId('act');
  const safeActor = actorName.trim().slice(0, 120) || 'Trip Owner';
  const safeTarget = targetName?.trim().slice(0, 80) || 'a member';
  const roleLabel = newRole === 'editor' ? 'Editor' : 'Viewer';

  try {
    const batch = writeBatch(firestoreDb);
    batch.update(tripRef, {
      [`members.${targetUid}`]: newRole,
      updatedAt: serverTimestamp(),
      updatedBy: ownerUid,
    });
    batch.set(
      doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
      buildCollabActivityCreatePayload(ownerUid, safeActor, {
        action: 'role_changed',
        targetType: 'member',
        targetId: targetUid,
        summary: `${safeActor} changed ${safeTarget}'s role to ${roleLabel}`.slice(0, 280),
      })
    );
    await batch.commit();

    if (localTripId !== undefined) {
      const existing = await db.trips.get(localTripId);
      if (existing) {
        await db.trips.update(localTripId, {
          members: {
            ...(existing.members ?? {}),
            [targetUid]: newRole,
          },
          updatedAt: Date.now(),
          updatedBy: ownerUid,
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeTripMemberCloud(
  localTripId: number | undefined,
  cloudTripId: string,
  ownerUid: string,
  targetUid: string,
  actorName: string,
  targetName?: string
): Promise<void> {
  if (!cloudTripId || !ownerUid || !targetUid || targetUid === ownerUid) {
    throw new Error('The trip owner cannot be removed. Transfer ownership first.');
  }
  const path = `trips/${cloudTripId}`;
  const tripRef = doc(firestoreDb, 'trips', cloudTripId);
  const activityId = generateCollabId('act');
  const safeActor = actorName.trim().slice(0, 120) || 'Trip Owner';
  const safeTarget = targetName?.trim().slice(0, 80) || 'a member';

  try {
    const batch = writeBatch(firestoreDb);
    batch.update(tripRef, {
      [`members.${targetUid}`]: deleteField(),
      updatedAt: serverTimestamp(),
      updatedBy: ownerUid,
    });
    batch.delete(doc(firestoreDb, 'trips', cloudTripId, 'redemptions', targetUid));
    batch.set(
      doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
      buildCollabActivityCreatePayload(ownerUid, safeActor, {
        action: 'member_removed',
        targetType: 'member',
        targetId: targetUid,
        summary: `${safeActor} removed ${safeTarget} from the trip`.slice(0, 280),
      })
    );
    await batch.commit();

    if (localTripId !== undefined) {
      const existing = await db.trips.get(localTripId);
      if (existing?.members) {
        const nextMembers = { ...existing.members };
        delete nextMembers[targetUid];
        await db.trips.update(localTripId, {
          members: nextMembers,
          updatedAt: Date.now(),
          updatedBy: ownerUid,
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function transferTripOwnershipCloud(
  localTripId: number | undefined,
  cloudTripId: string,
  currentOwnerUid: string,
  newOwnerUid: string,
  actorName: string,
  newOwnerName?: string
): Promise<void> {
  if (!cloudTripId || !currentOwnerUid || !newOwnerUid || newOwnerUid === currentOwnerUid) {
    throw new Error('Select another trip member to transfer ownership to.');
  }
  const path = `trips/${cloudTripId}`;
  const tripRef = doc(firestoreDb, 'trips', cloudTripId);
  const activityId = generateCollabId('act');
  const safeActor = actorName.trim().slice(0, 120) || 'Trip Owner';
  const safeTarget = newOwnerName?.trim().slice(0, 80) || 'a collaborator';

  try {
    const batch = writeBatch(firestoreDb);
    batch.update(tripRef, {
      ownerId: newOwnerUid,
      [`members.${newOwnerUid}`]: 'owner',
      [`members.${currentOwnerUid}`]: 'editor',
      updatedAt: serverTimestamp(),
      updatedBy: currentOwnerUid,
    });
    batch.set(
      doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
      buildCollabActivityCreatePayload(currentOwnerUid, safeActor, {
        action: 'ownership_transferred',
        targetType: 'member',
        targetId: newOwnerUid,
        summary: `${safeActor} transferred ownership to ${safeTarget}`.slice(0, 280),
      })
    );
    await batch.commit();

    if (localTripId !== undefined) {
      const existing = await db.trips.get(localTripId);
      if (existing) {
        await db.trips.update(localTripId, {
          ownerId: newOwnerUid,
          members: {
            ...(existing.members ?? {}),
            [newOwnerUid]: 'owner',
            [currentOwnerUid]: 'editor',
          },
          updatedAt: Date.now(),
          updatedBy: currentOwnerUid,
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function leaveSharedTripCloud(
  localTripId: number | undefined,
  cloudTripId: string,
  uid: string,
  ownerId: string | undefined,
  actorName: string
): Promise<void> {
  if (!cloudTripId || !uid) {
    throw new Error('Missing trip details.');
  }
  if (ownerId === uid) {
    throw new Error('Transfer ownership to another member before leaving this trip.');
  }
  const path = `trips/${cloudTripId}`;
  const tripRef = doc(firestoreDb, 'trips', cloudTripId);
  const activityId = generateCollabId('act');
  const safeActor = actorName.trim().slice(0, 120) || 'Collaborator';

  removingCloudTripIds.add(cloudTripId);
  forceUnsubscribeCloudTripListeners(cloudTripId);

  try {
    const batch = writeBatch(firestoreDb);
    batch.update(tripRef, {
      [`members.${uid}`]: deleteField(),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.delete(doc(firestoreDb, 'trips', cloudTripId, 'redemptions', uid));
    batch.delete(doc(firestoreDb, 'trips', cloudTripId, 'presence', uid));
    batch.set(
      doc(firestoreDb, 'trips', cloudTripId, 'activity', activityId),
      buildCollabActivityCreatePayload(uid, safeActor, {
        action: 'member_left',
        targetType: 'member',
        targetId: uid,
        summary: `${safeActor} left the trip`.slice(0, 280),
      })
    );
    await batch.commit();

    if (localTripId !== undefined) {
      await db.deleteTripCascade(localTripId);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  } finally {
    removingCloudTripIds.delete(cloudTripId);
  }
}

async function batchDeleteDocRefs(
  refs: Array<ReturnType<typeof doc>>
): Promise<void> {
  for (let i = 0; i < refs.length; i += 400) {
    const batch = writeBatch(firestoreDb);
    refs.slice(i, i + 400).forEach((ref) => {
      batch.delete(ref);
    });
    await batch.commit();
  }
}

/**
 * Removes sharing for a trip owned by `ownerUid`:
 * deletes public inviteLinks, all trip subcollections, and the cloud trip doc,
 * while preserving the owner's trip, stops, expenses, and checklist locally.
 */
export async function removeTripSharingCloud(
  localTripId: number | undefined,
  cloudTripId: string,
  ownerUid: string
): Promise<void> {
  if (!cloudTripId || !ownerUid) {
    throw new Error('Missing shared trip details.');
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Connect to the internet before removing sharing.');
  }

  removingCloudTripIds.add(cloudTripId);
  forceUnsubscribeCloudTripListeners(cloudTripId);
  const path = `trips/${cloudTripId}`;

  try {
    // 1. Fetch invites & delete public inviteLinks/{token} first (rules verify parent trip ownerId)
    const invitesSnap = await getDocs(
      collection(firestoreDb, 'trips', cloudTripId, 'invites')
    );
    const inviteTokens = new Set<string>();
    for (const d of invitesSnap.docs) {
      const tok = d.data()?.token;
      if (typeof tok === 'string' && tok.length >= 16) {
        inviteTokens.add(tok);
      }
    }
    if (inviteTokens.size > 0) {
      await Promise.allSettled(
        Array.from(inviteTokens).map((tok) =>
          deleteDoc(doc(firestoreDb, 'inviteLinks', tok))
        )
      );
    }

    // 2. Delete all subcollection docs while trips/{cloudTripId} still exists
    const otherSubcollections = [
      'stops',
      'expenses',
      'settlements',
      'packing',
      'notes',
      'comments',
      'activity',
      'redemptions',
      'presence',
    ] as const;

    const otherSnaps = await Promise.all(
      otherSubcollections.map((sub) =>
        getDocs(collection(firestoreDb, 'trips', cloudTripId, sub))
      )
    );

    const refsToDelete: Array<ReturnType<typeof doc>> = invitesSnap.docs.map((d) => d.ref);
    for (const snap of otherSnaps) {
      for (const d of snap.docs) {
        refsToDelete.push(d.ref);
      }
    }
    if (refsToDelete.length > 0) {
      await batchDeleteDocRefs(refsToDelete);
    }

    // 3. Unsubscribe active subcollection & presence listeners before deleting parent trip
    //    so security rules don't reject active listeners with permission-denied mid-teardown.
    forceUnsubscribeCloudTripListeners(cloudTripId);
    await deleteDoc(doc(firestoreDb, 'trips', cloudTripId));

    // 4. Revert owner's local Dexie trip & items back to clean local-only state
    const targetTrip =
      localTripId !== undefined
        ? await db.trips.get(localTripId)
        : await db.trips.where('cloudId').equals(cloudTripId).first();
    const resolvedLocalId = targetTrip?.id ?? localTripId;

    if (resolvedLocalId !== undefined) {
      const entityKeysToClear = new Set<string>([`trip:${cloudTripId}`]);

      await db.transaction(
        'rw',
        [
          db.trips,
          db.places,
          db.expenses,
          db.checklistItems,
          db.tripNotes,
          db.tripComments,
          db.tripActivity,
          db.tripInvites,
          db.tripSettlements,
        ],
        async () => {
          const [places, expenses, packing] = await Promise.all([
            db.places.where('tripId').equals(resolvedLocalId).toArray(),
            db.expenses.where('tripId').equals(resolvedLocalId).toArray(),
            db.checklistItems.where('tripId').equals(resolvedLocalId).toArray(),
          ]);

          await db.trips.update(resolvedLocalId, {
            cloudId: undefined,
            isShared: false,
            ownerId: undefined,
            members: undefined,
            hideBudgetFromViewers: undefined,
            updatedBy: undefined,
            updatedAt: Date.now(),
          });

          for (const p of places) {
            if (p.cloudId) entityKeysToClear.add(`stop:${p.cloudId}`);
            if (p.id !== undefined) {
              if (p.deleted) {
                await db.places.delete(p.id);
              } else {
                await db.places.update(p.id, {
                  cloudId: undefined,
                  updatedBy: undefined,
                });
              }
            }
          }

          for (const e of expenses) {
            if (e.cloudId) entityKeysToClear.add(`expense:${e.cloudId}`);
            if (e.id !== undefined) {
              if (e.deleted) {
                await db.expenses.delete(e.id);
              } else {
                await db.expenses.update(e.id, {
                  cloudId: undefined,
                  stopId: undefined,
                  paidBy: undefined,
                  splitBetween: undefined,
                  updatedBy: undefined,
                });
              }
            }
          }

          for (const item of packing) {
            if (item.cloudId) entityKeysToClear.add(`packing:${item.cloudId}`);
            if (item.id !== undefined) {
              if (item.deleted) {
                await db.checklistItems.delete(item.id);
              } else {
                await db.checklistItems.update(item.id, {
                  cloudId: undefined,
                  updatedBy: undefined,
                });
              }
            }
          }

          await db.tripNotes.where('tripId').equals(resolvedLocalId).delete();
          await db.tripComments.where('tripId').equals(resolvedLocalId).delete();
          await db.tripActivity.where('tripId').equals(resolvedLocalId).delete();
          await db.tripInvites.where('tripId').equals(resolvedLocalId).delete();
          await db.tripSettlements.where('tripId').equals(resolvedLocalId).delete();
        }
      );

      clearPendingOpsByKeys(entityKeysToClear);
      setFirestorePendingWritesFlag(false);
    }
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('Connect to the internet') ||
        error.message.includes('Missing shared trip details'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  } finally {
    removingCloudTripIds.delete(cloudTripId);
  }
}


