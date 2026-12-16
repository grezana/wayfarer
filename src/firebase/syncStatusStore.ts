import { useSyncExternalStore } from 'react';

export type SyncState = 'synced' | 'syncing' | 'offline';

export interface PendingSyncOp {
  entityKey: string;
  fields: string[];
  createdAt: number;
}

export interface SyncStatusSnapshot {
  isOnline: boolean;
  state: SyncState;
  queuedCount: number;
  inFlightCount: number;
  hasFirestorePendingWrites: boolean;
  label: string;
}

export interface CollabConflictToastEvent {
  id: string;
  actorUid: string;
  actorName: string;
  message: string;
  entityKey: string;
  onUndo?: () => Promise<void>;
}

interface LocalEditRecord {
  at: number;
  fields: Set<string>;
}

const PENDING_STORAGE_KEY = 'tripmate_collab_pending_ops_v1';
const COMMENT_READS_STORAGE_KEY = 'tripmate_comment_reads_v1';

let onlineFlag = typeof navigator !== 'undefined' ? navigator.onLine : true;
let inFlightCount = 0;
let firestorePendingWrites = false;
const pendingOps = new Map<string, PendingSyncOp>();
const recentLocalEdits = new Map<string, LocalEditRecord>();
const activeEditingTargets = new Map<string, Set<string>>();
const emittedConflictKeys = new Set<string>();
const waitingOfflineResolvers = new Set<() => void>();

const statusListeners = new Set<() => void>();
const conflictListeners = new Set<(event: CollabConflictToastEvent) => void>();
const commentReadListeners = new Set<() => void>();

let commentReadsCache: Record<string, number> = {};

function loadPersistedPendingOps() {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as PendingSyncOp[];
    if (!Array.isArray(parsed)) return;
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    for (const op of parsed) {
      if (op && typeof op.entityKey === 'string' && Array.isArray(op.fields) && op.createdAt > cutoff) {
        pendingOps.set(op.entityKey, op);
      }
    }
  } catch {
    // Ignore storage read errors
  }
}

function persistPendingOps() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PENDING_STORAGE_KEY,
      JSON.stringify(Array.from(pendingOps.values()))
    );
  } catch {
    // Ignore quota errors
  }
}

function loadCommentReads() {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(COMMENT_READS_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, number>;
    if (parsed && typeof parsed === 'object') {
      commentReadsCache = parsed;
    }
  } catch {
    commentReadsCache = {};
  }
}

function persistCommentReads() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      COMMENT_READS_STORAGE_KEY,
      JSON.stringify(commentReadsCache)
    );
  } catch {
    // Ignore storage errors
  }
}

loadPersistedPendingOps();
loadCommentReads();

let currentSnapshot: SyncStatusSnapshot = computeSnapshot();

function computeSnapshot(): SyncStatusSnapshot {
  const queuedCount = pendingOps.size;
  if (!onlineFlag) {
    return {
      isOnline: false,
      state: 'offline',
      queuedCount,
      inFlightCount,
      hasFirestorePendingWrites: firestorePendingWrites,
      label: queuedCount > 0 ? `Offline ${queuedCount} queued` : 'Offline',
    };
  }
  if (queuedCount > 0 || inFlightCount > 0 || firestorePendingWrites) {
    return {
      isOnline: true,
      state: 'syncing',
      queuedCount,
      inFlightCount,
      hasFirestorePendingWrites: firestorePendingWrites,
      label: 'Syncing',
    };
  }
  return {
    isOnline: true,
    state: 'synced',
    queuedCount: 0,
    inFlightCount: 0,
    hasFirestorePendingWrites: false,
    label: 'Synced',
  };
}

function notifyStatus() {
  currentSnapshot = computeSnapshot();
  statusListeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    onlineFlag = true;
    notifyStatus();
  });
  window.addEventListener('offline', () => {
    onlineFlag = false;
    waitingOfflineResolvers.forEach((resolve) => resolve());
    waitingOfflineResolvers.clear();
    notifyStatus();
  });
}

export function setOnlineStatus(online: boolean): void {
  if (onlineFlag === online) return;
  onlineFlag = online;
  if (!online) {
    waitingOfflineResolvers.forEach((resolve) => resolve());
    waitingOfflineResolvers.clear();
  }
  notifyStatus();
}

export function setFirestorePendingWritesFlag(pending: boolean): void {
  if (firestorePendingWrites === pending) return;
  firestorePendingWrites = pending;
  notifyStatus();
}

