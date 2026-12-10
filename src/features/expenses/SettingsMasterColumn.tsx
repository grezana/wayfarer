import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CloudUpload,
  History,
  Info,
  LogOut,
  Palette,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useTrips } from '../../db';
import { useReminderPreferences } from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import { ACCENT_PALETTES, DARK_THEME_STYLES } from '../../theme/tokens';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import {
  EL01Button,
  EL05Card,
  EL08IconButton,
  EL14IconTile,
  EL16Toast,
} from '../../components/glass';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

export type SettingsSectionId = 'general' | 'appearance' | 'reminders' | 'backup' | 'about';

interface SettingsMasterColumnProps {
  activeSection?: SettingsSectionId;
  highlightActiveOnDesktop?: boolean;
}

export const SettingsMasterColumn: React.FC<SettingsMasterColumnProps> = ({
  activeSection = 'general',
  highlightActiveOnDesktop = true,
}) => {
  const navigate = useNavigate();
  const { themeMode, darkThemeStyle, accentPaletteId, materialYouEnabled } =
    useThemePreference();
  const { defaultCurrency } = useCurrencyPreference();
  const { trips } = useTrips();
  const { prefs: reminderPrefs } = useReminderPreferences();
  const {
    user,
    signingIn,
    syncing,
    unmigratedLocalCount,
    signInWithGoogle,
    signOutUser,
    migrateLocalTrips,
  } = useAuth();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeDarkStyle =
    DARK_THEME_STYLES.find((s) => s.id === darkThemeStyle) ?? DARK_THEME_STYLES[0];
  const activePalette =
    ACCENT_PALETTES.find((p) => p.id === accentPaletteId) ?? ACCENT_PALETTES[0];
  const modeLabel =
    themeMode === 'system' ? 'Auto' : themeMode === 'light' ? 'Light' : 'Dark';
  const themeLabel = materialYouEnabled ? 'Auto Material You' : activePalette.name;

  const enabledReminderCount = [
    reminderPrefs.checkin,
    reminderPrefs.packing,
    reminderPrefs.budget,
    reminderPrefs.backup,
  ].filter(Boolean).length;
  const remindersSubtitle = !reminderPrefs.masterEnabled
    ? 'Paused'
    : `${enabledReminderCount} of 4 reminder types active`;

  const handleMigrateLocal = async () => {
    try {
      const count = await migrateLocalTrips();
      if (count > 0) {
        setToastMessage(
          `Uploaded ${count} local ${count === 1 ? 'trip' : 'trips'} to your cloud account`
        );
      }
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to upload local trips');
    }
  };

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
    path: string;
  }> = [
    {
      id: 'general',
      title: 'General',
      subtitle: `Default currency (${defaultCurrency})`,
      icon: <SlidersHorizontal size={18} strokeWidth={2} />,
      path: '/settings/general',
    },
    {
      id: 'appearance',
      title: 'Appearance',
      subtitle: `${modeLabel} · ${activeDarkStyle.name} · ${themeLabel}`,
      icon: <Palette size={18} strokeWidth={2} />,
      path: '/settings/appearance',
    },
    {
      id: 'reminders',
      title: 'Reminders',
      subtitle: remindersSubtitle,
      icon: <Bell size={18} strokeWidth={2} />,
      path: '/settings/reminders',
    },
    {
      id: 'backup',
      title: 'Backup & Restore',
      subtitle: 'JSON full backup & CSV expense export',
      icon: <History size={18} strokeWidth={2} />,
      path: '/settings/backup',
    },
    {
      id: 'about',
      title: 'About',
      subtitle: `Tripmate v${APP_VERSION} · App info & updates`,
      icon: <Info size={18} strokeWidth={2} />,
      path: '/settings/about',
    },
  ];

  return (
    <div className="flex flex-col gap-4 w-full min-w-0">
      {errorMessage && (
        <div
          role="alert"
          className="glass rounded-[var(--r-tile)] p-3.5 flex items-center gap-3"
        >
          <EL14IconTile
            style={{ background: 'var(--danger)', color: '#FFFFFF' }}
          >
            <AlertCircle size={18} strokeWidth={2} />
          </EL14IconTile>
          <p className="min-w-0 flex-1 text-[13px] font-medium text-[var(--t)] leading-snug">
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
                  className="w-12 h-12 rounded-full object-cover shrink-0 border border-[var(--glass-b)]"
                />
              ) : (
                <span
                  className="w-12 h-12 rounded-full flex items-center justify-center text-[16px] font-extrabold shrink-0"
                  style={{
                    backgroundColor: 'var(--a)',
                    color: 'var(--on-a)',
                  }}
                >
                  {(user.displayName || user.email || 'T')[0].toUpperCase()}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-bold text-[var(--t)] truncate leading-snug">
                  {user.displayName || 'Google Account'}
                </div>
                <div className="text-[12px] font-medium text-[var(--t2)] truncate">
                  {user.email}
                </div>
                <div
                  className="flex items-center gap-1.5 mt-1"
                  style={{ color: 'var(--cat-transit)' }}
                >
                  <CheckCircle2 size={14} strokeWidth={2} />
                  <span className="text-[12px] font-bold tabular-nums">
                    Cloud Sync Active · {trips.length} {trips.length === 1 ? 'trip' : 'trips'}
                  </span>
                </div>
              </div>
            </div>

            <div className="h-px bg-[var(--glass-b)] opacity-70" />

            <div className="flex flex-col gap-2">
              {unmigratedLocalCount > 0 && (
                <EL01Button
                  variant="primary"
                  fullWidth
                  loading={syncing}
                  startIcon={<CloudUpload size={16} strokeWidth={2} />}
                  onClick={handleMigrateLocal}
                >
                  Upload {unmigratedLocalCount} Local{' '}
                  {unmigratedLocalCount === 1 ? 'Trip' : 'Trips'}
                </EL01Button>
              )}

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
              <EL14IconTile className="w-12 h-12 rounded-[16px]">
                <Cloud size={22} strokeWidth={2} />
              </EL14IconTile>
              <div className="min-w-0">
                <h2 className="section text-[var(--t)] leading-tight">
                  Account &amp; Sync
                </h2>
                <p className="text-[12px] font-medium text-[var(--t2)] mt-0.5 tabular-nums">
                  Device-only · {trips.length} {trips.length === 1 ? 'trip' : 'trips'} saved locally
                </p>
              </div>
            </div>

            <p className="text-[13px] text-[var(--t2)] leading-relaxed">
              Sign in with Google to sync your trips, itineraries, checklists, and multi-currency budgets across devices.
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

      {/* Grouped Navigation Menu List Card (EL-05 + EL-13 + EL-14) */}
      <EL05Card padding="none" className="overflow-hidden">
        <nav aria-label="Settings menu" className="flex flex-col p-2 gap-1">
          {menuItems.map((item) => {
            const isSelected = highlightActiveOnDesktop && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                aria-current={isSelected ? 'page' : undefined}
                className={[
                  'row w-full min-h-[64px] rounded-[var(--r-tile)] text-left transition-all duration-150 cursor-pointer',
                  isSelected
                    ? 'min-[700px]:bg-[var(--tint)] min-[700px]:shadow-[var(--hi)]'
                    : 'hover:bg-[var(--tint)]/50',
                ].join(' ')}
              >
                <EL14IconTile>{item.icon}</EL14IconTile>

                <div className="min-w-0 flex-1">
                  <div
                    className={[
                      'text-[15px] font-bold leading-snug truncate',
                      isSelected
                        ? 'min-[700px]:text-[var(--a)] text-[var(--t)]'
                        : 'text-[var(--t)]',
                    ].join(' ')}
                  >
                    {item.title}
                  </div>
                  <div className="text-[12px] font-medium text-[var(--t2)] truncate tabular-nums mt-0.5">
                    {item.subtitle}
                  </div>
                </div>

                <ChevronRight
                  size={18}
                  strokeWidth={2}
                  className={[
                    'shrink-0',
                    isSelected
                      ? 'min-[700px]:text-[var(--a)] text-[var(--t2)]'
                      : 'text-[var(--t2)]',
                  ].join(' ')}
                />
              </button>
            );
          })}
        </nav>
      </EL05Card>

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
    <div className="w-full min-w-0 grid grid-cols-1 min-[700px]:grid-cols-[248px_minmax(0,1fr)] min-[960px]:grid-cols-[310px_minmax(0,1fr)] min-[1101px]:grid-cols-[380px_minmax(0,1fr)] gap-5 min-[1101px]:gap-[28px] items-start">
      <div className="hidden min-[700px]:block w-[248px] min-[960px]:w-[310px] min-[1101px]:w-[380px]">
        <SettingsMasterColumn activeSection={activeSection} />
      </div>
      <div className="min-w-0 w-full">{children}</div>
    </div>
  );
};
