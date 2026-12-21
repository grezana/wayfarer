import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Download, FolderUp, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import {
  getDeferredInstallPrompt,
  getPlatformInfo,
  isCapacitorNative,
  promptNativeInstall,
  subscribeInstallPrompt,
  type DeferredInstallPromptEvent,
} from '../native/native';
import {
  EL01Button,
  EL08IconButton,
  EL14IconTile,
  EL15GlassDialog,
} from './glass';

const INSTALL_BANNER_DISMISSED_KEY = 'tripmate_install_banner_dismissed_v1';
const IOS_STORAGE_NOTICE_DISMISSED_KEY = 'tripmate_ios_storage_notice_dismissed_v1';

function readDismissedFlag(key: string): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeDismissedFlag(key: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, '1');
    }
  } catch {
    // ignore storage errors
  }
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<DeferredInstallPromptEvent | null>(() =>
    getDeferredInstallPrompt()
  );
  const [platform, setPlatform] = useState(() => getPlatformInfo());

  useEffect(() => {
    setPlatform(getPlatformInfo());
    const unsubscribe = subscribeInstallPrompt((evt) => {
      setDeferredPrompt(evt);
      setPlatform(getPlatformInfo());
    });
    const handleAppInstalled = () => {
      setPlatform(getPlatformInfo());
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      unsubscribe();
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const isNative = platform.isNative;
  const isIosBrowser = platform.ios && !isNative;
  const hasNativePrompt = Boolean(deferredPrompt) && !isNative;

  const promptInstall = useCallback(async (): Promise<
    'accepted' | 'dismissed' | 'ios-guide' | 'unavailable'
  > => {
    if (isNative) return 'unavailable';
    if (deferredPrompt) {
      const outcome = await promptNativeInstall();
      if (outcome === 'accepted') {
        setPlatform(getPlatformInfo());
      }
      return outcome;
    }
    if (isIosBrowser) {
      return 'ios-guide';
    }
    return 'unavailable';
  }, [deferredPrompt, isIosBrowser, isNative]);

  return {
    canInstall: !isNative && (hasNativePrompt || isIosBrowser),
    hasNativePrompt,
    isIosSafari: isIosBrowser,
    isInstalled: isNative,
    isNative,
    platform,
    promptInstall,
  };
}

export type UpdateCheckStatus = 'idle' | 'checking' | 'up-to-date' | 'available' | 'error';

interface PwaUpdateContextValue {
  needRefresh: boolean;
  updateAvailable: boolean;
  dismissRefresh: () => void;
  clearUpdateNotification: () => void;
  updateServiceWorker: (reloadPage?: boolean) => Promise<void>;
  checkingUpdate: boolean;
  updateStatus: UpdateCheckStatus;
  lastCheckedAt: Date | null;
  checkForUpdate: () => Promise<'available' | 'up-to-date' | 'error'>;
}

const PwaUpdateContext = createContext<PwaUpdateContextValue | null>(null);

export const PwaUpdateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const updateIntervalRef = useRef<number | null>(null);
  const isMountedRef = useRef(false);
  const updateSwRef = useRef<(reloadPage?: boolean) => Promise<void>>(async () => {});

  const [needRefresh, setNeedRefresh] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<UpdateCheckStatus>('idle');
  const [lastCheckedAt, setLastCheckedAt] = useState<Date | null>(null);

  const needRefreshRef = useRef(needRefresh);
  needRefreshRef.current = needRefresh;
  const updateAvailableRef = useRef(updateAvailable);
  updateAvailableRef.current = updateAvailable;

  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;

    if (import.meta.env.DEV || isCapacitorNative()) {
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((registrations) => {
            for (const registration of registrations) {
              void registration.unregister();
            }
          })
          .catch(() => {});
      }
      return () => {
        cancelled = true;
        isMountedRef.current = false;
      };
    }

    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        if (cancelled || !isMountedRef.current) return;
        setUpdateAvailable(true);
        setNeedRefresh(true);
        setUpdateStatus('available');
      },
      onRegisteredSW(_, registration) {
        if (cancelled || !isMountedRef.current || !registration) return;
        registrationRef.current = registration;
        if (updateIntervalRef.current !== null) {
          window.clearInterval(updateIntervalRef.current);
        }
        updateIntervalRef.current = window.setInterval(() => {
          void registration.update().catch(() => {});
        }, 60 * 60 * 1000);
      },
      onRegisterError() {
        // Ignore transient network/proxy errors when registering the service worker
      },
    });
    updateSwRef.current = updateSW;

    return () => {
      cancelled = true;
      isMountedRef.current = false;
      if (updateIntervalRef.current !== null) {
        window.clearInterval(updateIntervalRef.current);
        updateIntervalRef.current = null;
      }
    };
  }, []);

  const updateServiceWorker = useCallback(async (reloadPage = true) => {
    await updateSwRef.current(reloadPage);
  }, []);

  const checkForUpdate = useCallback(async (): Promise<'available' | 'up-to-date' | 'error'> => {
    if (isCapacitorNative()) {
      setLastCheckedAt(new Date());
      setUpdateStatus('up-to-date');
      setCheckingUpdate(false);
      return 'up-to-date';
    }

    setCheckingUpdate(true);
    setUpdateStatus('checking');
    try {
      let reg = registrationRef.current;
      if (!reg && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        reg = (await navigator.serviceWorker.getRegistration()) ?? null;
        registrationRef.current = reg;
      }

      if (reg) {
        await reg.update();
        if (reg.waiting || reg.installing) {
          if (isMountedRef.current) {
            if (reg.waiting) {
              setUpdateAvailable(true);
              setNeedRefresh(true); // open centered update dialog when a waiting SW is ready
            } else if (reg.installing) {
              const installingWorker = reg.installing;
              const onStateChange = () => {
                if (
                  installingWorker.state === 'installed' &&
                  navigator.serviceWorker.controller &&
                  isMountedRef.current
                ) {
                  setUpdateAvailable(true);
                  setNeedRefresh(true);
                  setUpdateStatus('available');
                  installingWorker.removeEventListener('statechange', onStateChange);
                }
              };
              installingWorker.addEventListener('statechange', onStateChange);
            }
            setLastCheckedAt(new Date());
            setUpdateStatus('available');
          }
          return 'available';
        }
      } else {
        const res = await fetch('/', { cache: 'no-store', method: 'HEAD' });
        if (!res.ok) {
          throw new Error('Could not reach update server');
        }
      }

      if (isMountedRef.current) {
        setLastCheckedAt(new Date());
      }
      if (needRefreshRef.current || updateAvailableRef.current) {
        if (isMountedRef.current) {
          setNeedRefresh(true);
          setUpdateStatus('available');
        }
        return 'available';
      }
      if (isMountedRef.current) {
        setUpdateStatus('up-to-date');
      }
      return 'up-to-date';
    } catch {
      if (isMountedRef.current) {
        setLastCheckedAt(new Date());
        setUpdateStatus('error');
      }
      return 'error';
    } finally {
      if (isMountedRef.current) {
        setCheckingUpdate(false);
      }
    }
  }, []);

  const dismissRefresh = useCallback(() => {
    // Closing via "Later" hides the dialog while keeping the update inside Notifications
    setNeedRefresh(false);
  }, []);

  const clearUpdateNotification = useCallback(() => {
    setNeedRefresh(false);
    setUpdateAvailable(false);
  }, []);

  return (
    <PwaUpdateContext.Provider
      value={{
        needRefresh,
        updateAvailable,
        dismissRefresh,
        clearUpdateNotification,
        updateServiceWorker,
        checkingUpdate,
        updateStatus,
        lastCheckedAt,
        checkForUpdate,
      }}
    >
      {children}
    </PwaUpdateContext.Provider>
  );
};

