import React, { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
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
import {
  formatClockDatePreference,
  useDisplayPreferences,
} from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import { isCapacitorNative } from '../../native/native';
import { useOnboardingAndReminders } from '../onboarding/OnboardingAndRemindersProvider';
import { SettingsSplitLayout } from './SettingsMasterColumn';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.0';

export const SettingsAboutContent: React.FC = () => {
  const { user } = useAuth();
  useDisplayPreferences();
  const { reopenOnboarding } = useOnboardingAndReminders();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const {
    needRefresh,
    updateAvailable: hasUpdateAvailable,
    checkingUpdate,
    updateStatus,
    lastCheckedAt,
    checkForUpdate,
    updateServiceWorker,
  } = usePwaUpdate();

  const isNative = isCapacitorNative();
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [nativeVersion, setNativeVersion] = useState<{ version: string; build: string } | null>(
    null
  );

  useEffect(() => {
    if (!isNative) return;
    let cancelled = false;
    void CapApp.getInfo()
      .then((info) => {
        if (!cancelled) {
          setNativeVersion({ version: info.version, build: info.build });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isNative]);

  const displayedVersion = nativeVersion
    ? `${nativeVersion.version} (${nativeVersion.build})`
    : APP_VERSION;

  const handleInstallApp = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide') {
      setIosGuideOpen(true);
    }
  };

  const updateAvailable =
    !isNative && (hasUpdateAvailable || needRefresh || updateStatus === 'available');

  return (
    <div className="flex flex-col gap-8 min-w-0 max-w-[680px]">
      {/* Software Update Card on Top (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <Smartphone size={18} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="label text-[var(--ct)]">Software Update</h2>
        </div>

        <p className="text-[13px] text-[var(--ct2)] leading-relaxed">
          Current installed version is{' '}
          <strong className="text-[var(--ct)] tabular-nums">
            v{displayedVersion}
          </strong>
          {isNative
            ? '. Updates for this app are delivered as a new APK or app store release.'
            : '. Check for the latest updates and offline cache improvements.'}
        </p>

        {updateAvailable && (
          <div className="rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex items-center gap-3">
            <EL14IconTile>
              <Download size={16} strokeWidth={2} />
            </EL14IconTile>
            <span className="text-[13px] font-bold text-[var(--ct)] leading-snug">
              A newer version of Tripmate is ready to install.
            </span>
          </div>
        )}

        {!isNative && !updateAvailable && updateStatus === 'up-to-date' && (
          <div className="flex items-center gap-2 text-[var(--accent)]">
            <CheckCircle2 size={17} strokeWidth={2} />
            <span className="text-[13px] font-bold tabular-nums">
              You&apos;re up to date (v{displayedVersion})
            </span>
          </div>
        )}

        {!isNative && updateStatus === 'error' && (
          <div
            role="alert"
            className="rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex items-center gap-3"
          >
            <EL14IconTile style={{ background: '#F2A33A', color: '#12151F' }}>
              <AlertTriangle size={16} strokeWidth={2} />
            </EL14IconTile>
            <span className="text-[13px] font-medium text-[var(--ct)] leading-snug">
              Unable to reach the server right now. Check your connection and try again.
            </span>
          </div>
        )}

        {!isNative && (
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
              <span className="caption font-medium text-center tabular-nums">
                Last checked: {formatClockDatePreference(lastCheckedAt)}
              </span>
            )}
          </div>
        )}
      </EL05Card>

      {/* App Brand Colophon Directly on Background (No Card UI) */}
      <div className="flex flex-col items-center text-center px-4 pt-1 pb-6 gap-3.5">
        <img
          src="/pwa-192x192.svg"
          alt="Tripmate app icon"
          className="w-16 h-16 rounded-[var(--r-card)] soft-shadow select-none"
        />

        <div className="flex flex-col items-center gap-1">
          <h2 className="label text-[var(--ct)] leading-tight">Tripmate</h2>
          <span className="caption font-semibold tabular-nums">
            Version {displayedVersion}
          </span>
        </div>

        <p className="max-w-[360px] text-[13.5px] font-medium text-[var(--ct2)] leading-relaxed">
          Personal trip planner, itinerary map &amp; multi-currency budget tracker.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 caption font-medium">
          <span>{isInstalled ? 'Installed App' : 'Web Browser'}</span>
          <span aria-hidden="true">·</span>
          <span>{user ? `Cloud Sync (${user.email ?? 'Google'})` : 'Local Device'}</span>
          <span aria-hidden="true">·</span>
          <span>Google Maps Platform</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <EL01Button
            variant="glass"
            size="sm"
            startIcon={<Sparkles size={15} strokeWidth={2} className="text-[var(--accent)]" />}
            onClick={reopenOnboarding}
          >
            View Welcome Tour
          </EL01Button>

          {canInstall && (
            <EL01Button
              variant="glass"
              size="sm"
              startIcon={<Download size={15} strokeWidth={2} className="text-[var(--accent)]" />}
              onClick={handleInstallApp}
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
