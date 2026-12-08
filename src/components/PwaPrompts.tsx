import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Box, Button, Snackbar, Stack } from '@mui/material';
import { Share, PlusSquare, Smartphone } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { GlassButton, GlassDialog } from './glass';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });

  const isIosSafari =
    typeof window !== 'undefined' &&
    /iPad|iPhone|iPod/.test(window.navigator.userAgent) &&
    !(window as Window & { MSStream?: unknown }).MSStream;

  useEffect(() => {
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
  }, []);

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'ios-guide' | 'unavailable'> => {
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
    canInstall: !isInstalled && (Boolean(deferredPrompt) || isIosSafari),
    hasNativePrompt: Boolean(deferredPrompt),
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
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<UpdateCheckStatus>('idle');
  const [lastCheckedAt, setLastCheckedAt] = useState<Date | null>(null);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_, registration) {
      if (registration) {
        registrationRef.current = registration;
        window.setInterval(() => {
          void registration.update();
        }, 60 * 60 * 1000);
      }
    },
  });

  useEffect(() => {
    if (needRefresh) {
      setUpdateStatus('available');
    }
  }, [needRefresh]);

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
          setLastCheckedAt(new Date());
          setUpdateStatus('available');
          return 'available';
        }
      } else {
        const res = await fetch('/', { cache: 'no-store', method: 'HEAD' });
        if (!res.ok) {
          throw new Error('Could not reach update server');
        }
      }

      setLastCheckedAt(new Date());
      if (needRefresh) {
        setUpdateStatus('available');
        return 'available';
      }
      setUpdateStatus('up-to-date');
      return 'up-to-date';
    } catch {
      setLastCheckedAt(new Date());
      setUpdateStatus('error');
      return 'error';
    } finally {
      setCheckingUpdate(false);
    }
  }, [needRefresh]);

  const dismissRefresh = useCallback(() => {
    setNeedRefresh(false);
  }, [setNeedRefresh]);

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
    <Snackbar
      open={needRefresh}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      message={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Smartphone size={16} strokeWidth={2} />
          <span>New version of Tripmate is ready</span>
        </Box>
      }
      action={
        <Stack direction="row" spacing={0.5}>
          <Button
            color="primary"
            size="small"
            variant="contained"
            onClick={() => updateServiceWorker(true)}
          >
            Update
          </Button>
          <Button color="inherit" size="small" onClick={dismissRefresh}>
            Later
          </Button>
        </Stack>
      }
      sx={{
        mt: 'env(safe-area-inset-top)',
      }}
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
    <GlassDialog
      open={open}
      onClose={onClose}
      title="Install Tripmate on iOS"
      subtitle="Install Tripmate to your Home Screen for full-screen offline access."
      footer={
        <GlassButton variant="primary" onClick={onClose}>
          Got it
        </GlassButton>
      }
    >
      <div className="flex flex-col gap-4 py-2">
        <div className="tm-glass-surface rounded-[20px] p-4 flex items-center gap-3.5">
          <span
            className="inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
            }}
          >
            <Share size={18} strokeWidth={2} />
          </span>
          <p className="text-[14px] text-[var(--tm-text)] leading-snug">
            1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
          </p>
        </div>

        <div className="tm-glass-surface rounded-[20px] p-4 flex items-center gap-3.5">
          <span
            className="inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
            }}
          >
            <PlusSquare size={18} strokeWidth={2} />
          </span>
          <p className="text-[14px] text-[var(--tm-text)] leading-snug">
            2. Scroll down and tap <strong>Add to Home Screen</strong>.
          </p>
        </div>
      </div>
    </GlassDialog>
  );
};
