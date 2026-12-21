import { Capacitor } from '@capacitor/core';
import {
  PushNotifications,
  type ActionPerformed,
  type PushNotificationSchema,
  type Token,
} from '@capacitor/push-notifications';
import { getPublicAppOrigin, isCapacitorNative } from './native';

export const DEFAULT_NOTIFICATION_CHANNEL_ID = 'tripmate_default';
const FCM_TOKEN_STORAGE_KEY = 'tripmate_fcm_token';

export type NativePushPermission = 'granted' | 'denied' | 'default' | 'unsupported';

export interface ForegroundPushEvent {
  id: string;
  title: string;
  body: string;
  route: string | null;
}

let listenersInitialized = false;
let channelCreated = false;

const tokenListeners = new Set<(token: string) => void>();
const foregroundListeners = new Set<(event: ForegroundPushEvent) => void>();

function mapPermissionState(state: string): NativePushPermission {
  if (state === 'granted') return 'granted';
  if (state === 'denied') return 'denied';
  return 'default';
}

export function getNativePlatformName(): 'android' | 'ios' | 'web' {
  if (!isCapacitorNative()) return 'web';
  const platform = Capacitor.getPlatform();
  if (platform === 'android') return 'android';
  if (platform === 'ios') return 'ios';
  return 'web';
}

export function getStoredFcmToken(): string | null {
  try {
    return typeof localStorage !== 'undefined'
      ? localStorage.getItem(FCM_TOKEN_STORAGE_KEY)
      : null;
  } catch {
    return null;
  }
}

function storeFcmToken(token: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  tokenListeners.forEach((cb) => cb(token));
}

export function subscribeFcmToken(cb: (token: string) => void): () => void {
  tokenListeners.add(cb);
  const existing = getStoredFcmToken();
  if (existing) {
    cb(existing);
  }
  return () => {
    tokenListeners.delete(cb);
  };
}

export function subscribeForegroundNotification(
  cb: (event: ForegroundPushEvent) => void
): () => void {
  foregroundListeners.add(cb);
  return () => {
    foregroundListeners.delete(cb);
  };
}

export async function ensureNotificationChannel(): Promise<void> {
  if (!isCapacitorNative() || Capacitor.getPlatform() !== 'android' || channelCreated) {
    return;
  }
  try {
    await PushNotifications.createChannel({
      id: DEFAULT_NOTIFICATION_CHANNEL_ID,
      name: 'Tripmate Alerts',
      description: 'Trip reminders, collaborator updates, and itinerary alerts',
      importance: 4, // IMPORTANCE_HIGH
      visibility: 1, // VISIBILITY_PUBLIC
      sound: 'default',
      vibration: true,
      lights: true,
      lightColor: '#0A84FF',
    });
    channelCreated = true;
  } catch (err) {
    console.warn('Failed to create notification channel:', err);
  }
}

export async function checkNativePushPermission(): Promise<NativePushPermission> {
  if (!isCapacitorNative()) return 'unsupported';
  try {
    const status = await PushNotifications.checkPermissions();
    return mapPermissionState(status.receive);
  } catch {
    return 'unsupported';
  }
}

export async function requestAndRegisterNativePush(): Promise<NativePushPermission> {
  if (!isCapacitorNative()) return 'unsupported';
  try {
    await ensureNotificationChannel();
    const current = await PushNotifications.checkPermissions();
    let receive = current.receive;
    if (receive !== 'granted') {
      const requested = await PushNotifications.requestPermissions();
      receive = requested.receive;
    }
    const mapped = mapPermissionState(receive);
    if (mapped === 'granted') {
      await PushNotifications.register();
    }
    return mapped;
  } catch (err) {
    console.error('Native push registration failed:', err);
    return 'denied';
  }
}

function resolveNotificationRoute(data: Record<string, unknown> | undefined): string | null {
  if (!data) return null;
  if (typeof data.route === 'string' && data.route.startsWith('/')) {
    return data.route;
  }
  if (typeof data.url === 'string') {
    try {
      const parsed = new URL(data.url, getPublicAppOrigin());
      const path = `${parsed.pathname}${parsed.search}${parsed.hash}`;
      if (path.startsWith('/')) return path;
    } catch {
      if (data.url.startsWith('/')) return data.url;
    }
  }
  if (typeof data.tripId === 'string' && data.tripId.trim()) {
    return `/trips/${data.tripId.trim()}`;
  }
  return null;
}

export function initNativePushListeners(
  onNavigate: (path: string) => void,
  onForegroundNotification?: (notification: PushNotificationSchema) => void
): () => void {
  if (!isCapacitorNative() || listenersInitialized) {
    return () => {};
  }
  listenersInitialized = true;

  void ensureNotificationChannel();

  const regPromise = PushNotifications.addListener('registration', (token: Token) => {
    storeFcmToken(token.value);
    console.info('[Tripmate FCM] Device token registered:', token.value);
  });

  const errPromise = PushNotifications.addListener('registrationError', (err) => {
    console.error('[Tripmate FCM] Registration error:', err.error);
  });

  const fgPromise = PushNotifications.addListener(
    'pushNotificationReceived',
    (notification: PushNotificationSchema) => {
      onForegroundNotification?.(notification);
      const data = notification.data as Record<string, unknown> | undefined;
      const event: ForegroundPushEvent = {
        id: notification.id || `push_${Date.now()}`,
        title: notification.title || 'Tripmate',
        body: notification.body || '',
        route: resolveNotificationRoute(data),
      };
      foregroundListeners.forEach((cb) => cb(event));
    }
  );

  const actionPromise = PushNotifications.addListener(
    'pushNotificationActionPerformed',
    (action: ActionPerformed) => {
      const data = action.notification?.data as Record<string, unknown> | undefined;
      const target = resolveNotificationRoute(data);
      if (target) {
        onNavigate(target);
      }
    }
  );

  // If permission was already granted previously, silently refresh FCM registration token
  void checkNativePushPermission().then((perm) => {
    if (perm === 'granted') {
      void PushNotifications.register().catch(() => {});
    }
  });

  return () => {
    listenersInitialized = false;
    void regPromise.then((h) => h.remove()).catch(() => {});
    void errPromise.then((h) => h.remove()).catch(() => {});
    void fgPromise.then((h) => h.remove()).catch(() => {});
    void actionPromise.then((h) => h.remove()).catch(() => {});
  };
}
