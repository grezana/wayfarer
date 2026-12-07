import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import SystemUpdateIcon from '@mui/icons-material/SystemUpdate';
import IosShareIcon from '@mui/icons-material/IosShare';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import { useRegisterSW } from 'virtual:pwa-register/react';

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
          <SystemUpdateIcon fontSize="small" />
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
          <Button
            color="inherit"
            size="small"
            onClick={dismissRefresh}
          >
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
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: { borderRadius: '26px' } }}
    >
      <DialogTitle sx={{ fontWeight: 700 }}>Install Tripmate on iOS</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          <Typography variant="body2" color="text.secondary">
            Install Tripmate to your Home Screen for full-screen offline access:
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IosShareIcon color="primary" />
            <Typography variant="body2">
              1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <AddBoxOutlinedIcon color="primary" />
            <Typography variant="body2">
              2. Scroll down and tap <strong>Add to Home Screen</strong>.
            </Typography>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button variant="contained" onClick={onClose}>
          Got it
        </Button>
      </DialogActions>
    </Dialog>
  );
};