export function getSyncStatusSnapshot(): SyncStatusSnapshot {
  return currentSnapshot;
}

export function subscribeSyncStatus(listener: () => void): () => void {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}

export function useSyncStatus(): SyncStatusSnapshot {
  return useSyncExternalStore(
    subscribeSyncStatus,
    getSyncStatusSnapshot,
    getSyncStatusSnapshot
  );
}

export function enqueuePendingOp(entityKey: string, fields: string[]): void {
  const existing = pendingOps.get(entityKey);
  const mergedFields = new Set([...(existing?.fields ?? []), ...fields]);
  pendingOps.set(entityKey, {
    entityKey,
    fields: Array.from(mergedFields),
    createdAt: Date.now(),
  });
  persistPendingOps();
  recordLocalEdit(entityKey, fields);
  notifyStatus();
}

export function completePendingOp(entityKey: string): void {
  if (pendingOps.delete(entityKey)) {
    persistPendingOps();
    notifyStatus();
  }
}

export function clearAllPendingOps(): void {
  if (pendingOps.size > 0) {
    pendingOps.clear();
    persistPendingOps();
  }
  firestorePendingWrites = false;
  notifyStatus();
}

export function clearPendingOpsByKeys(keys: Iterable<string>): void {
  let changed = false;
  for (const key of keys) {
    if (pendingOps.delete(key)) {
      changed = true;
    }
    recentLocalEdits.delete(key);
    activeEditingTargets.delete(key);
  }
  if (changed) {
    persistPendingOps();
    notifyStatus();
  }
}

export function getPendingFieldsForEntity(entityKey: string): Set<string> | null {
  const op = pendingOps.get(entityKey);
  if (!op) return null;
  return new Set(op.fields);
}

export function recordLocalEdit(entityKey: string, fields: string[]): void {
  const existing = recentLocalEdits.get(entityKey);
  const merged = new Set([...(existing?.fields ?? []), ...fields]);
  recentLocalEdits.set(entityKey, {
    at: Date.now(),
    fields: merged,
  });
}

export function setActiveEditingEntity(entityKey: string | null, fields?: string[]): void {
  if (!entityKey) return;
  activeEditingTargets.set(entityKey, new Set(fields ?? ['*']));
}

export function clearActiveEditingEntity(entityKey: string | null): void {
  if (!entityKey) return;
  activeEditingTargets.delete(entityKey);
}

export function getRecentLocalEditedFields(
  entityKey: string,
  windowMs = 90_000
): Set<string> | null {
  const active = activeEditingTargets.get(entityKey);
  if (active) return active;

  const rec = recentLocalEdits.get(entityKey);
  if (!rec) return null;
  if (Date.now() - rec.at > windowMs) {
    recentLocalEdits.delete(entityKey);
    return null;
  }
  return rec.fields;
}

/**
 * Wraps a collaborative Firestore write so:
 * 1. It tracks pending queued items per entity/field for COL-08 (`Offline - N queued` / `Syncing` / `Synced`).
 * 2. Offline writes queue into Firestore persistent cache immediately without blocking/freezing UI modals.
 */
export async function dispatchQueuedCloudWrite<T>(
  entityKey: string,
  fields: string[],
  writer: () => Promise<T>
): Promise<T | undefined> {
  enqueuePendingOp(entityKey, fields);
  inFlightCount += 1;
  notifyStatus();

  const writePromise = writer()
    .then((result) => {
      completePendingOp(entityKey);
      return result;
    })
    .finally(() => {
      inFlightCount = Math.max(0, inFlightCount - 1);
      notifyStatus();
    });

  // If offline, Firestore queues persistently in localCache and resolves only on reconnect;
  // do not block the UI Save/Delete caller waiting for remote ACK.
  if (!onlineFlag) {
    writePromise.catch((err) => {
      console.error(`Queued offline write failed for ${entityKey}:`, err);
    });
    await new Promise((resolve) => setTimeout(resolve, 10));
    return undefined;
  }

  // If connection drops mid-flight, release UI immediately while keeping writePromise queued.
  return new Promise<T | undefined>((resolve, reject) => {
    let settled = false;
    const onOffline = () => {
      if (settled) return;
      settled = true;
      waitingOfflineResolvers.delete(onOffline);
      writePromise.catch((err) => {
        console.error(`Queued write failed after offline transition (${entityKey}):`, err);
      });
      resolve(undefined);
    };

    waitingOfflineResolvers.add(onOffline);

    writePromise
      .then((res) => {
        if (settled) return;
        settled = true;
        waitingOfflineResolvers.delete(onOffline);
        resolve(res);
      })
      .catch((err) => {
        if (settled) return;
        settled = true;
        waitingOfflineResolvers.delete(onOffline);
        reject(err);
      });
  });
}

