import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Snackbar } from '@mui/material';
import {
  Bell,
  Calendar,
  ChevronLeft,
  Cloud,
  CloudOff,
  CloudUpload,
  Compass,
  Download,
  LogOut,
  Map as MapIcon,
  RefreshCw,
  Search,
  Settings,
  User,
  Wallet,
  X,
} from 'lucide-react';
import {
  IosInstallHelpDialog,
  PwaUpdatePrompt,
  PwaUpdateProvider,
  usePwaInstall,
  usePwaUpdate,
} from './PwaPrompts';
import { useAuth } from '../firebase/AuthContext';
import { useTrips, type NewTrip } from '../db';
import { TripFormDialog } from '../features/trips/TripFormDialog';
import {
  GlassButton,
  GlassChip,
  GlassDialog,
  GlassIconButton,
  GlassIconRail,
  GlassInput,
  GlassMenuPortal,
  GlassSidebar,
  GlassTabBar,
  type GlassNavItem,
} from './glass';

const NAV_ITEMS: GlassNavItem[] = [
  {
    id: 'trips',
    label: 'Trips',
    path: '/trips',
    icon: <Compass size={22} strokeWidth={2} />,
  },
  {
    id: 'map',
    label: 'Map',
    path: '/map',
    icon: <MapIcon size={22} strokeWidth={2} />,
  },
  {
    id: 'budget',
    label: 'Budget',
    path: '/budget',
    icon: <Wallet size={22} strokeWidth={2} />,
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: <Settings size={22} strokeWidth={2} />,
  },
];

function getFallbackBackPath(pathname: string): string | null {
  if (pathname.startsWith('/settings/')) {
    return '/settings';
  }
  if (pathname.startsWith('/trips/')) {
    return '/trips';
  }
  return null;
}

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/trips/')) return 'Trip';
  if (pathname.startsWith('/map')) return 'Map';
  if (pathname.startsWith('/budget')) return 'Budget';
  if (pathname.startsWith('/settings/appearance')) return 'Appearance';
  if (pathname.startsWith('/settings/reminders')) return 'Reminders';
  if (pathname.startsWith('/settings/backup')) return 'Backup & Restore';
  if (pathname.startsWith('/settings/about')) return 'About';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'Trips';
}

