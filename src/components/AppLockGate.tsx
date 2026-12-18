import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Fingerprint, KeyRound, Lock, ShieldCheck, Unlock } from 'lucide-react';
import {
  readAppLockConfigSync,
  setPrivacyPeekState,
  subscribeAppLockTrigger,
  useAppLockConfig,
} from '../db/settingsStorage';
import {
  hashWalletPin,
  verifyBiometricPasskey,
} from '../features/itinerary/walletSecurity';
import {
  EL01Button,
  EL03Input,
  EL14IconTile,
} from './glass';

export const AppLockGate: React.FC = () => {
  const config = useAppLockConfig();
  const [locked, setLocked] = useState<boolean>(() => {
    const syncCfg = readAppLockConfigSync();
    return Boolean(syncCfg.enabled && syncCfg.pinHash);
  });
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [bioChecking, setBioChecking] = useState(false);

  const bioCheckingRef = useRef(false);
  const autoPromptedCycleRef = useRef(false);
  const wasEnabledRef = useRef(Boolean(config.enabled && config.pinHash));

  // Keep lock state synced if App Lock is turned off in Settings
  useEffect(() => {
    const isActive = Boolean(config.enabled && config.pinHash);
    if (!isActive) {
      setLocked(false);
      setPinAttempt('');
      setPinError(null);
      autoPromptedCycleRef.current = false;
    } else if (!wasEnabledRef.current && isActive) {
      // Newly enabled in Settings: stay unlocked for the current session until locked or backgrounded
      autoPromptedCycleRef.current = false;
    }
    wasEnabledRef.current = isActive;
  }, [config.enabled, config.pinHash]);

  // Listen for explicit "Lock App Now" triggers
  useEffect(() => {
    return subscribeAppLockTrigger(() => {
      const latest = readAppLockConfigSync();
      if (!latest.enabled || !latest.pinHash) return;
      setPrivacyPeekState(false);
      setPinAttempt('');
      setPinError(null);
      autoPromptedCycleRef.current = false;
      setLocked(true);
    });
  }, []);

  // Re-lock when leaving the app/tab if lockOnBackground is enabled
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'hidden') return;
      if (bioCheckingRef.current) return;
      const latest = readAppLockConfigSync();
      if (latest.enabled && latest.pinHash && latest.lockOnBackground) {
        setPrivacyPeekState(false);
        setPinAttempt('');
        setPinError(null);
        autoPromptedCycleRef.current = false;
        setLocked(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Lock body scroll when locked
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [locked]);

  const handleBiometricUnlock = useCallback(async () => {
    if (!config.credentialId || bioCheckingRef.current) return;
    bioCheckingRef.current = true;
    setBioChecking(true);
    setPinError(null);
    try {
      const ok = await verifyBiometricPasskey(config.credentialId);
      if (ok) {
        setLocked(false);
        setPinAttempt('');
        setPinError(null);
      } else {
        setPinError('Biometric check was cancelled or unavailable. Enter your PIN.');
      }
    } finally {
      bioCheckingRef.current = false;
      setBioChecking(false);
    }
  }, [config.credentialId]);

  // Trigger biometric prompt once per lock cycle if configured
  useEffect(() => {
    if (
      locked &&
      config.enabled &&
      config.useBiometric &&
      config.credentialId &&
      !autoPromptedCycleRef.current
    ) {
      autoPromptedCycleRef.current = true;
      void handleBiometricUnlock();
    }
  }, [locked, config.enabled, config.useBiometric, config.credentialId, handleBiometricUnlock]);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.pinHash) return;
    const cleaned = pinAttempt.trim();
    if (cleaned.length < 4) {
      setPinError('Enter your 4–8 digit PIN.');
      return;
    }
    const candidate = await hashWalletPin(cleaned);
    if (candidate === config.pinHash) {
      setLocked(false);
      setPinAttempt('');
      setPinError(null);
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  };

  if (!locked || !config.enabled || !config.pinHash || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tripmate App Lock"
      className="fixed inset-0 overflow-y-auto flex items-center justify-center"
      style={{
        zIndex: 1550,
        backgroundColor: 'var(--bg)',
        paddingTop: 'max(12px, env(safe-area-inset-top))',
        paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
        paddingLeft: 'max(12px, env(safe-area-inset-left))',
        paddingRight: 'max(12px, env(safe-area-inset-right))',
      }}
    >
      <div
        aria-hidden="true"
        className="scrim !z-0"
        style={{
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
        }}
      />

      <div className="relative z-10 dialog glass g-dialog soft-shadow w-full max-w-[400px] max-h-full overflow-y-auto my-auto flex flex-col gap-5 text-center">
        <div className="flex flex-col items-center gap-3">
          <EL14IconTile
            className="!w-14 !h-14 !rounded-[20px]"
            bgColor="color-mix(in srgb, var(--accent) 18%, transparent)"
            fgColor="var(--accent)"
          >
            <Lock size={24} strokeWidth={2} />
          </EL14IconTile>

          <div className="flex flex-col gap-1">
            <div className="inline-flex items-center justify-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[var(--accent)]">
              <ShieldCheck size={13} strokeWidth={2.2} />
              <span>Tripmate Protected</span>
            </div>
            <h1 className="title text-[var(--ct)]">Unlock Tripmate</h1>
            <p className="caption leading-relaxed max-w-[290px] mx-auto">
              Verify with {config.useBiometric && config.credentialId ? 'biometrics or ' : ''}
              your PIN to access trips, itineraries, and budgets.
            </p>
          </div>
        </div>

        {config.useBiometric && config.credentialId && (
          <EL01Button
            variant="primary"
            fullWidth
            loading={bioChecking}
            startIcon={<Fingerprint size={18} strokeWidth={2} />}
            onClick={() => void handleBiometricUnlock()}
          >
            Unlock with Biometrics
          </EL01Button>
        )}

        <form onSubmit={handlePinSubmit} className="flex flex-col gap-3 text-left">
          <EL03Input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={8}
            label="App PIN"
            placeholder="••••"
            value={pinAttempt}
            onChange={(e) => {
              setPinAttempt(e.target.value.replace(/\D/g, '').slice(0, 8));
              setPinError(null);
            }}
            leadingIcon={<KeyRound size={16} strokeWidth={2} />}
            error={Boolean(pinError)}
            helperText={pinError ?? undefined}
          />

          <EL01Button
            type="submit"
            variant={config.useBiometric && config.credentialId ? 'glass' : 'primary'}
            fullWidth
            startIcon={<Unlock size={16} strokeWidth={2} />}
            disabled={pinAttempt.length < 4}
          >
            Unlock App
          </EL01Button>
        </form>
      </div>
    </div>,
    document.body
  );
};