export function subscribeCollabConflicts(
  listener: (event: CollabConflictToastEvent) => void
): () => void {
  conflictListeners.add(listener);
  return () => {
    conflictListeners.delete(listener);
  };
}

export function emitCollabConflictOnce(
  dedupeKey: string,
  event: Omit<CollabConflictToastEvent, 'id'>
): void {
  if (emittedConflictKeys.has(dedupeKey)) return;
  emittedConflictKeys.add(dedupeKey);
  if (emittedConflictKeys.size > 300) {
    const first = emittedConflictKeys.values().next().value;
    if (first) emittedConflictKeys.delete(first);
  }
  const fullEvent: CollabConflictToastEvent = {
    ...event,
    id: dedupeKey,
  };
  conflictListeners.forEach((listener) => listener(fullEvent));
}

export function buildCommentThreadKey(
  cloudTripId: string,
  targetType: string,
  targetId?: string
): string {
  return `${cloudTripId}::${targetType}::${targetId ?? 'trip'}`;
}

export function getCommentLastReadAt(
  cloudTripId: string,
  targetType: string,
  targetId?: string
): number {
  const key = buildCommentThreadKey(cloudTripId, targetType, targetId);
  return commentReadsCache[key] ?? 0;
}

export function markCommentThreadRead(
  cloudTripId: string,
  targetType: string,
  targetId?: string,
  timestamp = Date.now()
): void {
  const key = buildCommentThreadKey(cloudTripId, targetType, targetId);
  if ((commentReadsCache[key] ?? 0) >= timestamp) return;
  commentReadsCache = {
    ...commentReadsCache,
    [key]: timestamp,
  };
  persistCommentReads();
  commentReadListeners.forEach((listener) => listener());
}

export function useCommentReadVersion(): number {
  return useSyncExternalStore(
    (listener) => {
      commentReadListeners.add(listener);
      return () => {
        commentReadListeners.delete(listener);
      };
    },
    () => Object.keys(commentReadsCache).length + Object.values(commentReadsCache).reduce((a, b) => a + b, 0),
    () => 0
  );
}

export function formatRelativeTime(timestampMs: number, nowMs = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestampMs).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export type OwnedCollabEntityKind = 'stop' | 'expense' | 'packing';

const MY_ENTITIES_PREFIX = 'tripmate_my_collab_entities_v1:';
const myEntitiesMemory = new Map<string, Set<string>>();

function readMyEntitiesSet(uid: string): Set<string> {
  const cleanUid = uid.trim();
  if (!cleanUid) return new Set();
  const cached = myEntitiesMemory.get(cleanUid);
  if (cached) return cached;

  const set = new Set<string>();
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(`${MY_ENTITIES_PREFIX}${cleanUid}`);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          for (const entry of parsed) {
            if (typeof entry === 'string' && entry.length > 0) {
              set.add(entry);
            }
          }
        }
      }
    } catch {
      // Ignore localStorage read errors
    }
  }
  myEntitiesMemory.set(cleanUid, set);
  return set;
}

export function markMyCollabEntity(
  uid: string | undefined,
  kind: OwnedCollabEntityKind,
  cloudId: string | undefined
): void {
  if (!uid || !cloudId) return;
  const set = readMyEntitiesSet(uid);
  const key = `${kind}:${cloudId}`;
  if (set.has(key)) return;
  set.add(key);

  if (set.size > 1500) {
    const trimmed = Array.from(set).slice(-1200);
    set.clear();
    for (const item of trimmed) set.add(item);
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        `${MY_ENTITIES_PREFIX}${uid.trim()}`,
        JSON.stringify(Array.from(set))
      );
    } catch {
      // Ignore quota errors
    }
  }
}

export function isMyCollabEntity(
  uid: string | undefined,
  kind: OwnedCollabEntityKind,
  cloudId: string | undefined
): boolean {
  if (!uid || !cloudId) return false;
  return readMyEntitiesSet(uid).has(`${kind}:${cloudId}`);
}

