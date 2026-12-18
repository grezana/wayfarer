import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Share, PlusSquare, Smartphone } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import {
  EL01Button,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
} from './glass';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export function usePwaInstall() {
  const isCapacitorNative =
    typeof window !== 'undefined' &&
    Boolean(window.Capacitor?.isNativePlatform?.());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      Boolean(window.Capacitor?.isNativePlatform?.()) ||
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });

  const isIosSafari =
    typeof window !== 'undefined' &&
    !isCapacitorNative &&
    /iPad|iPhone|iPod/.test(window.navigator.userAgent) &&
    !(window as Window & { MSStream?: unknown }).MSStream;

  useEffect(() => {
    if (isCapacitorNative) return;
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isCapacitorNative]);

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'ios-guide' | 'unavailable'> => {
    if (isCapacitorNative) {
      return 'unavailable';
    }
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstalled(true);
      }
      return choice.outcome;
    }
    if (isIosSafari && !isInstalled) {
      return 'ios-guide';
    }
    return 'unavailable';
  };

  return {
    canInstall: !isCapacitorNative && !isInstalled && (Boolean(deferredPrompt) || isIosSafari),
    hasNativePrompt: !isCapacitorNative && Boolean(deferredPrompt),
    isIosSafari,
    isInstalled,
    promptInstall,
  };
}

export type UpdateCheckStatus = 'idle' | 'checking' | 'up-to-date' | 'available' | 'error';

interface PwaUpdateContextValue {
  needRefresh: boolean;
  dismissRefresh: () => void;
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
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<UpdateCheckStatus>('idle');
  const [lastCheckedAt, setLastCheckedAt] = useState<Date | null>(null);

  const needRefreshRef = useRef(needRefresh);
  needRefreshRef.current = needRefresh;

  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;

    const isCapacitorNative =
      typeof window !== 'undefined' &&
      Boolean(window.Capacitor?.isNativePlatform?.());

    if (import.meta.env.DEV || isCapacitorNative) {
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
      if (needRefreshRef.current) {
        if (isMountedRef.current) {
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
    setNeedRefresh(false);
  }, []);

  return (
    <PwaUpdateContext.Provider
      value={{
        needRefresh,
        dismissRefresh,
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
    <EL16Toast
      open={needRefresh}
      onClose={dismissRefresh}
      autoHideDuration={0}
      icon={<Smartphone size={18} strokeWidth={2} />}
      message="New version of Tripmate is ready"
      action={
        <div className="flex items-center gap-1.5">
          <EL01Button
            variant="primary"
            size="sm"
            onClick={() => updateServiceWorker(true)}
          >
            Update
          </EL01Button>
          <EL01Button variant="ghost" size="sm" onClick={dismissRefresh}>
            Later
          </EL01Button>
        </div>
      }
    />
  );
};

interface IosInstallHelpDialogProps {
  open: boolean;
  onClose: () => void;
}

export const IosInstallHelpDialog: React.FC<IosInstallHelpDialogProps> = ({
  open,
  onClose,
}) => {
  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      title="Install Tripmate on iOS"
      subtitle="Install Tripmate to your Home Screen for full-screen offline access."
      footer={
        <EL01Button variant="primary" onClick={onClose}>
          Got it
        </EL01Button>
      }
    >
      <div className="flex flex-col gap-3 py-2">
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
      </div>
    </EL15GlassDialog>
  );
};
