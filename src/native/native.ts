import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isCapacitorNative(): boolean {
  try {
    return typeof window !== 'undefined' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

const DEFAULT_PUBLIC_APP_ORIGIN = 'https://tripmate.fly.dev';

/**
 * Public web origin used for shareable invite links and QR codes.
 * Inside Capacitor native shells, window.location.origin is https://localhost
 * (Android) or capacitor://localhost (iOS), so fall back to the deployed origin.
 */
export function getPublicAppOrigin(): string {
  const configured = (import.meta.env.VITE_PUBLIC_APP_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, '');
  if (configured) {
    return configured;
  }

  if (typeof window !== 'undefined') {
    const { origin, protocol, hostname } = window.location;
    const isNativeLocalOrigin =
      isCapacitorNative() &&
      (protocol === 'capacitor:' || protocol === 'ionic:' || hostname === 'localhost');
    if (!isNativeLocalOrigin && origin && origin !== 'null') {
      return origin.replace(/\/+$/, '');
    }
  }

  return DEFAULT_PUBLIC_APP_ORIGIN;
}

export async function nativeShare(options: {
  title?: string;
  text?: string;
  url?: string;
}): Promise<'shared' | 'cancelled' | 'unavailable'> {
  if (!isCapacitorNative()) return 'unavailable';
  try {
    await Share.share({
      title: options.title,
      text: options.text,
      url: options.url,
      dialogTitle: options.title,
    });
    return 'shared';
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/cancel|abort/i.test(msg)) return 'cancelled';
    return 'unavailable';
  }
}

// D1. Keep a single <meta name="theme-color"> synced with the active theme (Auto/Light/Dark/AMOLED).
export function setThemeColor(hex: string): void {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.remove());
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = hex;
  document.head.appendChild(meta);

  const clean = hex.trim().replace('#', '');
  let isLight = false;
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    isLight = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55;
  }

  // Sync Capacitor native status bar icon contrast (Style.Light = dark icons on light bg).
  if (isCapacitorNative()) {
    void StatusBar.setStyle({ style: isLight ? Style.Light : Style.Dark }).catch(() => {});
    if (Capacitor.getPlatform() === 'android') {
      void StatusBar.setBackgroundColor({ color: hex }).catch(() => {});
    }
  }

  // Optional bridge for the iOS WKWebView wrap (Part 10): keeps status bar and backdrop synced.
  const win = window as Window & {
    webkit?: {
      messageHandlers?: {
        tripmateTheme?: { postMessage: (payload: { style: 'light' | 'dark'; color: string }) => void };
      };
    };
  };
  const handler = win.webkit?.messageHandlers?.tripmateTheme;
  if (handler) {
    handler.postMessage({ style: isLight ? 'dark' : 'light', color: hex });
  }
}

// D4. Track on-screen keyboard height via visualViewport, exposing --kb and body.kb-open.
export function watchKeyboard(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }
  const vv = window.visualViewport;
  if (!vv) return () => {};

  const update = () => {
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty('--kb', `${kb}px`);
    document.body.classList.toggle('kb-open', kb > 120);
  };

  vv.addEventListener('resize', update);
  vv.addEventListener('scroll', update);
  window.addEventListener('orientationchange', update);
  update();

  return () => {
    vv.removeEventListener('resize', update);
    vv.removeEventListener('scroll', update);
    window.removeEventListener('orientationchange', update);
  };
}

// D3. Subtle haptic pulse on Android touch devices (no-op on iOS/desktop).
export function haptic(ms = 10): void {
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function' &&
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: coarse)').matches
  ) {
    try {
      navigator.vibrate(ms);
    } catch {
      // ignore blocked vibration
    }
  }
}

// D8. View Transitions API helper for native-like push/pop navigation with fallback.
export function navigateWithTransition(update: () => void, back = false): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    update();
    return;
  }
  const reduced =
    document.documentElement.dataset.reduceMotion === 'true' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  if (reduced || typeof doc.startViewTransition !== 'function') {
    update();
    return;
  }
  document.documentElement.classList.toggle('vt-back', back);
  doc.startViewTransition(() => {
    update();
  });
}

// D5. Back button & edge-swipe overlay stack: top dialog, sheet, or menu closes before navigating back.
type OverlayEntry = { id: string; close: () => void };
const overlayStack: OverlayEntry[] = [];
let overlayListenerAttached = false;
let pendingProgrammaticBack = 0;

function ensureOverlayPopListener(): void {
  if (overlayListenerAttached || typeof window === 'undefined') return;
  overlayListenerAttached = true;

  window.addEventListener(
    'popstate',
    (event: PopStateEvent) => {
      // Ignore synthetic history.back() calls made when an overlay closes via UI
      if (pendingProgrammaticBack > 0) {
        pendingProgrammaticBack -= 1;
        event.stopImmediatePropagation();
        return;
      }

      if (overlayStack.length === 0) return;

      // Close topmost overlay first and prevent React Router from popping the route behind it
      const top = overlayStack.pop();
      event.stopImmediatePropagation();
      top?.close();
    },
    true
  );
}

let overlaySeq = 0;

