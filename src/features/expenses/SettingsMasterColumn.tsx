import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, CircularProgress, Snackbar } from '@mui/material';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CloudUpload,
  History,
  Info,
  LogOut,
  Palette,
} from 'lucide-react';
import { useTrips } from '../../db';
import { useReminderPreferences } from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import { DARK_THEME_STYLES, FONT_STYLES } from '../../theme/tokens';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import { GlassButton, GlassCard } from '../../components/glass';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

export type SettingsSectionId = 'appearance' | 'reminders' | 'backup' | 'about';

interface SettingsMasterColumnProps {
  activeSection?: SettingsSectionId;
  highlightActiveOnDesktop?: boolean;
}

export const SettingsMasterColumn: React.FC<SettingsMasterColumnProps> = ({
  activeSection = 'appearance',
  highlightActiveOnDesktop = true,
}) => {
  const navigate = useNavigate();
  const { themeMode, darkThemeStyle, fontStyleId } = useThemePreference();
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
  const activeFont =
    FONT_STYLES.find((f) => f.id === fontStyleId) ?? FONT_STYLES[0];
  const modeLabel =
    themeMode === 'system' ? 'Auto' : themeMode === 'light' ? 'Light' : 'Dark';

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
      id: 'appearance',
      title: 'Appearance',
      subtitle: `${modeLabel} · ${activeDarkStyle.name} · ${activeFont.name}`,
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
        <Alert
          severity="error"
          onClose={() => setErrorMessage(null)}
          sx={{ borderRadius: '20px' }}
        >
          {errorMessage}
        </Alert>
      )}

      {/* Account & Sync Card */}
      <GlassCard padding="lg">
        {user ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'User'}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover shrink-0 border border-[var(--tm-glass-border)]"
                />
              ) : (
                <span
                  className="w-12 h-12 rounded-full flex items-center justify-center text-[16px] font-extrabold shrink-0"
                  style={{
                    backgroundColor: 'var(--tm-accent)',
                    color: 'var(--tm-on-accent)',
                  }}
                >
                  {(user.displayName || user.email || 'T')[0].toUpperCase()}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-bold text-[var(--tm-text)] truncate leading-snug">
                  {user.displayName || 'Google Account'}
                </div>
                <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] truncate">
                  {user.email}
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 size={14} strokeWidth={2.2} />
                  <span className="text-[12px] font-semibold tabular-nums">
                    Cloud Sync Active · {trips.length} {trips.length === 1 ? 'trip' : 'trips'}
                  </span>
                </div>
              </div>
            </div>

            <div className="h-px bg-[var(--tm-glass-border)] opacity-70" />

            <div className="flex flex-col gap-2">
              {unmigratedLocalCount > 0 && (
                <GlassButton
                  variant="primary"
                  fullWidth
                  loading={syncing}
                  startIcon={<CloudUpload size={16} strokeWidth={2} />}
                  onClick={handleMigrateLocal}
                >
                  Upload {unmigratedLocalCount} Local{' '}
                  {unmigratedLocalCount === 1 ? 'Trip' : 'Trips'}
                </GlassButton>
              )}

              <GlassButton
                variant="glass"
                fullWidth
                startIcon={<LogOut size={16} strokeWidth={2} />}
                onClick={handleSignOut}
              >
                Sign out
              </GlassButton>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <span
                className="w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--tm-accent-tint)',
                  border: '1px solid var(--tm-accent-tint-border)',
                  color: 'var(--tm-accent)',
                }}
              >
                <Cloud size={22} strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <h2
                  className="text-[16px] font-extrabold text-[var(--tm-text)] leading-tight"
                  style={{ fontFamily: 'var(--tm-font-heading)' }}
                >
                  Account &amp; Sync
                </h2>
                <p className="text-[12px] font-medium text-[var(--tm-text-secondary)] mt-0.5 tabular-nums">
                  Device-only · {trips.length} {trips.length === 1 ? 'trip' : 'trips'} saved locally
                </p>
              </div>
            </div>

            <p className="text-[13px] text-[var(--tm-text-secondary)] leading-relaxed">
              Sign in with Google to sync your trips, itineraries, checklists, and multi-currency budgets across devices.
            </p>

            <GlassButton
              variant="primary"
              fullWidth
              disabled={signingIn}
              startIcon={
                signingIn ? <CircularProgress size={16} color="inherit" /> : undefined
              }
              onClick={signInWithGoogle}
            >
              Sign in with Google
            </GlassButton>
          </div>
        )}
      </GlassCard>

      {/* Grouped Navigation Menu List Card */}
      <GlassCard padding="none" className="overflow-hidden">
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
                  'flex items-center gap-3.5 w-full min-h-[66px] px-3.5 py-3 rounded-[22px] text-left transition-all duration-150 cursor-pointer',
                  isSelected
                    ? 'min-[700px]:bg-[var(--tm-accent-tint)] min-[700px]:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'hover:bg-[var(--tm-glass-fill)]',
                ].join(' ')}
              >
                <span
                  className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: 'var(--tm-accent-tint)',
                    borderColor: 'var(--tm-accent-tint-border)',
                    color: 'var(--tm-accent)',
                  }}
                >
                  {item.icon}
                </span>

                <div className="min-w-0 flex-1">
                  <div
                    className={[
                      'text-[15px] font-bold leading-snug truncate',
                      isSelected
                        ? 'min-[700px]:text-[var(--tm-accent)] text-[var(--tm-text)]'
                        : 'text-[var(--tm-text)]',
                    ].join(' ')}
                  >
                    {item.title}
                  </div>
                  <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] truncate tabular-nums mt-0.5">
                    {item.subtitle}
                  </div>
                </div>

                <ChevronRight
                  size={18}
                  strokeWidth={2}
                  className={[
                    'shrink-0',
                    isSelected
                      ? 'min-[700px]:text-[var(--tm-accent)] text-[var(--tm-text-secondary)]'
                      : 'text-[var(--tm-text-secondary)]',
                  ].join(' ')}
                />
              </button>
            );
          })}
        </nav>
      </GlassCard>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        sx={{ bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 28 } }}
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
    <div className="w-full min-w-0 grid grid-cols-1 min-[700px]:grid-cols-[300px_minmax(0,1fr)] gap-5 items-start">
      <div className="hidden min-[700px]:block w-[300px]">
        <SettingsMasterColumn activeSection={activeSection} />
      </div>
      <div className="min-w-0 w-full">{children}</div>
    </div>
  );
};
