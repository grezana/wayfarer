import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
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

  const updateAvailable = needRefresh || updateStatus === 'available';

  return (
    <div className="flex flex-col gap-8 min-w-0 max-w-[680px]">
      {/* Software Update Card on Top (EL-05) */}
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

      {/* App Brand Colophon Directly on Background (No Card UI) */}
      <div className="flex flex-col items-center text-center px-4 pt-1 pb-6 gap-3.5">
        <img
          src="/pwa-192x192.svg"
          alt="Tripmate app icon"
          className="w-16 h-16 rounded-[18px] shadow-[0_8px_24px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] select-none"
        />

        <div className="flex flex-col items-center gap-1">
          <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--t)] leading-tight">
            Tripmate
          </h2>
          <span className="text-[13px] font-semibold text-[var(--t2)] tabular-nums">
            Version {APP_VERSION}
          </span>
        </div>

        <p className="max-w-[360px] text-[13.5px] font-medium text-[var(--t2)] leading-relaxed">
          Personal trip planner, itinerary map &amp; multi-currency budget tracker.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[12px] font-medium text-[var(--t2)]">
          <span>{isInstalled ? 'Installed App' : 'Web Browser'}</span>
          <span aria-hidden="true">·</span>
          <span>{user ? `Cloud Sync (${user.email ?? 'Google'})` : 'Local Device'}</span>
          <span aria-hidden="true">·</span>
          <span>Google Maps Platform</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <EL01Button
            variant="ghost"
            size="sm"
            startIcon={<Sparkles size={15} strokeWidth={2} />}
            onClick={reopenOnboarding}
            className="!text-[var(--a)] !px-3.5"
          >
            View Welcome Tour
          </EL01Button>

          {canInstall && (
            <EL01Button
              variant="ghost"
              size="sm"
              startIcon={<Download size={15} strokeWidth={2} />}
              onClick={handleInstallApp}
              className="!text-[var(--a)] !px-3.5"
            >
              Install on Device
            </EL01Button>
          )}
        </div>
      </div>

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