export function openOverlay(id: string, close: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  ensureOverlayPopListener();

  overlaySeq += 1;
  const instanceId = `${id}:${overlaySeq}`;
  const currentState =
    window.history.state && typeof window.history.state === 'object'
      ? (window.history.state as Record<string, unknown>)
      : {};
  window.history.pushState({ ...currentState, overlay: instanceId }, '');
  overlayStack.push({ id: instanceId, close });

  let cleaned = false;
  return () => {
    if (cleaned) return;
    cleaned = true;

    const idx = overlayStack.findIndex((entry) => entry.id === instanceId);
    if (idx === -1) {
      // Already popped by hardware back / edge-swipe
      return;
    }

    const isTop = idx === overlayStack.length - 1;
    overlayStack.splice(idx, 1);

    const stateOverlay = (window.history.state as { overlay?: string } | null)?.overlay;
    if (isTop && stateOverlay === instanceId) {
      pendingProgrammaticBack += 1;
      window.history.back();
    }
  };
}

export function tryCloseTopOverlay(): boolean {
  if (overlayStack.length === 0) return false;
  const top = overlayStack.pop();
  const stateOverlay = (window.history.state as { overlay?: string } | null)?.overlay;
  if (top && stateOverlay === top.id) {
    pendingProgrammaticBack += 1;
    window.history.back();
  }
  top?.close();
  return true;
}

// D2. Platform and display-mode classes on <html> (ios, android, twa, standalone, is-native).
export interface PlatformInfo {
  ios: boolean;
  android: boolean;
  twa: boolean;
  wrap: boolean;
  standalone: boolean;
  isNative: boolean;
}

export function getPlatformInfo(): PlatformInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      ios: false,
      android: false,
      twa: false,
      wrap: false,
      standalone: false,
      isNative: false,
    };
  }
  const ua = navigator.userAgent || '';
  const capNative = isCapacitorNative();
  const capPlatform = capNative ? Capacitor.getPlatform() : '';
  const ios =
    capPlatform === 'ios' ||
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = capPlatform === 'android' || /Android/i.test(ua);
  const twa = typeof document !== 'undefined' && document.referrer.startsWith('android-app://');
  const wrap = capNative || /TripmateApp/.test(ua); // Capacitor shell or iOS WKWebView wrapper
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return {
    ios,
    android,
    twa,
    wrap,
    standalone,
    isNative: twa || wrap || standalone,
  };
}

export function markPlatform(): PlatformInfo {
  const info = getPlatformInfo();
  if (typeof document === 'undefined') return info;
  const h = document.documentElement;
  h.classList.toggle('ios', info.ios);
  h.classList.toggle('android', info.android);
  h.classList.toggle('is-native', info.isNative);
  h.classList.toggle('twa', info.twa);
  h.classList.toggle('standalone', info.standalone);

  if (typeof window !== 'undefined' && window.matchMedia) {
    const mq = window.matchMedia('(display-mode: standalone)');
    const onChange = () => {
      const updated = getPlatformInfo();
      h.classList.toggle('is-native', updated.isNative);
      h.classList.toggle('standalone', updated.standalone);
    };
    mq.addEventListener?.('change', onChange);
  }
  return info;
}

// D9. Capture beforeinstallprompt early so browser install button works even if event fires before React mounts.
export interface DeferredInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

let deferredInstallPrompt: DeferredInstallPromptEvent | null = null;
const installPromptListeners = new Set<(event: DeferredInstallPromptEvent | null) => void>();
let installListenerInitialized = false;

function notifyInstallListeners(): void {
  installPromptListeners.forEach((cb) => cb(deferredInstallPrompt));
}

export function initInstallPrompt(): void {
  if (installListenerInitialized || typeof window === 'undefined') return;
  installListenerInitialized = true;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredInstallPrompt = e as DeferredInstallPromptEvent;
    notifyInstallListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    markPlatform();
    notifyInstallListeners();
  });
}

export function getDeferredInstallPrompt(): DeferredInstallPromptEvent | null {
  return deferredInstallPrompt;
}

export function subscribeInstallPrompt(
  cb: (event: DeferredInstallPromptEvent | null) => void
): () => void {
  installPromptListeners.add(cb);
  cb(deferredInstallPrompt);
  return () => {
    installPromptListeners.delete(cb);
  };
}

export async function promptNativeInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredInstallPrompt) return 'unavailable';
  const evt = deferredInstallPrompt;
  await evt.prompt();
  const choice = await evt.userChoice;
  deferredInstallPrompt = null;
  notifyInstallListeners();
  return choice.outcome;
}

// D7. Ask the browser not to evict Tripmate's local IndexedDB storage.
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) {
    return false;
  }
  try {
    const already = await navigator.storage.persisted?.();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

// D6. Suppress context menu on UI chrome while preserving it for selectable text and inputs.
let contextMenuInitialized = false;
export function initContextMenuGuard(): void {
  if (contextMenuInitialized || typeof document === 'undefined') return;
  contextMenuInitialized = true;
  document.addEventListener('contextmenu', (e) => {
    const target = e.target as Element | null;
    if (!target?.closest?.('.selectable, input, textarea, [contenteditable]')) {
      e.preventDefault();
    }
  });
}






