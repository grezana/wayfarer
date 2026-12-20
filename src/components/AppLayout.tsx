import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { navigateWithTransition } from '../native/native';
import {
  AlertCircle,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Cloud,
  CloudOff,
  Compass,
  Download,
  Lock,
  LogOut,
  Map as MapIcon,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { SwipeableNotificationItem } from './SwipeableNotificationItem';
import {
  InstallBanner,
  IosInstallHelpDialog,
  IosStandaloneStorageNotice,
  PwaUpdatePrompt,
  PwaUpdateProvider,
  usePwaInstall,
  usePwaUpdate,
} from './PwaPrompts';
import { useAuth } from '../firebase/AuthContext';
import {
  subscribeCollabConflicts,
  useSyncStatus,
  type CollabConflictToastEvent,
} from '../firebase/syncStatusStore';
import { useTrips, type NewTrip } from '../db';
import {
  formatDatePreference,
  triggerAppLockNow,
  useAppLockConfig,
  useDisplayPreferences,
} from '../db/settingsStorage';
import { getLocalISODate } from '../utils/localDate';
import { TripFormDialog } from '../features/trips/TripFormDialog';
import {
  EL01Button,
  EL02Chip,
  EL03Input,
  EL08IconButton,
  EL09TabBar,
  EL12Rail,
  EL12Sidebar,
  EL14IconTile,
  EL16Toast,
  GlassMenuPortal,
  type GlassNavItem,
} from './glass';

/**
 * CON-01..03 App Shell
 * Uses tripmate-iris-theme.css variables and classes:
 * - CON-01 Phone (<700px): .topbar + bottom .nav-pill (EL-09)
 * - CON-02 Tablet (700-1100px): 88px rail (EL-12)
 * - CON-03 Desktop (>1100px): 240px sidebar (EL-12) with 28px outer padding
 */
const NAV_ITEMS: GlassNavItem[] = [
  {
    id: 'trips',
    label: 'Trips',
    path: '/trips',
    icon: <Compass size={20} strokeWidth={2} />,
  },
  {
    id: 'map',
    label: 'Map',
    path: '/map',
    icon: <MapIcon size={20} strokeWidth={2} />,
  },
  {
    id: 'budget',
    label: 'Budget',
    path: '/budget',
    icon: <Wallet size={20} strokeWidth={2} />,
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: <Settings size={20} strokeWidth={2} />,
  },
];

function getFallbackBackPath(pathname: string): string | null {
  if (pathname.startsWith('/settings/')) {
    return '/settings';
  }
  if (/^\/trips\/[^/]+\/members$/.test(pathname)) {
    return pathname.replace(/\/members$/, '');
  }
  if (pathname.startsWith('/trips/') || pathname.startsWith('/join')) {
    return '/trips';
  }
  return null;
}

function getPageTitle(pathname: string): string {
  if (/^\/trips\/[^/]+\/members$/.test(pathname)) return 'Members';
  if (pathname.startsWith('/trips/')) return 'Trip';
  if (pathname.startsWith('/join')) return 'Join Trip';
  if (pathname.startsWith('/map')) return 'Map';
  if (pathname.startsWith('/budget')) return 'Budget';
  if (pathname.startsWith('/settings/general')) return 'General';
  if (pathname.startsWith('/settings/appearance')) return 'Appearance';
  if (pathname.startsWith('/settings/security')) return 'Privacy & Security';
  if (pathname.startsWith('/settings/reminders')) return 'Reminders';
  if (pathname.startsWith('/settings/backup')) return 'Backup & Restore';
  if (pathname.startsWith('/settings/about')) return 'About';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'Trips';
}

const DISMISSED_NOTIFICATIONS_KEY = 'tripmate_dismissed_notifications_v1';

function readDismissedNotificationKeys(): string[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(DISMISSED_NOTIFICATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function writeDismissedNotificationKeys(keys: string[]): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(DISMISSED_NOTIFICATIONS_KEY, JSON.stringify(keys.slice(-100)));
    }
  } catch {
    // ignore storage errors
  }
}

