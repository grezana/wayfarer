import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Shield,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  triggerAppLockNow,
  useAppLockConfig,
  usePrivacyMode,
  writeAppLockConfig,
} from '../../db/settingsStorage';
import {
  enrollBiometricPasskey,
  hashWalletPin,
  isPlatformBiometricAvailable,
} from '../itinerary/walletSecurity';
import {
  EL01Button,
  EL02Chip,
  EL03Input,
  EL05Card,
  EL10Switch,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
} from '../../components/glass';
import { SettingsSplitLayout } from './SettingsMasterColumn';

type PinModalMode = 'setup' | 'change' | 'disable' | null;

export const SettingsSecurityContent: React.FC = () => {
  const { privacyMode, isPeeking, togglePeek, setPrivacyMode, maskMoney } =
    usePrivacyMode();
  const lockConfig = useAppLockConfig();

  const [bioSupported, setBioSupported] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<PinModalMode>(null);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [enableBioOnSetup, setEnableBioOnSetup] = useState(true);
  const [modalError, setModalError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [bioBusy, setBioBusy] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void isPlatformBiometricAvailable().then((avail) => {
      if (active) {
        setBioSupported(avail);
        setEnableBioOnSetup(avail);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const resetModal = () => {
    setPinModalMode(null);
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setModalError(null);
  };

  const handlePrivacyToggle = async (checked: boolean) => {
    await setPrivacyMode(checked);
    setToastMessage(
      checked
        ? 'Privacy mode enabled · Monetary figures masked'
        : 'Privacy mode turned off'
    );
  };

  const handleAppLockToggle = async (checked: boolean) => {
    if (checked) {
      if (lockConfig.pinHash) {
        await writeAppLockConfig({
          ...lockConfig,
          enabled: true,
        });
        setToastMessage('App Lock enabled');
      } else {
        setCurrentPin('');
        setNewPin('');
        setConfirmPin('');
        setModalError(null);
        setEnableBioOnSetup(bioSupported);
        setPinModalMode('setup');
      }
      return;
    }

    // Require PIN verification to turn off or remove App Lock
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setModalError(null);
    setPinModalMode('disable');
  };

  const handleToggleBiometric = async (checked: boolean) => {
    if (!lockConfig.enabled || !lockConfig.pinHash || bioBusy) return;
    if (!checked) {
      await writeAppLockConfig({
        ...lockConfig,
        useBiometric: false,
      });
      setToastMessage('Biometric unlock turned off');
      return;
    }

    setBioBusy(true);
    try {
      const credentialId =
        lockConfig.credentialId || (await enrollBiometricPasskey('Tripmate App Lock'));
      if (!credentialId) {
        setToastMessage('Biometric passkey could not be enrolled on this browser.');
        return;
      }
      await writeAppLockConfig({
        ...lockConfig,
        useBiometric: true,
        credentialId,
      });
      setToastMessage('Biometric unlock enabled');
    } finally {
      setBioBusy(false);
    }
  };

  const handleToggleLockOnBackground = async (checked: boolean) => {
    await writeAppLockConfig({
      ...lockConfig,
      lockOnBackground: checked,
    });
    setToastMessage(
      checked
        ? 'Tripmate will re-lock when leaving the app'
        : 'Background auto-lock disabled'
    );
  };

  const handleSubmitPinModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinModalMode || saving) return;

    if (pinModalMode === 'disable') {
      if (lockConfig.pinHash) {
        const currentHash = await hashWalletPin(currentPin.trim());
        if (currentHash !== lockConfig.pinHash) {
          setModalError('Current PIN is incorrect.');
          return;
        }
      }
      setSaving(true);
      try {
        await writeAppLockConfig({
          enabled: false,
          useBiometric: false,
          lockOnBackground: lockConfig.lockOnBackground,
          updatedAt: Date.now(),
        });
        resetModal();
        setToastMessage('App Lock removed');
      } finally {
        setSaving(false);
      }
      return;
    }

    if (pinModalMode === 'change' && lockConfig.pinHash) {
      const currentHash = await hashWalletPin(currentPin.trim());
      if (currentHash !== lockConfig.pinHash) {
        setModalError('Current PIN is incorrect.');
        return;
      }
    }

    const cleanedNew = newPin.trim();
    if (!/^\d{4,8}$/.test(cleanedNew)) {
      setModalError('Enter a numeric PIN between 4 and 8 digits.');
      return;
    }
    if (cleanedNew !== confirmPin.trim()) {
      setModalError('PIN entries do not match.');
      return;
    }

    setSaving(true);
    setModalError(null);
    try {
      const pinHash = await hashWalletPin(cleanedNew);
      let credentialId = lockConfig.credentialId;
      let useBiometric = lockConfig.useBiometric;

      if (pinModalMode === 'setup') {
        if (enableBioOnSetup && bioSupported) {
          const enrolled = await enrollBiometricPasskey('Tripmate App Lock');
          if (enrolled) {
            credentialId = enrolled;
            useBiometric = true;
          } else {
            useBiometric = false;
          }
        } else {
          useBiometric = false;
        }
      }

      await writeAppLockConfig({
        enabled: true,
        useBiometric,
        pinHash,
        credentialId,
        lockOnBackground: lockConfig.lockOnBackground,
        updatedAt: Date.now(),
      });

      resetModal();
      setToastMessage(
        pinModalMode === 'change'
          ? 'App PIN updated'
          : useBiometric
            ? 'App Lock & biometrics enabled'
            : 'App Lock PIN enabled'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0">
      {/* Card 1: Privacy Mode */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <EL14IconTile
              style={{
                backgroundColor: 'color-mix(in srgb, var(--thm-6, #6A1B9A) 18%, transparent)',
                color: 'var(--thm-6, #6A1B9A)',
              }}
            >
              {privacyMode ? (
                <EyeOff size={18} strokeWidth={2} />
              ) : (
                <Eye size={18} strokeWidth={2} />
              )}
            </EL14IconTile>
            <div className="min-w-0">
              <h2 className="label text-[var(--ct)] leading-tight">Privacy Mode</h2>
              <p className="caption mt-0.5 truncate">
                {privacyMode
                  ? isPeeking
                    ? 'On · Temporarily revealing amounts'
                    : 'On · Amounts masked across Tripmate'
                  : 'Off · Budgets & totals visible'}
              </p>
            </div>
          </div>

          <EL02Chip
            tone={privacyMode ? 'accent' : 'neutral'}
            className={privacyMode ? '!bg-[var(--tint)]' : '!bg-[var(--field)]'}
            label={privacyMode ? 'Masked' : 'Visible'}
          />
        </div>

        <p className="text-[13px] text-[var(--ct2)] leading-relaxed">
          Mask trip budgets, spent totals, chart numbers, and split-settle balances with{' '}
          <strong className="text-[var(--ct)]">••••</strong> when browsing in public. You
          can peek anytime from Budget with one tap.
        </p>

        <EL10Switch
          checked={privacyMode}
          onChange={(checked) => void handlePrivacyToggle(checked)}
          label="Mask financial figures"
          description="Applies to Trip cards, Summary tiles, Budget charts, and Settlements"
        />

        {/* Live Masking Preview */}
        <div className="rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="caption font-bold uppercase tracking-wide block">
              Live Preview
            </span>
            <span className="text-[18px] font-extrabold text-[var(--ct)] tabular-nums">
              {maskMoney('$2,480.00')}
            </span>
          </div>

          {privacyMode && (
            <EL01Button
              variant="glass"
              size="sm"
              startIcon={
                isPeeking ? (
                  <EyeOff size={14} strokeWidth={2} />
                ) : (
                  <Eye size={14} strokeWidth={2} />
                )
              }
              onClick={togglePeek}
            >
              {isPeeking ? 'Hide' : 'Peek'}
            </EL01Button>
          )}
        </div>
      </EL05Card>

      {/* Card 2: App Lock (Biometrics & PIN) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <EL14IconTile
              style={{
                backgroundColor: 'color-mix(in srgb, var(--thm-3, #1565C0) 18%, transparent)',
                color: 'var(--thm-3, #1565C0)',
              }}
            >
              <Shield size={18} strokeWidth={2} />
            </EL14IconTile>
            <div className="min-w-0">
              <h2 className="label text-[var(--ct)] leading-tight">App Lock</h2>
              <p className="caption mt-0.5 truncate">
                {lockConfig.enabled
                  ? lockConfig.useBiometric
                    ? 'Protected · Biometrics & PIN'
                    : 'Protected · PIN required'
                  : 'Off · App opens without lock screen'}
              </p>
            </div>
          </div>

          <EL02Chip
            tone={lockConfig.enabled ? 'success' : 'neutral'}
            className={!lockConfig.enabled ? '!bg-[var(--field)]' : undefined}
            icon={
              lockConfig.enabled ? (
                <ShieldCheck size={13} strokeWidth={2.2} />
              ) : undefined
            }
            label={lockConfig.enabled ? 'Protected' : 'Off'}
          />
        </div>

        <p className="text-[13px] text-[var(--ct2)] leading-relaxed">
          Protect all trips, itineraries, receipts, and budgets on this device behind a 4–8
          digit PIN and optional device biometric passkey.
        </p>

        <EL10Switch
          checked={lockConfig.enabled}
          onChange={(checked) => void handleAppLockToggle(checked)}
          label="Enable App Lock"
          description={
            lockConfig.enabled
              ? 'Requires authentication on launch'
              : 'Set a 4–8 digit PIN to lock Tripmate'
          }
        />

        {lockConfig.enabled && (
          <>
            <div className="divider" />

            <div className="flex flex-col gap-3">
              <EL10Switch
                checked={lockConfig.useBiometric}
                disabled={!bioSupported || bioBusy}
                onChange={(checked) => void handleToggleBiometric(checked)}
                label="Biometric unlock"
                description={
                  bioSupported
                    ? 'Use Touch ID, Face ID, or platform biometrics'
                    : 'Platform biometrics unavailable in this browser context'
                }
              />

              <EL10Switch
                checked={lockConfig.lockOnBackground}
                onChange={(checked) => void handleToggleLockOnBackground(checked)}
                label="Lock when leaving app"
                description="Automatically lock Tripmate when switching tabs or minimizing"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <EL01Button
                variant="primary"
                startIcon={<Lock size={15} strokeWidth={2} />}
                onClick={() => triggerAppLockNow()}
              >
                Lock App Now
              </EL01Button>

              <EL01Button
                variant="glass"
                startIcon={<KeyRound size={15} strokeWidth={2} />}
                onClick={() => {
                  setCurrentPin('');
                  setNewPin('');
                  setConfirmPin('');
                  setModalError(null);
                  setPinModalMode('change');
                }}
              >
                Change PIN
              </EL01Button>

              <EL01Button
                variant="danger"
                startIcon={<Trash2 size={15} strokeWidth={2} />}
                onClick={() => {
                  setCurrentPin('');
                  setModalError(null);
                  setPinModalMode('disable');
                }}
              >
                Remove
              </EL01Button>
            </div>
          </>
        )}
      </EL05Card>

      {/* PIN Setup / Change / Disable Modal */}
      <EL15GlassDialog
        open={pinModalMode !== null}
        onClose={resetModal}
        phoneCentered
        maxWidth={420}
        headerIcon={
          <EL14IconTile>
            <KeyRound size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title={
          pinModalMode === 'setup'
            ? 'Set App Lock PIN'
            : pinModalMode === 'change'
              ? 'Change App PIN'
              : 'Remove App Lock'
        }
        subtitle={
          pinModalMode === 'disable'
            ? 'Enter your current PIN to turn off App Lock'
            : 'Choose a 4–8 digit PIN stored locally on this device'
        }
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <EL01Button variant="glass" onClick={resetModal} disabled={saving}>
              Cancel
            </EL01Button>
            <EL01Button
              type="submit"
              form="app-lock-pin-form"
              variant={pinModalMode === 'disable' ? 'danger' : 'primary'}
              loading={saving}
            >
              {pinModalMode === 'disable'
                ? 'Remove Lock'
                : pinModalMode === 'change'
                  ? 'Save PIN'
                  : 'Enable App Lock'}
            </EL01Button>
          </div>
        }
      >
        <form
          id="app-lock-pin-form"
          onSubmit={handleSubmitPinModal}
          className="flex flex-col gap-3.5 py-1"
        >
          {(pinModalMode === 'change' || pinModalMode === 'disable') && (
            <EL03Input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              maxLength={8}
              label="Current PIN"
              placeholder="••••"
              value={currentPin}
              onChange={(e) => {
                setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 8));
                setModalError(null);
              }}
              leadingIcon={<Lock size={16} strokeWidth={2} />}
            />
          )}

          {pinModalMode !== 'disable' && (
            <>
              <EL03Input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                maxLength={8}
                label={pinModalMode === 'change' ? 'New PIN (4–8 digits)' : 'PIN (4–8 digits)'}
                placeholder="••••"
                value={newPin}
                onChange={(e) => {
                  setNewPin(e.target.value.replace(/\D/g, '').slice(0, 8));
                  setModalError(null);
                }}
                leadingIcon={<KeyRound size={16} strokeWidth={2} />}
              />

              <EL03Input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                maxLength={8}
                label="Confirm PIN"
                placeholder="••••"
                value={confirmPin}
                onChange={(e) => {
                  setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 8));
                  setModalError(null);
                }}
                leadingIcon={<KeyRound size={16} strokeWidth={2} />}
              />
            </>
          )}

          {pinModalMode === 'setup' && bioSupported && (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5">
              <EL10Switch
                checked={enableBioOnSetup}
                onChange={setEnableBioOnSetup}
                label="Also unlock with biometrics"
                description="Prompt for Touch ID / Face ID when opening Tripmate"
              />
            </div>
          )}

          {modalError && (
            <p
              role="alert"
              className="text-[13px] font-semibold px-1"
              style={{ color: 'var(--danger)' }}
            >
              {modalError}
            </p>
          )}
        </form>
      </EL15GlassDialog>

      <EL16Toast
        open={Boolean(toastMessage)}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        autoHideDuration={2800}
      />
    </div>
  );
};

export const SettingsSecurityPage: React.FC = () => (
  <SettingsSplitLayout activeSection="security">
    <SettingsSecurityContent />
  </SettingsSplitLayout>
);
