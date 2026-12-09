import React, { useState } from 'react';
import {
  AlertTriangle,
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
import {
  EL01Button,
  EL05Card,
  EL14IconTile,
} from '../../components/glass';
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
    <div className="grid grid-cols-1 min-[1101px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0">
      {/* App Information Card (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-3.5">
          <EL14IconTile
            className="w-14 h-14 rounded-[18px]"
            style={{
              backgroundColor: 'var(--a)',
              color: 'var(--on-a)',
            }}
          >
            <Compass size={26} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="section text-[var(--t)] leading-tight">
              Tripmate
            </h2>
            <p className="text-[13px] font-medium text-[var(--t2)] mt-0.5 leading-snug">
              Personal trip planner, itinerary map &amp; multi-currency budget tracker.
            </p>
          </div>
        </div>

        <div className="divide-y divide-[var(--glass-b)] border-t border-[var(--glass-b)]">
          {infoRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 py-3"
            >
              <span className="text-[13px] font-medium text-[var(--t2)]">
                {row.label}
              </span>
              <span className="text-[13px] font-bold text-[var(--t)] text-right truncate tabular-nums">
                {row.value}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          <EL01Button
            variant="glass"
            fullWidth
            startIcon={<Sparkles size={16} strokeWidth={2} />}
            onClick={reopenOnboarding}
          >
            View Welcome Tour
          </EL01Button>

          {canInstall && (
            <EL01Button
              variant="glass"
              fullWidth
              startIcon={<Download size={16} strokeWidth={2} />}
              onClick={handleInstallApp}
            >
              Install Tripmate on Device
            </EL01Button>
          )}
        </div>
      </EL05Card>

      {/* Software Update Card (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <Smartphone size={18} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="section text-[var(--t)]">
            Software Update
          </h2>
        </div>

        <p className="text-[13px] text-[var(--t2)] leading-relaxed">
          Current installed version is{' '}
          <strong className="text-[var(--t)] tabular-nums">
            v{APP_VERSION}
          </strong>
          . Check for the latest updates and offline cache improvements.
        </p>

        {updateAvailable && (
          <div className="glass rounded-[var(--r-tile)] p-3.5 flex items-center gap-3">
            <EL14IconTile>
              <Download size={16} strokeWidth={2} />
            </EL14IconTile>
            <span className="text-[13px] font-bold text-[var(--t)] leading-snug">
              A newer version of Tripmate is ready to install.
            </span>
          </div>
        )}

        {!updateAvailable && updateStatus === 'up-to-date' && (
          <div
            className="flex items-center gap-2"
            style={{ color: 'var(--cat-transit)' }}
          >
            <CheckCircle2 size={17} strokeWidth={2} />
            <span className="text-[13px] font-bold tabular-nums">
              You&apos;re up to date (v{APP_VERSION})
            </span>
          </div>
        )}

        {updateStatus === 'error' && (
          <div
            role="alert"
            className="glass rounded-[var(--r-tile)] p-3.5 flex items-center gap-3"
          >
            <EL14IconTile
              style={{ background: 'var(--warn)', color: '#FFFFFF' }}
            >
              <AlertTriangle size={16} strokeWidth={2} />
            </EL14IconTile>
            <span className="text-[13px] font-medium text-[var(--t)] leading-snug">
              Unable to reach the server right now. Check your connection and try again.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          {updateAvailable ? (
            <EL01Button
              variant="primary"
              fullWidth
              startIcon={<Smartphone size={16} strokeWidth={2} />}
              onClick={() => updateServiceWorker(true)}
            >
              Update &amp; Reload Now
            </EL01Button>
          ) : (
            <EL01Button
              variant="primary"
              fullWidth
              loading={checkingUpdate}
              startIcon={<RefreshCw size={16} strokeWidth={2} />}
              onClick={checkForUpdate}
            >
              {checkingUpdate ? 'Checking for Updates...' : 'Check for Update'}
            </EL01Button>
          )}

          {lastCheckedAt && (
            <span className="text-[12px] font-medium text-[var(--t2)] text-center tabular-nums">
              Last checked:{' '}
              {lastCheckedAt.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>
      </EL05Card>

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