export function usePwaUpdate(): PwaUpdateContextValue {
  const ctx = useContext(PwaUpdateContext);
  if (!ctx) {
    throw new Error('usePwaUpdate must be used within PwaUpdateProvider');
  }
  return ctx;
}

export const PwaUpdatePrompt: React.FC = () => {
  const { needRefresh, dismissRefresh, updateServiceWorker } = usePwaUpdate();

  return (
    <EL15GlassDialog
      open={needRefresh}
      onClose={dismissRefresh}
      phoneCentered
      compact
      showCloseButton={false}
      maxWidth={380}
      headerIcon={
        <EL14IconTile>
          <Smartphone size={18} strokeWidth={2} />
        </EL14IconTile>
      }
      title="Update available"
      subtitle="A new version is ready to install"
      footer={
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <EL01Button variant="glass" fullWidth onClick={dismissRefresh}>
            Later
          </EL01Button>
          <EL01Button
            variant="primary"
            fullWidth
            onClick={() => updateServiceWorker(true)}
          >
            Update
          </EL01Button>
        </div>
      }
    >
      <p className="text-[14px] text-[var(--ct2)] leading-relaxed py-1">
        Choose <strong className="text-[var(--ct)]">Update</strong> to reload now, or{' '}
        <strong className="text-[var(--ct)]">Later</strong> to keep it in Notifications.
      </p>
    </EL15GlassDialog>
  );
};

