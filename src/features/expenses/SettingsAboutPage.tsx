import React, { useState } from 'react';
import { Alert, CircularProgress } from '@mui/material';
import {
  CheckCircle2,
  Compass,
  Download,
  RefreshCw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  IosInstallHelpDialog,
  usePwaInstall,
  usePwaUpdate,
} from '../../components/PwaPrompts';
import { GlassButton, GlassCard } from '../../components/glass';
import { useAuth } from '../../firebase/AuthContext';
import { useOnboardingAndReminders } from '../onboarding/OnboardingAndRemindersProvider';
import { SettingsSplitLayout } from './SettingsMasterColumn';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

export const SettingsAboutContent: React.FC = () => {
  const { user } = useAuth();
  const { reopenOnboarding } = useOnboardingAndReminders();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const {
    needRefresh,
    checkingUpdate,
    updateStatus,
    lastCheckedAt,
    checkForUpdate,
    updateServiceWorker,
  } = usePwaUpdate();

  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  const handleInstallApp = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide') {
      setIosGuideOpen(true);
    }
  };

  const infoRows = [
    { label: 'Version', value: `v${APP_VERSION}` },
    {
      label: 'App Mode',
      value: isInstalled ? 'Installed App (PWA)' : 'Web Browser',
    },
    {
      label: 'Data Sync',
      value: user ? `Cloud Sync (${user.email ?? 'Google'})` : 'Local Device (IndexedDB)',
    },
    {
      label: 'Maps Provider',
      value: 'Google Maps Platform',
    },
  ];

  const updateAvailable = needRefresh || updateStatus === 'available';

  return (
    <div className="grid grid-cols-1 min-[1101px]:grid-cols-2 gap-4 items-start min-w-0">
      {/* App Information Card */}
      <GlassCard padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-3.5">
          <span
            className="w-14 h-14 rounded-[18px] flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: 'var(--tm-accent)',
              borderColor: 'var(--tm-accent-tint-border)',
              color: 'var(--tm-on-accent)',
            }}
          >
            <Compass size={26} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h2
              className="text-[20px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)] leading-tight"
              style={{ fontFamily: 'var(--tm-font-heading)' }}
            >
              Tripmate
            </h2>
            <p className="text-[13px] font-medium text-[var(--tm-text-secondary)] mt-0.5 leading-snug">
              Personal trip planner, itinerary map &amp; multi-currency budget tracker.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[var(--tm-glass-border)]/70 border-t border-[var(--tm-glass-border)]/70">
          {infoRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 py-3"
            >
              <span className="text-[13px] font-medium text-[var(--tm-text-secondary)]">
                {row.label}
              </span>
              <span className="text-[13px] font-bold text-[var(--tm-text)] text-right truncate tabular-nums">
                {row.value}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          <GlassButton
            variant="glass"
            fullWidth
            startIcon={<Sparkles size={16} strokeWidth={2} />}
            onClick={reopenOnboarding}
          >
            View Welcome Tour
          </GlassButton>

          {canInstall && (
            <GlassButton
              variant="glass"
              fullWidth
              startIcon={<Download size={16} strokeWidth={2} />}
              onClick={handleInstallApp}
            >
              Install Tripmate on Device
            </GlassButton>
          )}
        </div>
      </GlassCard>

      {/* Software Update Card */}
      <GlassCard padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
            }}
          >
            <Smartphone size={18} strokeWidth={2} />
          </span>
          <h2
            className="text-[17px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            Software Update
          </h2>
        </div>

        <p className="text-[13px] text-[var(--tm-text-secondary)] leading-relaxed">
          Current installed version is{' '}
          <strong className="text-[var(--tm-text)] tabular-nums">
            v{APP_VERSION}
          </strong>
          . Check for the latest updates and offline cache improvements.
        </p>

        {updateAvailable && (
          <Alert severity="info" sx={{ borderRadius: '18px' }}>
            A newer version of Tripmate is ready to install.
          </Alert>
        )}

        {!updateAvailable && updateStatus === 'up-to-date' && (
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={17} strokeWidth={2.2} />
            <span className="text-[13px] font-bold tabular-nums">
              You&apos;re up to date (v{APP_VERSION})
            </span>
          </div>
        )}

        {updateStatus === 'error' && (
          <Alert severity="warning" sx={{ borderRadius: '18px' }}>
            Unable to reach the server right now. Check your connection and try again.
          </Alert>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          {updateAvailable ? (
            <GlassButton
              variant="primary"
              fullWidth
              startIcon={<Smartphone size={16} strokeWidth={2} />}
              onClick={() => updateServiceWorker(true)}
            >
              Update &amp; Reload Now
            </GlassButton>
          ) : (
            <GlassButton
              variant="primary"
              fullWidth
              disabled={checkingUpdate}
              startIcon={
                checkingUpdate ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <RefreshCw size={16} strokeWidth={2} />
                )
              }
              onClick={checkForUpdate}
            >
              {checkingUpdate ? 'Checking for Updates...' : 'Check for Update'}
            </GlassButton>
          )}

          {lastCheckedAt && (
            <span className="text-[12px] font-medium text-[var(--tm-text-secondary)] text-center tabular-nums">
              Last checked:{' '}
              {lastCheckedAt.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>
      </GlassCard>

      <IosInstallHelpDialog
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
      />
    </div>
  );
};

export const SettingsAboutPage: React.FC = () => (
  <SettingsSplitLayout activeSection="about">
    <SettingsAboutContent />
  </SettingsSplitLayout>
);
