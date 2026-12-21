import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { firestoreDb } from './config';
import { OperationType, handleFirestoreError } from './errorHandling';

export type DevicePlatform = 'android' | 'ios' | 'web';

export interface DeviceNotificationPrefs {
  enabled: boolean;
  collabNewMember: boolean;
  collabCommentOnMyStop: boolean;
  collabChangesToMyItems: boolean;
}

const DEVICE_ID_STORAGE_KEY = 'tripmate_device_id';
const DEVICE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

// Prevent duplicate no-op Firestore writes during re-renders within the same session
const lastSyncedSignatureByKey = new Map<string, string>();

function generateDeviceId(): string {
  const ts = Date.now().toString(36);
  let rand = '';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    rand = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  } else {
    rand =
      Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
  }
  return `dev_${ts}_${rand}`.slice(0, 128);
}

export function getOrCreateDeviceId(): string {
  try {
    if (typeof localStorage !== 'undefined') {
      const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY)?.trim();
      if (existing && DEVICE_ID_PATTERN.test(existing)) {
        return existing;
      }
      const next = generateDeviceId();
      localStorage.setItem(DEVICE_ID_STORAGE_KEY, next);
      return next;
    }
  } catch {
    // Fallback to ephemeral ID if localStorage is unavailable
  }
  return generateDeviceId();
}

export async function upsertUserDeviceToken(params: {
  uid: string;
  token: string;
  platform: DevicePlatform;
  prefs: DeviceNotificationPrefs;
}): Promise<boolean> {
  const uid = params.uid.trim();
  const token = params.token.trim().slice(0, 512);
  if (!uid || token.length < 16) return false;

  const deviceId = getOrCreateDeviceId();
  const path = `users/${uid}/devices/${deviceId}`;
  const signature = JSON.stringify({
    token,
    platform: params.platform,
    enabled: Boolean(params.prefs.enabled),
    collabNewMember: Boolean(params.prefs.collabNewMember),
    collabCommentOnMyStop: Boolean(params.prefs.collabCommentOnMyStop),
    collabChangesToMyItems: Boolean(params.prefs.collabChangesToMyItems),
  });

  if (lastSyncedSignatureByKey.get(path) === signature) {
    return true;
  }

  const deviceRef = doc(firestoreDb, 'users', uid, 'devices', deviceId);
  try {
    const snap = await getDoc(deviceRef);
    const mutableFields = {
      token,
      platform: params.platform,
      enabled: Boolean(params.prefs.enabled),
      collabNewMember: Boolean(params.prefs.collabNewMember),
      collabCommentOnMyStop: Boolean(params.prefs.collabCommentOnMyStop),
      collabChangesToMyItems: Boolean(params.prefs.collabChangesToMyItems),
      updatedAt: serverTimestamp(),
    };

    if (snap.exists()) {
      await updateDoc(deviceRef, mutableFields);
    } else {
      await setDoc(deviceRef, {
        uid,
        deviceId,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    }

    lastSyncedSignatureByKey.set(path, signature);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeUserDeviceToken(uid: string): Promise<void> {
  const cleanUid = uid.trim();
  if (!cleanUid) return;

  let deviceId: string | null = null;
  try {
    deviceId =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(DEVICE_ID_STORAGE_KEY)?.trim() ?? null
        : null;
  } catch {
    deviceId = null;
  }
  if (!deviceId || !DEVICE_ID_PATTERN.test(deviceId)) return;

  const path = `users/${cleanUid}/devices/${deviceId}`;
  lastSyncedSignatureByKey.delete(path);
  try {
    await deleteDoc(doc(firestoreDb, 'users', cleanUid, 'devices', deviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