// Lightweight inline SVG illustrating Safari's Share -> Add to Home Screen flow
const IosShareToHomeIllustration: React.FC = () => (
  <svg
    viewBox="0 0 220 64"
    width="220"
    height="64"
    fill="none"
    aria-hidden="true"
    className="w-full max-w-[220px] h-auto shrink-0"
  >
    <rect
      x="2"
      y="6"
      width="92"
      height="52"
      rx="16"
      fill="var(--surface)"
      stroke="var(--rim)"
    />
    <path
      d="M48 40V22M48 22L41 29M48 22L55 29"
      stroke="var(--accent)"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M36 33V43C36 44.6569 37.3431 46 39 46H57C58.6569 46 60 44.6569 60 43V33"
      stroke="var(--accent)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M102 32H118M118 32L112 26M118 32L112 38"
      stroke="var(--ct2)"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="126"
      y="6"
      width="92"
      height="52"
      rx="16"
      fill="var(--surface)"
      stroke="var(--rim)"
    />
    <rect
      x="159"
      y="19"
      width="26"
      height="26"
      rx="7"
      stroke="var(--accent)"
      strokeWidth="2.4"
    />
    <path
      d="M172 26V38M166 32H178"
      stroke="var(--accent)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

interface InstallBannerProps {
  onInstallClick: () => void;
  onRestoreBackup: () => void;
}

export const InstallBanner: React.FC<InstallBannerProps> = ({
  onInstallClick,
  onRestoreBackup,
}) => {
  const { canInstall, hasNativePrompt, isIosSafari, isNative } = usePwaInstall();
  const [dismissed, setDismissed] = useState(() =>
    readDismissedFlag(INSTALL_BANNER_DISMISSED_KEY)
  );

  if (isNative || !canInstall || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    writeDismissedFlag(INSTALL_BANNER_DISMISSED_KEY);
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label={isIosSafari ? 'Add Tripmate to Home Screen' : 'Install Tripmate'}
      className="only-browser mb-3"
    >
      <div className="glass g-sec soft-shadow rounded-[var(--r-card)] px-3.5 py-3 flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <EL14IconTile>
              {isIosSafari ? (
                <Share size={18} strokeWidth={2} />
              ) : (
                <Download size={18} strokeWidth={2} />
              )}
            </EL14IconTile>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-bold text-[var(--ct)] leading-snug">
                {isIosSafari ? 'Add Tripmate to Home Screen' : 'Install Tripmate'}
              </div>
              <p className="caption mt-0.5 leading-snug">
                {isIosSafari
                  ? 'Tap Share, then Add to Home Screen for full-screen offline use. iOS keeps separate storage from Safari — you may need to sign in again or restore a JSON backup.'
                  : 'Get a full-screen offline app experience with quick home-screen shortcuts.'}
              </p>
            </div>
          </div>
          <EL08IconButton
            variant="ghost"
            aria-label="Dismiss install hint"
            onClick={handleDismiss}
            className="-mt-1 -mr-1 shrink-0"
          >
            <X size={16} strokeWidth={2} />
          </EL08IconButton>
        </div>

        {isIosSafari && (
          <div className="flex justify-center py-0.5">
            <IosShareToHomeIllustration />
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {hasNativePrompt && (
            <EL01Button
              variant="primary"
              size="sm"
              startIcon={<Download size={14} strokeWidth={2} />}
              onClick={onInstallClick}
            >
              Install
            </EL01Button>
          )}
          {isIosSafari && (
            <>
              <EL01Button
                variant="primary"
                size="sm"
                startIcon={<PlusSquare size={14} strokeWidth={2} />}
                onClick={onInstallClick}
              >
                How to install
              </EL01Button>
              <EL01Button
                variant="glass"
                size="sm"
                startIcon={<FolderUp size={14} strokeWidth={2} />}
                onClick={onRestoreBackup}
              >
                Restore JSON
              </EL01Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface IosStandaloneStorageNoticeProps {
  hasUser: boolean;
  tripCount: number;
  onSignIn: () => void;
  onRestoreBackup: () => void;
}

export const IosStandaloneStorageNotice: React.FC<IosStandaloneStorageNoticeProps> = ({
  hasUser,
  tripCount,
  onSignIn,
  onRestoreBackup,
}) => {
  const { platform } = usePwaInstall();
  const [dismissed, setDismissed] = useState(() =>
    readDismissedFlag(IOS_STORAGE_NOTICE_DISMISSED_KEY)
  );

  // Only show inside a fresh iOS Home Screen web app where separate storage is empty
  if (!platform.ios || !platform.standalone || hasUser || tripCount > 0 || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    writeDismissedFlag(IOS_STORAGE_NOTICE_DISMISSED_KEY);
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label="iOS Home Screen storage notice"
      className="mb-3"
    >
      <div className="card soft-shadow flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-bold text-[var(--ct)] leading-snug">
              Fresh Home Screen storage
            </div>
            <p className="caption mt-0.5 leading-snug">
              iOS Home Screen web apps keep separate storage from Safari. Sign in again to
              sync shared trips, or restore a JSON backup saved from Safari.
            </p>
          </div>
          <EL08IconButton
            variant="ghost"
            aria-label="Dismiss storage notice"
            onClick={handleDismiss}
            className="-mt-1 -mr-1 shrink-0"
          >
            <X size={16} strokeWidth={2} />
          </EL08IconButton>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <EL01Button variant="primary" size="sm" onClick={onSignIn}>
            Sign in again
          </EL01Button>
          <EL01Button
            variant="glass"
            size="sm"
            startIcon={<FolderUp size={14} strokeWidth={2} />}
            onClick={onRestoreBackup}
          >
            Restore JSON
          </EL01Button>
        </div>
      </div>
    </div>
  );
};

interface IosInstallHelpDialogProps {
  open: boolean;
  onClose: () => void;
  onRestoreBackup?: () => void;
}

export const IosInstallHelpDialog: React.FC<IosInstallHelpDialogProps> = ({
  open,
  onClose,
  onRestoreBackup,
}) => {
  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      title="Install Tripmate on iOS"
      subtitle="Add Tripmate to your Home Screen for full-screen offline access."
      footer={
        <div className="flex items-center gap-2 flex-wrap justify-end w-full">
          {onRestoreBackup && (
            <EL01Button
              variant="glass"
              startIcon={<FolderUp size={15} strokeWidth={2} />}
              onClick={() => {
                onClose();
                onRestoreBackup();
              }}
            >
              Restore JSON
            </EL01Button>
          )}
          <EL01Button variant="primary" onClick={onClose}>
            Got it
          </EL01Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3 py-2">
        <div className="flex justify-center py-1">
          <IosShareToHomeIllustration />
        </div>

        <div className="card flex items-center gap-3.5">
          <EL14IconTile>
            <Share size={18} strokeWidth={2} />
          </EL14IconTile>
          <p className="text-[14px] text-[var(--ct)] leading-snug">
            1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
          </p>
        </div>

        <div className="card flex items-center gap-3.5">
          <EL14IconTile>
            <PlusSquare size={18} strokeWidth={2} />
          </EL14IconTile>
          <p className="text-[14px] text-[var(--ct)] leading-snug">
            2. Scroll down and tap <strong>Add to Home Screen</strong>.
          </p>
        </div>

        <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5">
          <p className="caption leading-relaxed">
            <strong className="text-[var(--ct)]">Separate storage on iOS:</strong> The Home
            Screen app does not share Safari&apos;s sign-in or local data. After installing,{' '}
            <strong>sign in again</strong> to sync shared trips, or export a JSON backup from
            Safari and restore it in Settings → Backup &amp; Restore.
          </p>
        </div>
      </div>
    </EL15GlassDialog>
  );
};