const ShellContent: React.FC = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const { canInstall, promptInstall } = usePwaInstall();
  const { updateAvailable, clearUpdateNotification, updateServiceWorker } = usePwaUpdate();
  const { trips, addTrip } = useTrips();
  const {
    user,
    authReady,
    signingIn,
    authError,
    isOnline,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  } = useAuth();

  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [newTripOpen, setNewTripOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [conflictToast, setConflictToast] = useState<CollabConflictToastEvent | null>(null);
  const [conflictUndoing, setConflictUndoing] = useState(false);
  const [topBlurProgress, setTopBlurProgress] = useState(0);
  const [dismissedNotifKeys, setDismissedNotifKeys] = useState<string[]>(() =>
    readDismissedNotificationKeys()
  );
  const [offlineNotifDismissed, setOfflineNotifDismissed] = useState(false);

  const syncStatus = useSyncStatus();
  const appLockConfig = useAppLockConfig();
  useDisplayPreferences();

  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const bellContainerRef = useRef<HTMLDivElement | null>(null);
  const accountContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLElement | null>(null);
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  const topBlurRafRef = useRef<number | null>(null);

  const isTripDetail = /^\/trips\/[^/]+$/.test(location.pathname);
  const tripDetailId = useMemo(() => {
    const match = location.pathname.match(/^\/trips\/([^/]+)$/);
    return match ? Number(match[1]) : undefined;
  }, [location.pathname]);
  const activeTripName = useMemo(() => {
    if (!tripDetailId || Number.isNaN(tripDetailId)) return '';
    return trips.find((t) => t.id === tripDetailId)?.name ?? '';
  }, [trips, tripDetailId]);
  const isMapPage =
    location.pathname === '/map' || location.pathname.startsWith('/map/');
  const isFullBleedHero = isTripDetail || isMapPage;
  const fallbackBackPath = getFallbackBackPath(location.pathname);
  const pageTitle = getPageTitle(location.pathname);

  useEffect(() => {
    return subscribeCollabConflicts((event) => {
      setConflictToast(event);
    });
  }, []);

  useEffect(() => {
    setSearchFocused(false);
    setBellOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  // Handle manifest shortcut actions (/?action=new-trip, /?action=add-expense)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get('action');
    if (!action) return;

    if (action === 'new-trip') {
      params.delete('action');
      const nextSearch = params.toString();
      setNewTripOpen(true);
      navigate(`${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`, {
        replace: true,
      });
    } else if (action === 'add-expense' && !location.pathname.startsWith('/budget')) {
      navigate('/budget?action=add-expense', { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

  useEffect(() => {
    const scrollEl = scrollContainerRef.current;
    if (!scrollEl) return;

    const routeKey = location.key || location.pathname;
    const savedTop =
      navigationType === 'POP'
        ? scrollPositionsRef.current.get(routeKey) ??
          scrollPositionsRef.current.get(location.pathname) ??
          0
        : 0;

    let cancelled = false;
    const applyScrollTop = () => {
      if (cancelled) return;
      scrollEl.scrollTop = savedTop;
    };

    applyScrollTop();
    // Retry briefly on POP so async/lazy content heights settle before restoring scroll
    const rafId =
      savedTop > 0 ? window.requestAnimationFrame(applyScrollTop) : null;
    const timerId =
      savedTop > 0 ? window.setTimeout(applyScrollTop, 120) : null;

    const syncTopBlur = () => {
      topBlurRafRef.current = null;
      const y = Math.max(0, scrollEl.scrollTop);
      scrollPositionsRef.current.set(routeKey, y);
      scrollPositionsRef.current.set(location.pathname, y);
      const next = Math.round(Math.min(1, y / 48) * 100) / 100;
      setTopBlurProgress((prev) => (prev === next ? prev : next));
    };

    syncTopBlur();

    const handleScroll = () => {
      if (topBlurRafRef.current !== null) return;
      topBlurRafRef.current = window.requestAnimationFrame(syncTopBlur);
    };

    scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelled = true;
      scrollPositionsRef.current.set(routeKey, Math.max(0, scrollEl.scrollTop));
      scrollPositionsRef.current.set(location.pathname, Math.max(0, scrollEl.scrollTop));
      scrollEl.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
      if (topBlurRafRef.current !== null) {
        window.cancelAnimationFrame(topBlurRafRef.current);
        topBlurRafRef.current = null;
      }
    };
  }, [location.pathname, location.key, navigationType]);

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

  useEffect(() => {
    if (isOnline) {
      setOfflineNotifDismissed(false);
    }
  }, [isOnline]);

  const upcomingTrips = useMemo(() => {
    const today = getLocalISODate(0);
    return trips
      .filter((t) => (t.endDate || t.startDate) >= today)
      .slice()
      .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''))
      .slice(0, 3);
  }, [trips]);

  const getTripNotifKey = (trip: (typeof upcomingTrips)[number]) =>
    `trip:${trip.id ?? trip.name}:${trip.startDate ?? ''}`;

  const visibleUpcomingTrips = useMemo(
    () => upcomingTrips.filter((t) => !dismissedNotifKeys.includes(getTripNotifKey(t))),
    [upcomingTrips, dismissedNotifKeys]
  );

  const showOfflineAlert = !isOnline && !offlineNotifDismissed;
  const totalNotifications =
    (updateAvailable ? 1 : 0) + (showOfflineAlert ? 1 : 0) + visibleUpcomingTrips.length;
  const hasBellNotification = updateAvailable || showOfflineAlert;

  const dismissNotificationKey = (key: string) => {
    setDismissedNotifKeys((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      writeDismissedNotificationKeys(next);
      return next;
    });
  };

  const handleClearAllNotifications = () => {
    if (updateAvailable) {
      clearUpdateNotification();
    }
    if (!isOnline) {
      setOfflineNotifDismissed(true);
    }
    const tripKeys = visibleUpcomingTrips.map(getTripNotifKey);
    if (tripKeys.length > 0) {
      setDismissedNotifKeys((prev) => {
        const next = Array.from(new Set([...prev, ...tripKeys]));
        writeDismissedNotificationKeys(next);
        return next;
      });
    }
  };

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide') {
      setIosGuideOpen(true);
    }
  };

  const handleSignOutClick = async () => {
    setAccountOpen(false);
    await signOutUser();
    setSyncToast('Signed out. Using local device storage.');
  };

  const handleUndoConflict = async () => {
    if (!conflictToast?.onUndo || conflictUndoing) return;
    const undoFn = conflictToast.onUndo;
    setConflictUndoing(true);
    try {
      await undoFn();
      setConflictToast(null);
      setSyncToast('Restored your changes');
    } catch {
      setSyncToast('Could not restore previous changes.');
    } finally {
      setConflictUndoing(false);
    }
  };

  const handleBack = () => {
    if (!fallbackBackPath) return;
    if (location.pathname.startsWith('/settings/')) {
      navigateWithTransition(() => flushSync(() => navigate('/settings')), true);
      return;
    }
    const historyIdx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof historyIdx === 'number' && historyIdx > 0) {
      navigateWithTransition(() => flushSync(() => navigate(-1)), true);
    } else {
      navigateWithTransition(() => flushSync(() => navigate(fallbackBackPath)), true);
    }
  };

  const handleCreateTripFromShell = async (data: NewTrip) => {
    const id = await addTrip(data);
    setNewTripOpen(false);
    navigateWithTransition(() => flushSync(() => navigate(`/trips/${id}`)), false);
  };

  const handleRootTabSelect = (path: string) => {
    const isAndroidOrCompact =
      typeof window !== 'undefined' &&
      (/Android/i.test(navigator.userAgent) ||
        window.matchMedia('(max-width: 1100px)').matches);
    navigateWithTransition(
      () => flushSync(() => navigate(path, isAndroidOrCompact ? { replace: true } : undefined)),
      false
    );
  };

  return (
    <div id="app">
      <div
        id="tripmate-shell"
        className={[
          'w-full h-full min-h-0 flex-1 bg-[var(--bg)] text-[var(--ct)] flex flex-col max-w-[1680px] mx-auto',
          'min-[700px]:flex-row min-[700px]:gap-5 min-[1101px]:gap-[28px]',
          'min-[700px]:pt-[max(20px,env(safe-area-inset-top))] min-[700px]:pb-[max(20px,env(safe-area-inset-bottom))] min-[700px]:pl-[max(20px,env(safe-area-inset-left))] min-[700px]:pr-[max(20px,env(safe-area-inset-right))]',
          'min-[1101px]:pt-[max(28px,env(safe-area-inset-top))] min-[1101px]:pb-[max(28px,env(safe-area-inset-bottom))] min-[1101px]:pl-[max(28px,env(safe-area-inset-left))] min-[1101px]:pr-[max(28px,env(safe-area-inset-right))]',
        ].join(' ')}
      >
      <PwaUpdatePrompt />

      {/* CON-02 Tablet (700-1100px): 88px rail (EL-12) */}
      <div className="hidden min-[700px]:flex min-[1101px]:hidden relative z-30 h-full min-h-0 shrink-0">
        <EL12Rail
          items={NAV_ITEMS}
          activePath={location.pathname}
          onSelect={handleRootTabSelect}
          onNewTrip={() => setNewTripOpen(true)}
        />
      </div>

      {/* CON-03 Desktop (> 1100px): 240px sidebar (EL-12) */}
      <div className="hidden min-[1101px]:flex relative z-30 h-full min-h-0 shrink-0">
        <EL12Sidebar
          items={NAV_ITEMS}
          activePath={location.pathname}
          onSelect={handleRootTabSelect}
          onNewTrip={() => setNewTripOpen(true)}
        />
      </div>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col relative">
        {/* Subtle Overlay Status Bar Scrim on Full-Bleed Mobile Screens (Map / Trip Detail) */}
        {isFullBleedHero && (
          <div
            aria-hidden="true"
            style={{
              opacity: Math.max(0, 1 - topBlurProgress),
              background: isTripDetail
                ? 'linear-gradient(180deg, rgba(0, 0, 0, 0.24) 0%, rgba(0, 0, 0, 0.06) 58%, transparent 100%)'
                : 'linear-gradient(180deg, color-mix(in srgb, var(--bg) 52%, transparent) 0%, color-mix(in srgb, var(--bg) 18%, transparent) 62%, transparent 100%)',
            }}
            className="pointer-events-none fixed inset-x-0 top-0 z-20 min-[700px]:hidden h-[max(44px,calc(env(safe-area-inset-top)+24px))]"
          />
        )}

        {/* Progressive Liquid Glass Top Scroll Blur on Full-Bleed Mobile Screens */}
        {isFullBleedHero && (
          <div
            aria-hidden="true"
            style={{
              opacity: topBlurProgress > 0.01 ? 1 : 0,
              transition: 'opacity 160ms ease',
            }}
            className="pointer-events-none fixed inset-x-0 top-0 z-20 min-[700px]:hidden h-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+28px)]"
          >
            <div
              className="absolute inset-0"
              style={{
                backdropFilter: `blur(${(14 * topBlurProgress).toFixed(2)}px) saturate(${(1 + 0.55 * topBlurProgress).toFixed(2)})`,
                WebkitBackdropFilter: `blur(${(14 * topBlurProgress).toFixed(2)}px) saturate(${(1 + 0.55 * topBlurProgress).toFixed(2)})`,
                maskImage:
                  'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.88) 48%, rgba(0,0,0,0.38) 78%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.88) 48%, rgba(0,0,0,0.38) 78%, rgba(0,0,0,0) 100%)',
              }}
            />
            <div
              className="absolute inset-x-0 top-0 h-[76%]"
              style={{
                backdropFilter: `blur(calc(var(--blur-bar) * ${topBlurProgress.toFixed(3)})) saturate(${(1 + 0.75 * topBlurProgress).toFixed(2)})`,
                WebkitBackdropFilter: `blur(calc(var(--blur-bar) * ${topBlurProgress.toFixed(3)})) saturate(${(1 + 0.75 * topBlurProgress).toFixed(2)})`,
                maskImage:
                  'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.82) 52%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.82) 52%, rgba(0,0,0,0) 100%)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                opacity: topBlurProgress,
                background:
                  'linear-gradient(180deg, color-mix(in srgb, var(--bg) 76%, transparent) 0%, color-mix(in srgb, var(--bg) 48%, transparent) 54%, color-mix(in srgb, var(--bg) 16%, transparent) 80%, transparent 100%)',
              }}
            />
          </div>
        )}

        {/* Top Bar (.topbar height --h-topbar; overlays hero/map on phone, solid --bg elsewhere) */}
        <header
          className={[
            'topbar shrink-0 z-30 flex items-center justify-between gap-3',
            isFullBleedHero
              ? 'topbar--overlay max-[699px]:fixed max-[699px]:inset-x-0 max-[699px]:top-0 max-[699px]:pointer-events-none max-[699px]:pb-2.5 min-[700px]:relative'
              : 'relative max-[699px]:pb-2',
            'min-[700px]:relative',
          ].join(' ')}
        >
          {/* Left Zone: Back button + Collapsing Top Bar Title / Large Title (>=700px) */}
          <div
            className={[
              'flex items-center gap-3 min-w-0',
              fallbackBackPath ? 'max-[699px]:pointer-events-auto' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {fallbackBackPath && (
              <div className={location.pathname.startsWith('/settings/') ? 'min-[700px]:hidden' : ''}>
                <EL08IconButton
                  variant="glass"
                  aria-label="Back"
                  onClick={handleBack}
                >
                  <ChevronLeft size={20} strokeWidth={2} />
                </EL08IconButton>
              </div>
            )}

            {isTripDetail ? (
              activeTripName ? (
                <span
                  aria-hidden={topBlurProgress < 0.25}
                  style={{
                    opacity: topBlurProgress,
                    transform: `translateY(${((1 - topBlurProgress) * 5).toFixed(2)}px)`,
                    transition: 'opacity 160ms ease, transform 180ms var(--ease-decel)',
                  }}
                  className="label text-[var(--ct)] truncate pointer-events-none"
                >
                  {activeTripName}
                </span>
              ) : null
            ) : (
              <>
                {fallbackBackPath ? (
                  <h1 className="label text-[var(--ct)] truncate">{pageTitle}</h1>
                ) : (
                  <>
                    {/* Phone (<700px): compact topbar title fades in as large title collapses */}
                    <span
                      aria-hidden={topBlurProgress < 0.35}
                      style={{
                        opacity: topBlurProgress,
                        transform: `translateY(${((1 - topBlurProgress) * 6).toFixed(2)}px)`,
                        transition: 'opacity 140ms ease, transform 180ms var(--ease-decel)',
                      }}
                      className="min-[700px]:hidden label text-[var(--ct)] truncate pointer-events-none"
                    >
                      {pageTitle}
                    </span>

                    {/* Tablet & Desktop (>=700px): large title 32/38 w800 at top left */}
                    <h1 className="hidden min-[700px]:block large-title text-[var(--ct)] truncate">
                      {pageTitle}
                    </h1>
                  </>
                )}
              </>
            )}
          </div>

          {/* Right Zone: COL-08 Sync Chip, Install, Search (EL-03 .search), Bell, Profile */}
          <div className="flex items-center gap-2.5 shrink-0 max-[699px]:pointer-events-auto">
            {(() => {
              const isSyncOffline = syncStatus.state === 'offline';
              const isSyncActive = Boolean(user) && !isSyncOffline;
              const isSyncingNow = isSyncActive && syncStatus.state === 'syncing';
              const syncLabel = !user
                ? isSyncOffline
                  ? `Sync status: ${syncStatus.label}`
                  : 'Cloud sync inactive'
                : `Sync status: ${syncStatus.label}`;

              return (
                <span
                  role="status"
                  aria-label={syncLabel}
                  title={syncLabel}
                  className={[
                    'w-7 h-7 rounded-full shrink-0 inline-flex items-center justify-center transition-colors',
                    isSyncActive
                      ? 'bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-400 shadow-[inset_0_0_0_1px_rgba(22,163,74,0.32)] dark:shadow-[inset_0_0_0_1px_rgba(74,222,128,0.32)]'
                      : 'bg-[var(--surface)] text-[var(--ct3)] shadow-[inset_0_0_0_1px_var(--field-border)]',
                  ].join(' ')}
                >
                  {isSyncOffline ? (
                    <CloudOff size={14} strokeWidth={2.2} />
                  ) : !user ? (
                    <Cloud size={14} strokeWidth={2.2} />
                  ) : isSyncingNow ? (
                    <RefreshCw size={14} strokeWidth={2.2} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={14} strokeWidth={2.2} />
                  )}
                </span>
              );
            })()}

            {canInstall && (
              <EL01Button
                variant="glass"
                size="sm"
                startIcon={<Download size={15} strokeWidth={2} />}
                onClick={handleInstallClick}
                className="only-browser hidden sm:inline-flex"
              >
                Install
              </EL01Button>
            )}

            {/* Tablet & Desktop Search (EL-03 .search.glass.g-bar: 170px tablet / 280px desktop) */}
            <div
              ref={searchContainerRef}
              className="relative hidden min-[700px]:block w-[170px] min-[900px]:w-[220px] min-[1101px]:w-[280px]"
            >
              <EL03Input
                variant="search"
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
                leadingIcon={<Search size={16} strokeWidth={2} />}
                trailingElement={
                  searchQuery ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                      className="touch-target-44 inline-flex items-center justify-center w-8 h-8 -mr-1.5 rounded-full bg-transparent border-0 text-[var(--ct2)] hover:text-[var(--ct)] cursor-pointer"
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
                className="!p-2 !gap-1"
              >
                {matchingTrips.length === 0 ? (
                  <div className="!h-auto !py-2.5 !px-3 caption">
                    No trips matching &ldquo;{searchQuery.trim()}&rdquo;
                  </div>
                ) : (
                  matchingTrips.map((trip) => (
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
                      className="!h-auto !py-2 !px-3 !rounded-[14px] flex !flex-col !items-start !gap-0.5 w-full text-left bg-transparent border-0 text-[var(--ct)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
                    >
                      <span className="text-[13px] font-bold text-[var(--ct)] truncate w-full">
                        {trip.name}
                      </span>
                      <span className="caption truncate w-full">
                        {trip.destination} · {formatDatePreference(trip.startDate)}
                      </span>
                    </button>
                  ))
                )}
              </GlassMenuPortal>
            </div>

            {/* Bell Notifications Popover (EL-08 IconButton) */}
            <div ref={bellContainerRef} className="relative">
              <EL08IconButton
                variant="glass"
                aria-label="Notifications and alerts"
                aria-expanded={bellOpen}
                badge={hasBellNotification}
                onClick={() => {
                  setBellOpen((prev) => !prev);
                  setAccountOpen(false);
                }}
              >
                <Bell size={18} strokeWidth={2} />
              </EL08IconButton>

              <GlassMenuPortal
                open={bellOpen}
                anchorRef={bellContainerRef}
                onClose={() => setBellOpen(false)}
                align="right"
                width={288}
                maxHeight={360}
                ariaLabel="Notifications and alerts"
                className="!p-3 !gap-2"
              >
                <div className="!h-auto !py-0.5 !px-2 !rounded-none flex items-center justify-between !gap-2 w-full">
                  <span className="caption font-bold uppercase tracking-wide">
                    Activity &amp; Status
                  </span>
                  <div className="flex items-center gap-0.5 -mr-1.5 shrink-0">
                    {totalNotifications > 0 && (
                      <button
                        type="button"
                        aria-label="Clear all notifications"
                        title="Clear all notifications"
                        onClick={handleClearAllNotifications}
                        className="touch-target-44 inline-flex items-center justify-center w-8 h-8 rounded-full text-[var(--ct2)] hover:text-[var(--danger)] hover:bg-[var(--surface)] bg-transparent border-0 transition-colors cursor-pointer"
                      >
                        <Trash2 size={15} strokeWidth={2} />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label="Close notifications"
                      onClick={() => setBellOpen(false)}
                      className="touch-target-44 inline-flex items-center justify-center px-2.5 h-8 rounded-[var(--r-pill)] text-[12px] font-bold text-[var(--accent)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer shrink-0"
                    >
                      Close
                    </button>
                  </div>
                </div>

                {updateAvailable && (
                  <SwipeableNotificationItem onDismiss={clearUpdateNotification}>
                    <div className="!h-auto !p-3 !rounded-[var(--r-field)] card flex items-center justify-between !gap-2.5 w-full">
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-bold text-[var(--ct)]">
                          App update ready
                        </div>
                        <div className="caption leading-snug">
                          Reload to apply the latest version
                        </div>
                      </div>
                      <EL01Button
                        variant="primary"
                        size="sm"
                        startIcon={<RefreshCw size={13} strokeWidth={2} />}
                        onClick={() => updateServiceWorker(true)}
                      >
                        Update
                      </EL01Button>
                    </div>
                  </SwipeableNotificationItem>
                )}

                {showOfflineAlert && (
                  <SwipeableNotificationItem onDismiss={() => setOfflineNotifDismissed(true)}>
                    <div className="!h-auto !p-3 !rounded-[var(--r-field)] card flex items-center !gap-2.5 w-full">
                      <EL14IconTile style={{ background: '#F2A33A', color: '#12151F' }}>
                        <CloudOff size={15} strokeWidth={2} />
                      </EL14IconTile>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-bold text-[var(--ct)]">
                          Offline mode
                        </div>
                        <div className="caption leading-snug">
                          Changes stay saved on this device
                        </div>
                      </div>
                    </div>
                  </SwipeableNotificationItem>
                )}

                {visibleUpcomingTrips.length > 0 ? (
                  <div className="!h-auto !p-0 !rounded-none flex !flex-col !items-stretch !gap-1 w-full">
                    <span className="caption font-bold uppercase tracking-wide px-2 pt-0.5">
                      Upcoming Trips
                    </span>
                    {visibleUpcomingTrips.map((trip) => {
                      const notifKey = getTripNotifKey(trip);
                      return (
                        <SwipeableNotificationItem
                          key={notifKey}
                          onDismiss={() => dismissNotificationKey(notifKey)}
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              if (trip.id !== undefined) {
                                navigate(`/trips/${trip.id}`);
                                setBellOpen(false);
                              }
                            }}
                            className="flex items-center gap-2.5 w-full min-h-[52px] py-1.5 px-2 rounded-[14px] text-left bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer"
                          >
                            <EL14IconTile>
                              <Calendar size={14} strokeWidth={2} />
                            </EL14IconTile>
                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] font-bold text-[var(--ct)] truncate">
                                {trip.name}
                              </div>
                              <div className="caption truncate">
                                {trip.destination} · {formatDatePreference(trip.startDate)}
                              </div>
                            </div>
                          </button>
                        </SwipeableNotificationItem>
                      );
                    })}
                  </div>
                ) : (
                  !updateAvailable &&
                  !showOfflineAlert && (
                    <div className="!h-auto !py-4 !px-2 !rounded-none w-full justify-center text-center caption">
                      No upcoming alerts.
                    </div>
                  )
                )}

                {totalNotifications > 0 && (
                  <div className="caption text-center opacity-70 !h-auto !py-0 !px-2 !rounded-none w-full">
                    Swipe an item left or right to clear
                  </div>
                )}

                <div className="!h-[1px] !p-0 !rounded-none divider w-full" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setBellOpen(false);
                    navigate('/settings/reminders');
                  }}
                  className="flex items-center !gap-2.5 w-full !h-[var(--h-btn)] !px-2 !rounded-[14px] text-left text-[13px] font-bold text-[var(--accent)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer"
                >
                  <Bell size={15} strokeWidth={2} className="shrink-0" />
                  <span>Reminder settings</span>
                </button>

                {appLockConfig.enabled && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setBellOpen(false);
                      triggerAppLockNow();
                    }}
                    className="flex items-center !gap-2.5 w-full !h-[var(--h-btn)] !px-2 !rounded-[14px] text-left text-[13px] font-bold text-[var(--ct)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer"
                  >
                    <Lock size={15} strokeWidth={2} className="shrink-0 text-[var(--accent)]" />
                    <span>Lock App Now</span>
                  </button>
                )}
              </GlassMenuPortal>
            </div>

            {/* Profile / Auth Button (EL-08 IconButton) */}
            {authReady && !user && (
              <EL08IconButton
                variant="glass"
                aria-label="Sign in with Google"
                title="Sign in with Google"
                disabled={signingIn}
                onClick={signInWithGoogle}
              >
                {signingIn ? (
                  <RefreshCw size={18} strokeWidth={2} className="animate-spin" />
                ) : (
                  <User size={18} strokeWidth={2} />
                )}
              </EL08IconButton>
            )}

            {user && (
              <div ref={accountContainerRef} className="relative">
                <EL08IconButton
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
                        backgroundColor: 'var(--accent)',
                        color: 'var(--on-accent)',
                      }}
                    >
                      {(user.displayName || user.email || 'T')[0].toUpperCase()}
                    </span>
                  )}
                </EL08IconButton>

                <GlassMenuPortal
                  open={accountOpen}
                  anchorRef={accountContainerRef}
                  onClose={() => setAccountOpen(false)}
                  align="right"
                  width={236}
                  maxHeight={240}
                  ariaLabel="Account menu"
                  className="!p-3 !gap-2"
                >
                  <div className="!h-auto !py-1 !px-2 !rounded-none flex !flex-col !items-start !gap-0.5 min-w-0 w-full">
                    <div className="text-[13px] font-bold text-[var(--ct)] truncate w-full">
                      {user.displayName || 'Tripmate Account'}
                    </div>
                    <div className="caption truncate w-full">{user.email}</div>
                    <div className="pt-1.5">
                      <EL02Chip
                        tone="success"
                        icon={<Cloud size={12} strokeWidth={2} />}
                        label="Cloud Sync Active"
                      />
                    </div>
                  </div>

                  <div className="!h-[1px] !p-0 !rounded-none divider w-full" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOutClick}
                    className="flex items-center !gap-2.5 w-full !h-[var(--h-btn)] !px-2 !rounded-[14px] text-left text-[13px] font-bold text-[var(--danger)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer"
                  >
                    <LogOut size={15} strokeWidth={2} className="shrink-0" />
                    <span>Sign out</span>
                  </button>
                </GlassMenuPortal>
              </div>
            )}
          </div>
          {/* Progressive Liquid Glass Scroll Blur Edge under Title Bar (all screens) */}
          <div
            aria-hidden="true"
            style={{
              opacity: topBlurProgress > 0.01 ? 1 : 0,
              transition: 'opacity 160ms ease',
            }}
            className={[
              'pointer-events-none absolute inset-x-0 min-[700px]:-inset-x-3 top-full h-11 z-20',
              isFullBleedHero ? 'hidden min-[700px]:block' : 'block',
            ].join(' ')}
          >
            <div
              className="absolute inset-0"
              style={{
                backdropFilter: `blur(${(14 * topBlurProgress).toFixed(2)}px) saturate(${(1 + 0.55 * topBlurProgress).toFixed(2)})`,
                WebkitBackdropFilter: `blur(${(14 * topBlurProgress).toFixed(2)}px) saturate(${(1 + 0.55 * topBlurProgress).toFixed(2)})`,
                maskImage:
                  'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.82) 48%, rgba(0,0,0,0.28) 80%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.82) 48%, rgba(0,0,0,0.28) 80%, rgba(0,0,0,0) 100%)',
              }}
            />
            <div
              className="absolute inset-x-0 top-0 h-[72%]"
              style={{
                backdropFilter: `blur(calc(var(--blur-bar) * ${topBlurProgress.toFixed(3)})) saturate(${(1 + 0.75 * topBlurProgress).toFixed(2)})`,
                WebkitBackdropFilter: `blur(calc(var(--blur-bar) * ${topBlurProgress.toFixed(3)})) saturate(${(1 + 0.75 * topBlurProgress).toFixed(2)})`,
                maskImage:
                  'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.82) 52%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.82) 52%, rgba(0,0,0,0) 100%)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                opacity: topBlurProgress,
                background:
                  'linear-gradient(180deg, color-mix(in srgb, var(--bg) 78%, transparent) 0%, color-mix(in srgb, var(--bg) 36%, transparent) 58%, transparent 100%)',
              }}
            />
          </div>
        </header>

        {/* Main Scrollable Screen Container (.scroll) */}
        <main
          id="app-scroll"
          ref={scrollContainerRef}
          className={[
            'scroll flex-1 min-w-0 min-h-0 flex flex-col w-full',
            isMapPage
              ? 'scroll--map'
              : isTripDetail
                ? 'scroll--hero'
                : 'max-[699px]:pt-1',
          ].join(' ')}
        >
          {/* Phone (<700px): Collapsing Large Title (32/38 w800) for root screens */}
          {!isTripDetail && !isMapPage && !fallbackBackPath && (
            <div
              className="min-[700px]:hidden pb-2.5"
              style={{
                opacity: Math.max(0, 1 - topBlurProgress * 1.15),
                transform: `translateY(${(-8 * topBlurProgress).toFixed(2)}px) scale(${(1 - 0.06 * topBlurProgress).toFixed(3)})`,
                transformOrigin: 'left center',
                transition: 'opacity 140ms ease, transform 180ms var(--ease-decel)',
              }}
            >
              <h1 className="large-title text-[var(--ct)] truncate">{pageTitle}</h1>
            </div>
          )}

          {!isMapPage && !isTripDetail && !location.pathname.startsWith('/settings/backup') && (
            <>
              <IosStandaloneStorageNotice
                hasUser={Boolean(user)}
                tripCount={trips.length}
                onSignIn={() => void signInWithGoogle()}
                onRestoreBackup={() =>
                  navigateWithTransition(
                    () => flushSync(() => navigate('/settings/backup')),
                    false
                  )
                }
              />
              <InstallBanner
                onInstallClick={() => void handleInstallClick()}
                onRestoreBackup={() =>
                  navigateWithTransition(
                    () => flushSync(() => navigate('/settings/backup')),
                    false
                  )
                }
              />
            </>
          )}

          <Outlet />
        </main>
      </div>

      {/* CON-01 Phone (< 700px): Floating bottom glass pill tab bar (EL-09) */}
      <div className="min-[700px]:hidden">
        <EL09TabBar
          items={NAV_ITEMS}
          activePath={location.pathname}
          onSelect={handleRootTabSelect}
          scrollContainerRef={scrollContainerRef}
        />
      </div>

      {/* Shell New Trip Dialog */}
      <TripFormDialog
        open={newTripOpen}
        initialTrip={null}
        onClose={() => setNewTripOpen(false)}
        onSave={handleCreateTripFromShell}
      />

      <IosInstallHelpDialog
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
        onRestoreBackup={() =>
          navigateWithTransition(
            () => flushSync(() => navigate('/settings/backup')),
            false
          )
        }
      />

      <EL16Toast
        open={Boolean(conflictToast)}
        autoHideDuration={6000}
        onClose={() => {
          if (!conflictUndoing) setConflictToast(null);
        }}
        icon={<Users size={18} strokeWidth={2} style={{ color: 'var(--accent)' }} />}
        message={conflictToast?.message ?? ''}
        action={
          conflictToast?.onUndo ? (
            <EL01Button
              variant="tinted"
              size="sm"
              loading={conflictUndoing}
              onClick={() => void handleUndoConflict()}
            >
              Undo
            </EL01Button>
          ) : undefined
        }
      />

      <EL16Toast
        open={Boolean(syncToast)}
        onClose={() => setSyncToast(null)}
        icon={<Cloud size={18} strokeWidth={2} />}
        message={syncToast ?? ''}
      />

      <EL16Toast
        open={Boolean(authError)}
        onClose={clearAuthError}
        icon={<AlertCircle size={18} strokeWidth={2} style={{ color: 'var(--danger)' }} />}
        message={authError ?? ''}
      />

      </div>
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