const ShellContent: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { canInstall, promptInstall } = usePwaInstall();
  const { needRefresh, updateServiceWorker } = usePwaUpdate();
  const { trips, addTrip } = useTrips();
  const {
    user,
    authReady,
    signingIn,
    syncing,
    authError,
    unmigratedLocalCount,
    migrationPromptOpen,
    isOnline,
    signInWithGoogle,
    signOutUser,
    migrateLocalTrips,
    dismissMigrationPrompt,
    clearAuthError,
  } = useAuth();

  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [newTripOpen, setNewTripOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const bellContainerRef = useRef<HTMLDivElement | null>(null);
  const accountContainerRef = useRef<HTMLDivElement | null>(null);

  const isTripDetail = /^\/trips\/[^/]+/.test(location.pathname);
  const fallbackBackPath = getFallbackBackPath(location.pathname);
  const pageTitle = getPageTitle(location.pathname);


  useEffect(() => {
    setSearchFocused(false);
    setBellOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  const matchingTrips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return trips
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) || t.destination.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [trips, searchQuery]);

  const upcomingTrips = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return trips
      .filter((t) => (t.endDate || t.startDate) >= today)
      .slice()
      .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''))
      .slice(0, 3);
  }, [trips]);

  const hasBellNotification =
    needRefresh || !isOnline || (Boolean(user) && unmigratedLocalCount > 0);

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide') {
      setIosGuideOpen(true);
    }
  };

  const handleMigrateClick = async () => {
    setAccountOpen(false);
    setBellOpen(false);
    const count = await migrateLocalTrips();
    if (count > 0) {
      setSyncToast(
        `Uploaded ${count} local ${count === 1 ? 'trip' : 'trips'} to your cloud account`
      );
    }
  };

  const handleSignOutClick = async () => {
    setAccountOpen(false);
    await signOutUser();
    setSyncToast('Signed out. Using local device storage.');
  };

  const handleBack = () => {
    if (!fallbackBackPath) return;
    if (location.pathname.startsWith('/settings/')) {
      navigate('/settings');
      return;
    }
    const historyIdx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof historyIdx === 'number' && historyIdx > 0) {
      navigate(-1);
    } else {
      navigate(fallbackBackPath);
    }
  };

  const handleCreateTripFromShell = async (data: NewTrip) => {
    const id = await addTrip(data);
    setNewTripOpen(false);
    navigate(`/trips/${id}`);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[var(--tm-bg)] text-[var(--tm-text)] flex flex-col min-[700px]:flex-row min-[700px]:gap-5 min-[700px]:p-4 min-[1101px]:gap-7 min-[1101px]:p-5 max-w-[1680px] mx-auto">
      <PwaUpdatePrompt />

      {/* Tablet (700-1100px): 88px glass icon rail */}
      <div className="hidden min-[700px]:flex min-[1101px]:hidden">
        <GlassIconRail
          items={NAV_ITEMS}
          activePath={location.pathname}
          onSelect={(path) => navigate(path)}
          onNewTrip={() => setNewTripOpen(true)}
        />
      </div>

      {/* Desktop (> 1100px): 240px glass sidebar */}
      <div className="hidden min-[1101px]:flex">
        <GlassSidebar
          items={NAV_ITEMS}
          activePath={location.pathname}
          onSelect={(path) => navigate(path)}
          onNewTrip={() => setNewTripOpen(true)}
        />
      </div>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header
          style={{
            paddingTop: 'max(12px, env(safe-area-inset-top))',
          }}
          className={[
            'sticky top-0 z-30 flex items-center justify-between gap-4 px-5 pb-3',
            'min-[700px]:px-2 min-[700px]:pt-1 min-[700px]:pb-4',
            'min-[1101px]:px-[28px] min-[1101px]:pt-2 min-[1101px]:pb-3',
            isTripDetail ? 'min-[700px]:relative max-[699px]:fixed max-[699px]:inset-x-0 max-[699px]:top-0' : '',
          ].join(' ')}
        >
          {/* Left Zone: Back button or Page Title / Brand */}
          <div className="flex items-center gap-3 min-w-0">
            {fallbackBackPath ? (
              <div className={location.pathname.startsWith('/settings/') ? 'min-[700px]:hidden' : ''}>
                <GlassIconButton
                  variant="glass"
                  aria-label="Back"
                  onClick={handleBack}
                >
                  <ChevronLeft size={20} strokeWidth={2} />
                </GlassIconButton>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 min-[700px]:hidden">
                <span
                  className="inline-flex items-center justify-center w-10 h-10 rounded-[14px] shrink-0"
                  style={{
                    backgroundColor: 'var(--tm-accent-tint)',
                    color: 'var(--tm-accent)',
                    border: '1px solid var(--tm-accent-tint-border)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                  }}
                >
                  <Compass size={20} strokeWidth={2} />
                </span>
              </div>
            )}

            {!isTripDetail && (
              <h1
                className="text-[22px] min-[1101px]:text-[26px] font-extrabold tracking-[-0.03em] text-[var(--tm-text)] truncate"
                style={{ fontFamily: 'var(--tm-font-heading)' }}
              >
                {pageTitle}
              </h1>
            )}
          </div>

          {/* Right Zone: Search (Tablet 190px / Desktop 300px), Offline/Install, Bell, Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            {!isOnline && (
              <GlassChip
                tone="warning"
                icon={<CloudOff size={14} strokeWidth={2} />}
                label="Offline"
              />
            )}

            {canInstall && (
              <GlassButton
                variant="glass"
                size="sm"
                startIcon={<Download size={16} strokeWidth={2} />}
                onClick={handleInstallClick}
                className="hidden sm:inline-flex"
              >
                Install
              </GlassButton>
            )}

            {/* Tablet (190px) & Desktop (300px) Search */}
            <div
              ref={searchContainerRef}
              className="relative hidden min-[700px]:block w-[190px] min-[1101px]:w-[300px]"
            >
              <GlassInput
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchQuery('');
                    setSearchFocused(false);
                  } else if (e.key === 'Enter' && matchingTrips.length > 0) {
                    const target = matchingTrips[0];
                    if (target.id !== undefined) {
                      navigate(`/trips/${target.id}`);
                      setSearchQuery('');
                      setSearchFocused(false);
                    }
                  }
                }}
                placeholder="Search trips..."
                aria-label="Search trips"
                leadingIcon={<Search size={17} strokeWidth={2} />}
                trailingElement={
                  searchQuery ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                      className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--tm-text-secondary)] hover:text-[var(--tm-text)] cursor-pointer"
                    >
                      <X size={15} strokeWidth={2} />
                    </button>
                  ) : null
                }
              />

              <GlassMenuPortal
                open={searchFocused && searchQuery.trim().length > 0}
                anchorRef={searchContainerRef}
                onClose={() => setSearchFocused(false)}
                align="right"
                width={264}
                maxHeight={260}
                role="listbox"
                ariaLabel="Matching trips"
                className="p-1.5 rounded-[20px]"
              >
                {matchingTrips.length === 0 ? (
                  <div className="px-2.5 py-2 text-[12px] font-medium text-[var(--tm-text-secondary)]">
                    No trips matching &ldquo;{searchQuery.trim()}&rdquo;
                  </div>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    {matchingTrips.map((trip) => (
                      <button
                        key={trip.id}
                        type="button"
                        role="option"
                        aria-selected={false}
                        onClick={() => {
                          if (trip.id !== undefined) {
                            navigate(`/trips/${trip.id}`);
                            setSearchQuery('');
                            setSearchFocused(false);
                          }
                        }}
                        className="flex flex-col items-start text-left px-2.5 py-1.5 min-h-[38px] rounded-[12px] hover:bg-[var(--tm-accent-tint)] transition-colors cursor-pointer"
                      >
                        <span className="text-[13px] font-bold text-[var(--tm-text)] truncate w-full">
                          {trip.name}
                        </span>
                        <span className="text-[11px] font-medium text-[var(--tm-text-secondary)] truncate w-full">
                          {trip.destination} · {trip.startDate}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </GlassMenuPortal>
            </div>

            {/* Bell Notifications Popover */}
            <div ref={bellContainerRef} className="relative">
              <GlassIconButton
                variant="glass"
                aria-label="Notifications and alerts"
                aria-expanded={bellOpen}
                badge={hasBellNotification}
                onClick={() => {
                  setBellOpen((prev) => !prev);
                  setAccountOpen(false);
                }}
              >
                <Bell size={20} strokeWidth={2} />
              </GlassIconButton>

              <GlassMenuPortal
                open={bellOpen}
                anchorRef={bellContainerRef}
                onClose={() => setBellOpen(false)}
                align="right"
                width={268}
                maxHeight={340}
                ariaLabel="Notifications and alerts"
                className="p-3 rounded-[22px] gap-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="tm-label text-[var(--tm-text-secondary)]">
                    Activity &amp; Status
                  </span>
                  <button
                    type="button"
                    aria-label="Close notifications"
                    onClick={() => setBellOpen(false)}
                    className="inline-flex items-center justify-center min-h-[30px] px-2 -mr-1 rounded-full text-[11.5px] font-bold text-[var(--tm-accent)] hover:bg-[var(--tm-accent-tint)] transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {needRefresh && (
                  <div className="tm-glass-surface rounded-[16px] p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold text-[var(--tm-text)]">
                        App update ready
                      </div>
                      <div className="text-[11px] font-medium text-[var(--tm-text-secondary)]">
                        Reload to apply the latest version
                      </div>
                    </div>
                    <GlassButton
                      variant="primary"
                      size="sm"
                      startIcon={<RefreshCw size={13} strokeWidth={2} />}
                      onClick={() => updateServiceWorker(true)}
                    >
                      Update
                    </GlassButton>
                  </div>
                )}

                {user && unmigratedLocalCount > 0 && (
                  <div className="tm-glass-surface rounded-[16px] p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-bold text-[var(--tm-text)]">
                        {unmigratedLocalCount} local{' '}
                        {unmigratedLocalCount === 1 ? 'trip' : 'trips'}
                      </div>
                      <div className="text-[11px] font-medium text-[var(--tm-text-secondary)]">
                        Ready to upload to cloud sync
                      </div>
                    </div>
                    <GlassButton
                      variant="tinted"
                      size="sm"
                      loading={syncing}
                      onClick={handleMigrateClick}
                    >
                      Upload
                    </GlassButton>
                  </div>
                )}

                {upcomingTrips.length > 0 ? (
                  <div className="flex flex-col gap-1">
                    <span className="tm-label text-[var(--tm-text-secondary)] px-1">
                      Upcoming Trips
                    </span>
                    {upcomingTrips.map((trip) => (
                      <button
                        key={trip.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          if (trip.id !== undefined) {
                            navigate(`/trips/${trip.id}`);
                            setBellOpen(false);
                          }
                        }}
                        className="flex items-center gap-2.5 px-2 py-1.5 min-h-[38px] rounded-[12px] text-left hover:bg-[var(--tm-accent-tint)] transition-colors cursor-pointer"
                      >
                        <span
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0"
                          style={{
                            backgroundColor: 'var(--tm-accent-tint)',
                            color: 'var(--tm-accent)',
                          }}
                        >
                          <Calendar size={14} strokeWidth={2} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[12.5px] font-bold text-[var(--tm-text)] truncate">
                            {trip.name}
                          </div>
                          <div className="text-[11px] font-medium text-[var(--tm-text-secondary)] truncate">
                            {trip.destination} · {trip.startDate}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  !needRefresh &&
                  !(user && unmigratedLocalCount > 0) && (
                    <div className="py-2 text-center text-[12px] font-medium text-[var(--tm-text-secondary)]">
                      No upcoming alerts.
                    </div>
                  )
                )}
              </GlassMenuPortal>
            </div>

            {/* Profile / Auth Button */}
            {authReady && !user && (
              <GlassIconButton
                variant="glass"
                aria-label="Sign in with Google"
                title="Sign in with Google"
                disabled={signingIn}
                onClick={signInWithGoogle}
              >
                {signingIn ? (
                  <RefreshCw size={18} strokeWidth={2} className="animate-spin" />
                ) : (
                  <User size={20} strokeWidth={2} />
                )}
              </GlassIconButton>
            )}

            {user && (
              <div ref={accountContainerRef} className="relative">
                <GlassIconButton
                  variant="glass"
                  aria-label="Account and cloud sync menu"
                  aria-expanded={accountOpen}
                  onClick={() => {
                    setAccountOpen((prev) => !prev);
                    setBellOpen(false);
                  }}
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName ?? 'Account'}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[12px] font-bold"
                      style={{
                        backgroundColor: 'var(--tm-accent)',
                        color: 'var(--tm-on-accent)',
                      }}
                    >
                      {(user.displayName || user.email || 'T')[0].toUpperCase()}
                    </span>
                  )}
                </GlassIconButton>

                <GlassMenuPortal
                  open={accountOpen}
                  anchorRef={accountContainerRef}
                  onClose={() => setAccountOpen(false)}
                  align="right"
                  width={224}
                  maxHeight={240}
                  ariaLabel="Account menu"
                  className="p-3 rounded-[22px] gap-2.5"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="text-[13px] font-bold text-[var(--tm-text)] truncate">
                      {user.displayName || 'Tripmate Account'}
                    </div>
                    <div className="text-[11.5px] font-medium text-[var(--tm-text-secondary)] truncate">
                      {user.email}
                    </div>
                    <div className="pt-1.5">
                      <GlassChip
                        tone="success"
                        icon={<Cloud size={12} strokeWidth={2} />}
                        label="Cloud Sync Active"
                      />
                    </div>
                  </div>

                  <div className="h-px bg-[var(--tm-glass-border)] opacity-60" />

                  <div className="flex flex-col gap-1">
                    {unmigratedLocalCount > 0 && (
                      <GlassButton
                        variant="tinted"
                        size="sm"
                        fullWidth
                        loading={syncing}
                        startIcon={<CloudUpload size={15} strokeWidth={2} />}
                        onClick={handleMigrateClick}
                      >
                        Upload {unmigratedLocalCount} Local{' '}
                        {unmigratedLocalCount === 1 ? 'Trip' : 'Trips'}
                      </GlassButton>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOutClick}
                      className="flex items-center gap-2 w-full min-h-[34px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer"
                    >
                      <LogOut size={14} strokeWidth={2} className="shrink-0" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </GlassMenuPortal>
              </div>
            )}
          </div>
        </header>

        {/* Main Screen Container */}
        <main
          className={[
            'flex-1 min-w-0 flex flex-col w-full',
            isTripDetail
              ? 'px-4 sm:px-6 min-[700px]:px-2 min-[1101px]:px-[28px]'
              : 'px-4 sm:px-6 pt-2 min-[700px]:px-2 min-[1101px]:px-[28px]',
            'pb-[calc(112px+env(safe-area-inset-bottom))] min-[700px]:pb-7',
          ].join(' ')}
        >
          <Outlet />
        </main>
      </div>

      {/* Phone (< 700px): Floating bottom glass tab bar */}
      <div className="min-[700px]:hidden">
        <GlassTabBar
          items={NAV_ITEMS}
          activePath={location.pathname}
          onSelect={(path) => navigate(path)}
        />
      </div>

      {/* Shell New Trip Dialog (triggered by Sidebar/Rail New Trip button) */}
      <TripFormDialog
        open={newTripOpen}
        initialTrip={null}
        onClose={() => setNewTripOpen(false)}
        onSave={handleCreateTripFromShell}
      />

      {/* Cloud Migration Prompt using GlassDialog */}
      <GlassDialog
        open={migrationPromptOpen}
        onClose={dismissMigrationPrompt}
        title="Sync Local Trips to Cloud?"
        subtitle="Keep your itineraries and expenses synced across devices."
        footer={
          <>
            <GlassButton
              variant="glass"
              onClick={dismissMigrationPrompt}
              disabled={syncing}
            >
              Skip
            </GlassButton>
            <GlassButton
              variant="primary"
              loading={syncing}
              startIcon={<CloudUpload size={17} strokeWidth={2} />}
              onClick={handleMigrateClick}
            >
              Upload &amp; Sync
            </GlassButton>
          </>
        }
      >
        <p className="text-[14px] text-[var(--tm-text-secondary)] leading-relaxed py-2">
          You have <strong className="text-[var(--tm-text)]">{unmigratedLocalCount}</strong>{' '}
          {unmigratedLocalCount === 1 ? 'trip' : 'trips'} saved locally on this device. Would
          you like to upload {unmigratedLocalCount === 1 ? 'it' : 'them'} to{' '}
          <strong className="text-[var(--tm-text)]">{user?.email}</strong>?
        </p>
      </GlassDialog>

      <IosInstallHelpDialog
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
      />

      <Snackbar
        open={Boolean(syncToast)}
        autoHideDuration={4000}
        onClose={() => setSyncToast(null)}
        message={syncToast ?? ''}
        sx={{ bottom: { xs: 'calc(108px + env(safe-area-inset-bottom))', md: 28 } }}
      />

      <Snackbar
        open={Boolean(authError)}
        autoHideDuration={5000}
        onClose={clearAuthError}
        sx={{ bottom: { xs: 'calc(108px + env(safe-area-inset-bottom))', md: 28 } }}
      >
        <Alert severity="error" onClose={clearAuthError} sx={{ borderRadius: '18px' }}>
          {authError}
        </Alert>
      </Snackbar>
    </div>
  );
};

export const AppLayout: React.FC = () => {
  return (
    <PwaUpdateProvider>
      <ShellContent />
    </PwaUpdateProvider>
  );
};
