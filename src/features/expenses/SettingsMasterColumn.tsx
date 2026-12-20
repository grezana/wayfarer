import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { navigateWithTransition } from '../../native/native';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Cloud,
  History,
  Info,
  LogOut,
  Palette,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useTrips } from '../../db';
import {
  useAppLockConfig,
  useAutoBackupPreferences,
  useDisplayPreferences,
  usePrivacyMode,
  useReminderPreferences,
} from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import { ACCENT_PALETTES } from '../../theme/tokens';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import {
  EL01Button,
  EL05Card,
  EL08IconButton,
  EL13List,
  EL14IconTile,
  EL16Toast,
} from '../../components/glass';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.0';

export type SettingsSectionId =
  | 'general'
  | 'appearance'
  | 'security'
  | 'reminders'
  | 'backup'
  | 'about';

interface SettingsMasterColumnProps {
  activeSection?: SettingsSectionId;
  highlightActiveOnDesktop?: boolean;
}

export const SettingsMasterColumn: React.FC<SettingsMasterColumnProps> = ({
  activeSection = 'general',
  highlightActiveOnDesktop = true,
}) => {
  const navigate = useNavigate();
  const {
    themeMode,
    darkThemeStyle,
    accentPaletteId,
    materialYouEnabled,
    glassIntensity,
    glassOpacity,
  } = useThemePreference();
  const { defaultCurrency } = useCurrencyPreference();
  const { trips } = useTrips();
  const { prefs: reminderPrefs } = useReminderPreferences();
  const { prefs: displayPrefs } = useDisplayPreferences();
  const { prefs: autoBackupPrefs } = useAutoBackupPreferences();
  const { privacyMode } = usePrivacyMode();
  const appLockConfig = useAppLockConfig();
  const {
    user,
    signingIn,
    signInWithGoogle,
    signOutUser,
  } = useAuth();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeDarkLabel = darkThemeStyle === 'amoled' ? 'AMOLED' : 'Dark Slate';
  const activePalette =
    ACCENT_PALETTES.find((p) => p.id === accentPaletteId) ?? ACCENT_PALETTES[0];
  const modeLabel =
    themeMode === 'system' ? 'Auto' : themeMode === 'light' ? 'Light' : 'Dark';
  const themeLabel = materialYouEnabled ? 'Material You' : activePalette.name;

  const enabledReminderCount = [
    reminderPrefs.checkin,
    reminderPrefs.packing,
    reminderPrefs.budget,
    reminderPrefs.backup,
  ].filter(Boolean).length;
  const remindersSubtitle = !reminderPrefs.masterEnabled
    ? 'Paused'
    : `${enabledReminderCount} of 4 active · ${reminderPrefs.budgetAlertThreshold}% budget`;

  const dateFmtShort =
    displayPrefs.dateFormat === 'iso'
      ? 'YYYY-MM-DD'
      : displayPrefs.dateFormat === 'dmy'
        ? 'DD MMM YYYY'
        : 'MMM DD, YYYY';

  const securitySubtitle = `${appLockConfig.enabled ? 'App Lock On' : 'App Lock Off'} · ${
    privacyMode ? 'Privacy On' : 'Privacy Off'
  }`;

  const autoBackupSubtitle = autoBackupPrefs.enabled
    ? `Auto every ${autoBackupPrefs.frequencyDays}d · JSON & CSV`
    : 'JSON backup & CSV export';

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setToastMessage('Signed out. Using local device storage.');
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to sign out');
    }
  };

  const menuItems: Array<{
    id: SettingsSectionId;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    tileColor: string;
    path: string;
  }> = [
    {
      id: 'general',
      title: 'General',
      subtitle: `${defaultCurrency} · ${dateFmtShort} · ${displayPrefs.timeFormat}`,
      icon: <SlidersHorizontal size={18} strokeWidth={2} />,
      tileColor: 'var(--accent)',
      path: '/settings/general',
    },
    {
      id: 'appearance',
      title: 'Appearance',
      subtitle: `${modeLabel} · ${activeDarkLabel} · ${themeLabel} · ${glassIntensity}% blur · ${glassOpacity}% opacity`,
      icon: <Palette size={18} strokeWidth={2} />,
      tileColor: 'var(--thm-6, #6A1B9A)',
      path: '/settings/appearance',
    },
    {
      id: 'security',
      title: 'Privacy & Security',
      subtitle: securitySubtitle,
      icon: <Shield size={18} strokeWidth={2} />,
      tileColor: 'var(--thm-3, #1565C0)',
      path: '/settings/security',
    },
    {
      id: 'reminders',
      title: 'Reminders',
      subtitle: remindersSubtitle,
      icon: <Bell size={18} strokeWidth={2} />,
      tileColor: 'var(--warn, #F2A33A)',
      path: '/settings/reminders',
    },
    {
      id: 'backup',
      title: 'Backup & Restore',
      subtitle: autoBackupSubtitle,
      icon: <History size={18} strokeWidth={2} />,
      tileColor: 'var(--thm-1, #00796B)',
      path: '/settings/backup',
    },
    {
      id: 'about',
      title: 'About',
      subtitle: `Tripmate v${APP_VERSION} · App info & updates`,
      icon: <Info size={18} strokeWidth={2} />,
      tileColor: 'var(--cat-flights, #2E86C1)',
      path: '/settings/about',
    },
  ];

  return (
    <div className="flex flex-col gap-4 w-full min-w-0">
      {errorMessage && (
        <div
          role="alert"
          className="glass g-sec soft-shadow rounded-[var(--r-card)] p-3.5 flex items-center gap-3"
        >
          <EL14IconTile
            style={{ background: 'var(--danger)', color: '#FFFFFF' }}
          >
            <AlertCircle size={18} strokeWidth={2} />
          </EL14IconTile>
          <p className="min-w-0 flex-1 text-[13px] font-medium text-[var(--ct)] leading-snug">
            {errorMessage}
          </p>
          <EL08IconButton
            variant="ghost"
            aria-label="Dismiss error"
            onClick={() => setErrorMessage(null)}
          >
            <X size={16} strokeWidth={2} />
          </EL08IconButton>
        </div>
      )}

      {/* Account & Sync Card (EL-05) */}
      <EL05Card padding="lg">
        {user ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'User'}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover shrink-0 border border-[var(--divider)]"
                />
              ) : (
                <span
                  className="w-12 h-12 rounded-full flex items-center justify-center text-[16px] font-extrabold shrink-0"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--on-accent)',
                  }}
                >
                  {(user.displayName || user.email || 'T')[0].toUpperCase()}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-bold text-[var(--ct)] truncate leading-snug">
                  {user.displayName || 'Google Account'}
                </div>
                <div className="caption truncate">
                  {user.email}
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-[var(--ct2)]">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: 'var(--presence, #3DDC84)' }}
                    aria-hidden="true"
                  />
                  <CheckCircle2
                    size={13}
                    strokeWidth={2}
                    style={{ color: 'var(--presence, #3DDC84)' }}
                    aria-hidden="true"
                  />
                  <span className="text-[12px] font-bold text-[var(--ct)] tabular-nums truncate">
                    Cloud Sync Active · {trips.length} {trips.length === 1 ? 'trip' : 'trips'}
                  </span>
                </div>
              </div>
            </div>

            <div className="divider" />

            <div className="flex flex-col gap-2">
              <EL01Button
                variant="glass"
                fullWidth
                startIcon={<LogOut size={16} strokeWidth={2} />}
                onClick={handleSignOut}
              >
                Sign out
              </EL01Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <EL14IconTile className="!w-12 !h-12 !rounded-[var(--r-field)]">
                <Cloud size={22} strokeWidth={2} />
              </EL14IconTile>
              <div className="min-w-0">
                <h2 className="label text-[var(--ct)] leading-tight">
                  Account &amp; Sync
                </h2>
                <p className="caption mt-0.5 tabular-nums">
                  Device-only · {trips.length} {trips.length === 1 ? 'trip' : 'trips'} saved locally
                </p>
              </div>
            </div>

            <p className="text-[13px] text-[var(--ct2)] leading-relaxed">
              Sign in with Google to share trips with friends and sync shared itineraries, checklists, and budgets across devices. Local trips stay private on this device until shared.
            </p>

            <EL01Button
              variant="primary"
              fullWidth
              loading={signingIn}
              onClick={signInWithGoogle}
            >
              Sign in with Google
            </EL01Button>
          </div>
        )}
      </EL05Card>

      {/* Grouped Navigation Menu List Card (EL-13 + EL-14) */}
      <EL13List>
        <nav aria-label="Settings menu" className="flex flex-col">
          {menuItems.map((item) => {
            const isSelected = highlightActiveOnDesktop && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  navigateWithTransition(() => flushSync(() => navigate(item.path)), false)
                }
                aria-current={isSelected ? 'page' : undefined}
                className={[
                  'list-item pressable w-full min-h-[64px] !py-2.5 text-left border-0 bg-transparent transition-colors cursor-pointer',
                  isSelected
                    ? 'min-[700px]:bg-[var(--tint)]'
                    : 'hover:bg-[var(--field)] dark:hover:bg-[var(--surface)]',
                ].join(' ')}
              >
                <EL14IconTile
                  style={{
                    backgroundColor: `color-mix(in srgb, ${item.tileColor} 18%, transparent)`,
                    color: item.tileColor,
                  }}
                >
                  {item.icon}
                </EL14IconTile>

                <div className="min-w-0 flex-1">
                  <div
                    className={[
                      'text-[15px] font-bold leading-snug truncate',
                      isSelected
                        ? 'min-[700px]:text-[var(--accent)] text-[var(--ct)]'
                        : 'text-[var(--ct)]',
                    ].join(' ')}
                  >
                    {item.title}
                  </div>
                  <div className="caption truncate tabular-nums mt-0.5">
                    {item.subtitle}
                  </div>
                </div>

                <ChevronRight
                  size={18}
                  strokeWidth={2}
                  className={[
                    'shrink-0',
                    isSelected
                      ? 'min-[700px]:text-[var(--accent)] text-[var(--ct3)]'
                      : 'text-[var(--ct3)]',
                  ].join(' ')}
                />
              </button>
            );
          })}
        </nav>
      </EL13List>

      <EL16Toast
        open={Boolean(toastMessage)}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        autoHideDuration={3500}
      />
    </div>
  );
};

interface SettingsSplitLayoutProps {
  activeSection: SettingsSectionId;
  children: React.ReactNode;
}

export const SettingsSplitLayout: React.FC<SettingsSplitLayoutProps> = ({
  activeSection,
  children,
}) => {
  return (
    <div className="w-full min-w-0 grid grid-cols-1 min-[700px]:grid-cols-[248px_minmax(0,1fr)] min-[900px]:grid-cols-[300px_minmax(0,1fr)] gap-5 min-[1101px]:gap-[28px] items-start">
      <div className="hidden min-[700px]:block w-[248px] min-[900px]:w-[300px]">
        <SettingsMasterColumn activeSection={activeSection} />
      </div>
      <div className="min-w-0 w-full">{children}</div>
    </div>
  );
};
