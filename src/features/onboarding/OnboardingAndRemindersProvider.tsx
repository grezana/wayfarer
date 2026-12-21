import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckSquare,
  ChevronRight,
  Download,
  Hotel,
  MessageSquare,
  Pencil,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  canViewTripBudget,
  db,
  useAllChecklistItems,
  useAllExpenses,
  useAllPlaces,
  useTrips,
  type Trip,
  type TripActivity,
  type TripComment,
} from '../../db';
import {
  dismissReminderKey,
  markReminderNotified,
  recordCollabNotifWatermark,
  setOnboardingCompleted,
  snoozeReminderKey,
  updateReminderPreferences,
  useOnboardingState,
  usePrivacyMode,
  useReminderPreferences,
  useReminderRuntimeState,
  type ReminderType,
} from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import { upsertUserDeviceToken } from '../../firebase/deviceTokens';
import { isMyCollabEntity, markMyCollabEntity } from '../../firebase/syncStatusStore';
import { isCapacitorNative } from '../../native/native';
import {
  checkNativePushPermission,
  getNativePlatformName,
  getStoredFcmToken,
  requestAndRegisterNativePush,
  subscribeFcmToken,
  subscribeForegroundNotification,
} from '../../native/pushNotifications';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import {
  EL01Button,
  EL02Chip,
  EL07ProgressBar,
  EL08IconButton,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
} from '../../components/glass';
import {
  exportWayfarerBackupJSON,
  runAutoBackupSnapshot,
} from '../expenses/dataTransfer';
import { formatCurrency } from '../trips/tripCovers';
import {
  buildPreviewReminder,
  dispatchLocalNotification,
  evaluateActiveReminders,
  isTripCompleted,
  type ActiveReminder,
} from '../reminders/reminderEngine';
import { OnboardingOverlay } from './OnboardingOverlay';

export type BrowserPermissionState = NotificationPermission | 'unsupported';

interface OnboardingAndRemindersContextValue {
  onboardingOpen: boolean;
  reopenOnboarding: () => void;
  openReminderPreview: (target: 'permission' | ReminderType) => void;
  requestBrowserNotifications: () => Promise<BrowserPermissionState>;
  permissionState: BrowserPermissionState;
  devicePushSynced: boolean;
}

interface ReminderSessionState {
  popupShown: boolean;
  shownKeys: string[];
}

interface CollabToastAlert {
  dedupKey: string;
  kind: 'member' | 'comment' | 'item';
  title: string;
  body: string;
  route: string;
}

const MEMORY_SESSION_FALLBACK = new Map<string, ReminderSessionState>();
const SESSION_STORAGE_PREFIX = 'tripmate_reminder_session_v1:';

function readReminderSessionState(userScope: string): ReminderSessionState {
  const key = `${SESSION_STORAGE_PREFIX}${userScope}`;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ReminderSessionState>;
        return {
          popupShown: Boolean(parsed.popupShown),
          shownKeys: Array.isArray(parsed.shownKeys)
            ? parsed.shownKeys.filter((item): item is string => typeof item === 'string')
            : [],
        };
      }
    }
  } catch {
    // Fallback to in-memory map if sessionStorage is restricted
  }
  return MEMORY_SESSION_FALLBACK.get(key) ?? { popupShown: false, shownKeys: [] };
}

function writeReminderSessionState(
  userScope: string,
  next: ReminderSessionState
): void {
  const key = `${SESSION_STORAGE_PREFIX}${userScope}`;
  MEMORY_SESSION_FALLBACK.set(key, next);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(key, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

const OnboardingAndRemindersContext =
  createContext<OnboardingAndRemindersContextValue | null>(null);

function readBrowserPermission(): BrowserPermissionState {
  if (isCapacitorNative()) {
    return 'default';
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export const OnboardingAndRemindersProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const navigate = useNavigate();
  const { user, authReady } = useAuth();
  const { defaultCurrency } = useCurrencyPreference();
  const userScope = user?.uid ?? 'local';

  const { trips, isLoading: tripsLoading } = useTrips();
  const { places, isLoading: placesLoading } = useAllPlaces(trips);
  const { expenses, isLoading: expensesLoading } = useAllExpenses(trips);
  const { checklistItems, isLoading: checklistLoading } =
    useAllChecklistItems(trips);

  const dataLoading =
    !authReady ||
    tripsLoading ||
    placesLoading ||
    expensesLoading ||
    checklistLoading;

  const { ready: onboardingReady, completed: onboardingCompleted } =
    useOnboardingState();
  const { ready: prefsReady, prefs } = useReminderPreferences();
  const { ready: runtimeReady, state: runtimeState } = useReminderRuntimeState();
  const { maskMoney } = usePrivacyMode();

  // Trigger silent periodic local auto-backup when enabled and overdue
  useEffect(() => {
    if (dataLoading || !onboardingCompleted) return;
    void runAutoBackupSnapshot();
  }, [dataLoading, onboardingCompleted, trips.length, places.length, expenses.length]);

  const [manualOnboardingOpen, setManualOnboardingOpen] = useState(false);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);
  const [activeDialogReminder, setActiveDialogReminder] =
    useState<ActiveReminder | null>(null);
  const [isPreviewReminder, setIsPreviewReminder] = useState(false);
  const [budgetToastReminder, setBudgetToastReminder] =
    useState<ActiveReminder | null>(null);
  const [exportingBackup, setExportingBackup] = useState(false);
  const [permissionState, setPermissionState] = useState<BrowserPermissionState>(
    () => readBrowserPermission()
  );
  const [fcmToken, setFcmToken] = useState<string | null>(() => getStoredFcmToken());
  const [devicePushSynced, setDevicePushSynced] = useState(false);

  useEffect(() => {
    if (!isCapacitorNative()) return;
    let cancelled = false;
    void checkNativePushPermission().then((perm) => {
      if (!cancelled) {
        setPermissionState(perm);
      }
    });
    const unsubToken = subscribeFcmToken((token) => {
      if (!cancelled) {
        setFcmToken(token);
      }
    });
    const unsubForeground = subscribeForegroundNotification((event) => {
      if (cancelled) return;
      setCollabToastQueue((prev) => {
        if (prev.some((item) => item.dedupKey === event.id)) return prev;
        return [
          ...prev,
          {
            dedupKey: event.id,
            kind: 'item' as const,
            title: event.title,
            body: event.body,
            route: event.route ?? '/trips',
          },
        ].slice(0, 6);
      });
    });
    return () => {
      cancelled = true;
      unsubToken();
      unsubForeground();
    };
  }, []);

  // Sync native FCM token & notification opt-in preferences to users/{uid}/devices/{deviceId}
  useEffect(() => {
    if (!isCapacitorNative() || !authReady || !user?.uid || !fcmToken || !prefsReady) {
      if (!user?.uid) {
        setDevicePushSynced(false);
      }
      return;
    }
    let cancelled = false;
    void upsertUserDeviceToken({
      uid: user.uid,
      token: fcmToken,
      platform: getNativePlatformName(),
      prefs: {
        enabled: permissionState === 'granted' && prefs.masterEnabled,
        collabNewMember: prefs.collabNewMember,
        collabCommentOnMyStop: prefs.collabCommentOnMyStop,
        collabChangesToMyItems: prefs.collabChangesToMyItems,
      },
    })
      .then((ok) => {
        if (!cancelled) {
          setDevicePushSynced(ok);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDevicePushSynced(false);
        }
        console.error('Failed to sync device push token:', err);
      });
    return () => {
      cancelled = true;
    };
  }, [
    authReady,
    user?.uid,
    fcmToken,
    prefsReady,
    permissionState,
    prefs.masterEnabled,
    prefs.collabNewMember,
    prefs.collabCommentOnMyStop,
    prefs.collabChangesToMyItems,
  ]);

  const [sessionState, setSessionState] = useState<ReminderSessionState>(() =>
    readReminderSessionState('local')
  );
  const [sessionReadyForScope, setSessionReadyForScope] = useState<string | null>(
    null
  );
  const [collabToastQueue, setCollabToastQueue] = useState<CollabToastAlert[]>([]);
  const activeCollabToast = collabToastQueue[0] ?? null;

  const anyCollabOptIn =
    prefs.collabNewMember ||
    prefs.collabCommentOnMyStop ||
    prefs.collabChangesToMyItems;

  const liveActivity = useLiveQuery(async () => {
    if (!user || !prefs.masterEnabled || !anyCollabOptIn) return [] as TripActivity[];
    const rows = await db.tripActivity.toArray();
    return rows.filter((a) => !a.deleted);
  }, [user?.uid, prefs.masterEnabled, anyCollabOptIn]);

  const liveComments = useLiveQuery(async () => {
    if (!user || !prefs.masterEnabled || !prefs.collabCommentOnMyStop) {
      return [] as TripComment[];
    }
    const rows = await db.tripComments.toArray();
    return rows.filter((c) => !c.deleted && c.targetType === 'stop');
  }, [user?.uid, prefs.masterEnabled, prefs.collabCommentOnMyStop]);

  // Sync per-user session reminder tracking whenever user scope resolves/changes
  useEffect(() => {
    if (!authReady) return;
    setSessionState(readReminderSessionState(userScope));
    setSessionReadyForScope(userScope);
    setActiveDialogReminder(null);
    setIsPreviewReminder(false);
    setBudgetToastReminder(null);
  }, [authReady, userScope]);

  const showFirstRunOnboarding = onboardingReady && !onboardingCompleted;
  const onboardingOpen = manualOnboardingOpen || showFirstRunOnboarding;

  const activeReminders = useMemo(() => {
    if (
      dataLoading ||
      !onboardingCompleted ||
      !prefsReady ||
      !runtimeReady
    ) {
      return [];
    }
    return evaluateActiveReminders({
      trips,
      places,
      expenses,
      checklistItems,
      prefs,
      state: runtimeState,
      defaultCurrency,
    });
  }, [
    dataLoading,
    onboardingCompleted,
    prefsReady,
    runtimeReady,
    trips,
    places,
    expenses,
    checklistItems,
    prefs,
    runtimeState,
    defaultCurrency,
  ]);

  const closeReminderDialog = useCallback(() => {
    setActiveDialogReminder(null);
    setIsPreviewReminder(false);
  }, []);

  const navigateToReminderScreen = useCallback(
    (reminder: ActiveReminder) => {
      setBudgetToastReminder(null);
      closeReminderDialog();

      if (reminder.type === 'checkin') {
        if (reminder.trip.id !== undefined) {
          navigate(`/trips/${reminder.trip.id}?day=${reminder.day}`);
        } else {
          navigate('/trips');
        }
        return;
      }

      if (reminder.type === 'packing') {
        if (reminder.trip.id !== undefined) {
          navigate(`/trips/${reminder.trip.id}?tab=packing`);
        } else {
          navigate('/trips');
        }
        return;
      }

      if (reminder.type === 'budget') {
        if (reminder.trip.id !== undefined) {
          navigate(`/budget?tripId=${reminder.trip.id}`);
        } else {
          navigate('/budget');
        }
        return;
      }

      if (reminder.type === 'backup') {
        navigate('/settings/backup');
      }
    },
    [closeReminderDialog, navigate]
  );

  const requestBrowserNotifications =
    useCallback(async (): Promise<BrowserPermissionState> => {
      if (isCapacitorNative()) {
        const result = await requestAndRegisterNativePush();
        setPermissionState(result);
        return result;
      }
      if (typeof window === 'undefined' || !('Notification' in window)) {
        setPermissionState('unsupported');
        return 'unsupported';
      }
      try {
        const result = await Notification.requestPermission();
        setPermissionState(result);
        return result;
      } catch {
        const current = readBrowserPermission();
        setPermissionState(current);
        return current;
      }
    }, []);

  const handleOnboardingComplete = useCallback(async () => {
    const wasManual = manualOnboardingOpen && onboardingCompleted;
    setManualOnboardingOpen(false);
    await setOnboardingCompleted(true);

    if (!wasManual && prefsReady && !prefs.permissionPromptShown) {
      setPermissionDialogOpen(true);
    }
  }, [manualOnboardingOpen, onboardingCompleted, prefsReady, prefs.permissionPromptShown]);

  // Trigger first-launch RMD-01 if onboarding is already completed but prompt hasn't been shown
  useEffect(() => {
    if (
      authReady &&
      onboardingReady &&
      onboardingCompleted &&
      !onboardingOpen &&
      prefsReady &&
      !prefs.permissionPromptShown &&
      !permissionDialogOpen
    ) {
      setPermissionDialogOpen(true);
    }
  }, [
    authReady,
    onboardingReady,
    onboardingCompleted,
    onboardingOpen,
    prefsReady,
    prefs.permissionPromptShown,
    permissionDialogOpen,
  ]);

  // Automatically close an open live reminder if its target trip was deleted or marked completed
  useEffect(() => {
    if (!activeDialogReminder || isPreviewReminder || dataLoading) return;

    if (activeDialogReminder.type === 'backup') {
      const hasActiveTrips = trips.some(
        (t) => t.id !== undefined && !isTripCompleted(t)
      );
      if (!hasActiveTrips) {
        closeReminderDialog();
      }
      return;
    }

    const tripId = activeDialogReminder.trip.id;
    const hostTrip =
      tripId !== undefined ? trips.find((t) => t.id === tripId) : undefined;
    if (!hostTrip || isTripCompleted(hostTrip)) {
      closeReminderDialog();
    }
  }, [activeDialogReminder, isPreviewReminder, dataLoading, trips, closeReminderDialog]);

  // Fire browser notifications once per dedupKey & show reminder popup at most ONCE per user session
  useEffect(() => {
    if (
      dataLoading ||
      sessionReadyForScope !== userScope ||
      !onboardingReady ||
      !onboardingCompleted ||
      onboardingOpen ||
      !prefsReady ||
      !prefs.permissionPromptShown ||
      permissionDialogOpen ||
      !runtimeReady ||
      activeReminders.length === 0
    ) {
      return;
    }

    // Dispatch browser notifications once per dedupKey when permission is granted
    if (permissionState === 'granted' && prefs.masterEnabled) {
      activeReminders.forEach((reminder) => {
        if (!runtimeState.notifiedKeys[reminder.dedupKey]) {
          let body = '';
          let targetUrl = '/';
          if (reminder.type === 'checkin') {
            body = `${reminder.hotelName} · ${reminder.trip.name}`;
            targetUrl = reminder.trip.id !== undefined ? `/trips/${reminder.trip.id}?day=${reminder.day}` : '/trips';
          } else if (reminder.type === 'packing') {
            body = `${reminder.unpackedCount} items still unpacked for ${reminder.trip.name}`;
            targetUrl = reminder.trip.id !== undefined ? `/trips/${reminder.trip.id}?tab=packing` : '/trips';
          } else if (reminder.type === 'budget') {
            body = `${reminder.pctUsed}% of ${reminder.trip.name} budget used (${reminder.perDayAmountFormatted}/day left)`;
            targetUrl = reminder.trip.id !== undefined ? `/budget?tripId=${reminder.trip.id}` : '/budget';
          } else {
            body = `${reminder.tripCount} active ${
              reminder.tripCount === 1 ? 'trip' : 'trips'
            } stored · ${reminder.lastBackupText}`;
            targetUrl = '/settings/backup';
          }
          void dispatchLocalNotification(
            reminder.title,
            body,
            reminder.dedupKey,
            () => navigateToReminderScreen(reminder),
            targetUrl
          );
          void markReminderNotified(reminder.dedupKey);
        }
      });
    }

    // Strictly show at most ONE in-app reminder pop-up per user session
    if (!sessionState.popupShown && !activeDialogReminder) {
      const shownSet = new Set(sessionState.shownKeys);
      const nextToShow = activeReminders.find((r) => !shownSet.has(r.dedupKey));
      if (nextToShow) {
        const nextSession: ReminderSessionState = {
          popupShown: true,
          shownKeys: [...sessionState.shownKeys, nextToShow.dedupKey],
        };
        writeReminderSessionState(userScope, nextSession);
        setSessionState(nextSession);
        setIsPreviewReminder(false);
        setActiveDialogReminder(nextToShow);
        if (nextToShow.type === 'budget') {
          setBudgetToastReminder(nextToShow);
        }
      }
    }
  }, [
    dataLoading,
    sessionReadyForScope,
    userScope,
    onboardingReady,
    onboardingCompleted,
    onboardingOpen,
    prefsReady,
    prefs.permissionPromptShown,
    prefs.masterEnabled,
    permissionDialogOpen,
    runtimeReady,
    activeReminders,
    permissionState,
    runtimeState.notifiedKeys,
    sessionState,
    activeDialogReminder,
    navigateToReminderScreen,
  ]);

  // Keep local ownership index warm across devices for shared items updated/paid by current user
  useEffect(() => {
    if (!user?.uid) return;
    const sharedIds = new Set(
      trips
        .filter((t) => Boolean(t.cloudId) && t.id !== undefined)
        .map((t) => t.id as number)
    );
    if (sharedIds.size === 0) return;

    for (const place of places) {
      if (sharedIds.has(place.tripId) && place.cloudId && place.updatedBy === user.uid) {
        markMyCollabEntity(user.uid, 'stop', place.cloudId);
      }
    }
    for (const exp of expenses) {
      if (
        sharedIds.has(exp.tripId) &&
        exp.cloudId &&
        (exp.updatedBy === user.uid || exp.paidBy === user.uid)
      ) {
        markMyCollabEntity(user.uid, 'expense', exp.cloudId);
      }
    }
    for (const item of checklistItems) {
      if (sharedIds.has(item.tripId) && item.cloudId && item.updatedBy === user.uid) {
        markMyCollabEntity(user.uid, 'packing', item.cloudId);
      }
    }
  }, [user?.uid, trips, places, expenses, checklistItems]);

  // Opt-in collaboration notifications: new member, comment on my stop, changes to my items
  useEffect(() => {
    if (
      !authReady ||
      !user?.uid ||
      !prefsReady ||
      !runtimeReady ||
      !prefs.masterEnabled ||
      !anyCollabOptIn
    ) {
      return;
    }

    const watermark = runtimeState.collabEnabledAt;
    if (watermark === null || watermark === undefined) {
      void recordCollabNotifWatermark(Date.now());
      return;
    }

    const tripById = new Map<number, Trip>();
    for (const t of trips) {
      if (t.id !== undefined && t.cloudId) {
        tripById.set(t.id, t);
      }
    }

    const placeNameByCloudId = new Map<string, string>();
    for (const p of places) {
      if (p.cloudId) placeNameByCloudId.set(p.cloudId, p.name);
    }

    const expensePaidByMe = new Set<string>();
    for (const exp of expenses) {
      if (exp.cloudId && exp.paidBy === user.uid) {
        expensePaidByMe.add(exp.cloudId);
      }
    }

    const pendingAlerts: CollabToastAlert[] = [];

    if (prefs.collabNewMember && liveActivity) {
      for (const act of liveActivity) {
        if (act.action !== 'member_joined') continue;
        if (!act.cloudId || act.actorId === user.uid) continue;
        if (act.createdAt < watermark) continue;
        const trip = tripById.get(act.tripId);
        if (!trip || trip.id === undefined) continue;

        const dedupKey = `collab:member:${act.cloudId}`;
        if (runtimeState.notifiedKeys[dedupKey]) continue;

        pendingAlerts.push({
          dedupKey,
          kind: 'member',
          title: `New member in ${trip.name}`,
          body: act.summary || `${act.actorName} joined the trip`,
          route: `/trips/${trip.id}/members`,
        });
      }
    }

    if (prefs.collabCommentOnMyStop && liveComments) {
      for (const comment of liveComments) {
        if (!comment.cloudId || !comment.targetId) continue;
        if (comment.authorId === user.uid) continue;
        if (comment.createdAt < watermark) continue;
        if (!isMyCollabEntity(user.uid, 'stop', comment.targetId)) continue;

        const trip = tripById.get(comment.tripId);
        if (!trip || trip.id === undefined) continue;

        const dedupKey = `collab:comment:${comment.cloudId}`;
        if (runtimeState.notifiedKeys[dedupKey]) continue;

        const stopName = placeNameByCloudId.get(comment.targetId) ?? 'your stop';
        pendingAlerts.push({
          dedupKey,
          kind: 'comment',
          title: `${comment.authorName} commented on ${stopName}`,
          body: comment.text.slice(0, 120),
          route: `/trips/${trip.id}`,
        });
      }
    }

    if (prefs.collabChangesToMyItems && liveActivity) {
      for (const act of liveActivity) {
        if (!act.cloudId || !act.targetId) continue;
        if (act.actorId === user.uid) continue;
        if (act.createdAt < watermark) continue;
        if (act.action === 'comment_added') continue;
        if (
          act.targetType !== 'stop' &&
          act.targetType !== 'expense' &&
          act.targetType !== 'packing'
        ) {
          continue;
        }

        const trip = tripById.get(act.tripId);
        if (!trip || trip.id === undefined) continue;
        if (act.targetType === 'expense' && !canViewTripBudget(trip, user.uid)) {
          continue;
        }

        const owned =
          isMyCollabEntity(user.uid, act.targetType, act.targetId) ||
          (act.targetType === 'expense' && expensePaidByMe.has(act.targetId));
        if (!owned) continue;

        const dedupKey = `collab:item:${act.cloudId}`;
        if (runtimeState.notifiedKeys[dedupKey]) continue;

        const route =
          act.targetType === 'expense'
            ? `/budget?tripId=${trip.id}`
            : act.targetType === 'packing'
              ? `/trips/${trip.id}?tab=packing`
              : `/trips/${trip.id}`;

        pendingAlerts.push({
          dedupKey,
          kind: 'item',
          title: `Update in ${trip.name}`,
          body: act.summary || `${act.actorName} updated your item`,
          route,
        });
      }
    }

    if (pendingAlerts.length === 0) return;

    for (const alert of pendingAlerts) {
      void markReminderNotified(alert.dedupKey);
      if (permissionState === 'granted') {
        void dispatchLocalNotification(alert.title, alert.body, alert.dedupKey, () => {
          navigate(alert.route);
        });
      }
    }

    setCollabToastQueue((prev) => {
      const existingKeys = new Set(prev.map((item) => item.dedupKey));
      const fresh = pendingAlerts.filter((item) => !existingKeys.has(item.dedupKey));
      return fresh.length > 0 ? [...prev, ...fresh].slice(0, 6) : prev;
    });
  }, [
    authReady,
    user?.uid,
    prefsReady,
    runtimeReady,
    prefs.masterEnabled,
    prefs.collabNewMember,
    prefs.collabCommentOnMyStop,
    prefs.collabChangesToMyItems,
    anyCollabOptIn,
    runtimeState.collabEnabledAt,
    runtimeState.notifiedKeys,
    trips,
    places,
    expenses,
    liveActivity,
    liveComments,
    permissionState,
    navigate,
  ]);

  const handlePermissionAllow = async () => {
    await updateReminderPreferences({
      permissionPromptShown: true,
      masterEnabled: true,
    });
    const perm = await requestBrowserNotifications();
    setPermissionDialogOpen(false);
    if (perm === 'granted') {
      if (isCapacitorNative()) {
        setCollabToastQueue((prev) => [
          ...prev,
          {
            dedupKey: `push-enabled-${Date.now()}`,
            kind: 'item',
            title: 'Tripmate notifications enabled',
            body: 'You will receive alerts for reminders and shared trip updates.',
            route: '/settings/reminders',
          },
        ]);
      } else {
        void dispatchLocalNotification(
          'Tripmate reminders enabled',
          'You will receive gentle alerts for check-ins, packing, budgets, and backups.',
          'tripmate-reminders-enabled'
        );
      }
    }
  };

  const handlePermissionDecline = () => {
    setPermissionDialogOpen(false);
    void updateReminderPreferences({
      permissionPromptShown: true,
    });
  };

  const handleSnoozeOrDismiss = (
    reminder: ActiveReminder,
    mode: 'snooze-1h' | 'snooze-12h' | 'snooze-24h' | 'dismiss'
  ) => {
    const wasPreview = isPreviewReminder;
    if (reminder.type === 'budget') {
      setBudgetToastReminder(null);
    }
    closeReminderDialog();

    if (!wasPreview) {
      if (mode === 'dismiss') {
        void dismissReminderKey(reminder.dedupKey);
      } else if (mode === 'snooze-1h') {
        void snoozeReminderKey(reminder.dedupKey, 3_600_000);
      } else if (mode === 'snooze-12h') {
        void snoozeReminderKey(reminder.dedupKey, 12 * 3_600_000);
      } else {
        void snoozeReminderKey(reminder.dedupKey, 24 * 3_600_000);
      }
    }
  };

  const handleBackupExportAction = async () => {
    setExportingBackup(true);
    try {
      await exportWayfarerBackupJSON(user?.uid);
    } finally {
      setExportingBackup(false);
      closeReminderDialog();
    }
  };

  const reopenOnboarding = useCallback(() => {
    setManualOnboardingOpen(true);
  }, []);

  const openReminderPreview = useCallback(
    (target: 'permission' | ReminderType) => {
      if (target === 'permission') {
        setPermissionDialogOpen(true);
        return;
      }
      const preview = buildPreviewReminder(
        target,
        trips,
        places,
        expenses,
        checklistItems,
        runtimeState,
        defaultCurrency,
        prefs.budgetAlertThreshold
      );
      setIsPreviewReminder(true);
      setActiveDialogReminder(preview);
      if (target === 'budget') {
        setBudgetToastReminder(preview);
      } else {
        setBudgetToastReminder(null);
      }
    },
    [
      trips,
      places,
      expenses,
      checklistItems,
      runtimeState,
      defaultCurrency,
      prefs.budgetAlertThreshold,
    ]
  );

  const contextValue = useMemo<OnboardingAndRemindersContextValue>(
    () => ({
      onboardingOpen,
      reopenOnboarding,
      openReminderPreview,
      requestBrowserNotifications,
      permissionState,
      devicePushSynced,
    }),
    [
      onboardingOpen,
      reopenOnboarding,
      openReminderPreview,
      requestBrowserNotifications,
      permissionState,
      devicePushSynced,
    ]
  );

  return (
    <OnboardingAndRemindersContext.Provider value={contextValue}>
      {children}

      {/* Onboarding (ONB-01 to ONB-04) */}
      <OnboardingOverlay
        open={onboardingOpen}
        onComplete={handleOnboardingComplete}
      />

      {/* RMD-01: Allow reminders? */}
      <EL15GlassDialog
        open={permissionDialogOpen}
        onClose={handlePermissionDecline}
        maxWidth={460}
        headerIcon={
          <EL14IconTile>
            <Bell size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title="Allow reminders?"
        subtitle="Stay ahead of flights, check-ins, packing, and trip budgets."
        footer={
          <div className="grid grid-cols-2 gap-2.5 w-full">
            <EL01Button variant="glass" fullWidth onClick={handlePermissionDecline}>
              Not now
            </EL01Button>
            <EL01Button variant="primary" fullWidth onClick={handlePermissionAllow}>
              Allow
            </EL01Button>
          </div>
        }
      >
        <div className="rounded-[var(--r-field)] bg-[var(--field)] p-4">
          <p className="text-[13.5px] font-medium text-[var(--ct2)] leading-relaxed">
            {isCapacitorNative()
              ? 'Tripmate sends gentle push and in-app alerts for upcoming check-ins, unpacked bags, budget milestones, backups, and shared trip updates. Customize them anytime in Settings > Reminders.'
              : 'Tripmate uses gentle local reminders only for upcoming check-ins, unpacked bags, 80% budget milestones, and JSON backups. Customize them anytime in Settings > Reminders.'}
          </p>
        </div>
      </EL15GlassDialog>

      {/* RMD-02 Check-in */}
      <EL15GlassDialog
        open={activeDialogReminder?.type === 'checkin'}
        onClose={() =>
          activeDialogReminder &&
          void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-1h')
        }
        maxWidth={460}
        headerIcon={
          <EL14IconTile bgColor="var(--cat-lodging, #8E6BD0)" fgColor="#FFFFFF">
            <Hotel size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title={
          activeDialogReminder?.type === 'checkin'
            ? activeDialogReminder.title
            : 'Check-in today'
        }
        subtitle={
          activeDialogReminder?.type === 'checkin'
            ? `${activeDialogReminder.trip.name} · Day ${activeDialogReminder.day}`
            : undefined
        }
        footer={
          activeDialogReminder?.type === 'checkin' && (
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <EL01Button
                variant="glass"
                fullWidth
                onClick={() =>
                  void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-1h')
                }
              >
                Snooze 1h
              </EL01Button>
              <EL01Button
                variant="primary"
                fullWidth
                onClick={() => navigateToReminderScreen(activeDialogReminder)}
              >
                Open stay
              </EL01Button>
            </div>
          )
        }
      >
        {activeDialogReminder?.type === 'checkin' && (
          <button
            type="button"
            onClick={() => navigateToReminderScreen(activeDialogReminder)}
            className="w-full text-left flex flex-col cursor-pointer group rounded-[var(--r-field)]"
          >
            <div className="rounded-[var(--r-field)] bg-[var(--field)] p-4 flex items-center gap-3.5 group-hover:bg-[var(--variant)] transition-colors">
              <EL14IconTile bgColor="var(--cat-lodging, #8E6BD0)" fgColor="#FFFFFF">
                <Hotel size={18} strokeWidth={2} />
              </EL14IconTile>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-bold text-[var(--ct)] leading-snug break-words">
                  {activeDialogReminder.hotelName}
                </div>
                <div className="text-[13px] font-medium text-[var(--ct2)] mt-0.5">
                  Check-in starts at {activeDialogReminder.time12}
                </div>
                {activeDialogReminder.address && (
                  <p className="caption mt-1 leading-snug break-words">
                    {activeDialogReminder.address}
                  </p>
                )}
              </div>
              <ChevronRight
                size={18}
                strokeWidth={2}
                className="text-[var(--ct2)] group-hover:text-[var(--accent)] shrink-0 transition-colors"
              />
            </div>
          </button>
        )}
      </EL15GlassDialog>

      {/* RMD-03 Pack tonight */}
      <EL15GlassDialog
        open={activeDialogReminder?.type === 'packing'}
        onClose={() =>
          activeDialogReminder &&
          void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-12h')
        }
        maxWidth={460}
        headerIcon={
          <EL14IconTile bgColor="var(--thm-4, #2E7D32)" fgColor="#FFFFFF">
            <CheckSquare size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title="Pack tonight"
        subtitle={
          activeDialogReminder?.type === 'packing'
            ? `${activeDialogReminder.trip.name} · ${
                activeDialogReminder.daysUntilDeparture === 0
                  ? 'Departs today'
                  : 'Departs tomorrow'
              }`
            : undefined
        }
        footer={
          activeDialogReminder?.type === 'packing' && (
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <EL01Button
                variant="glass"
                fullWidth
                onClick={() =>
                  void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-12h')
                }
              >
                Later
              </EL01Button>
              <EL01Button
                variant="primary"
                fullWidth
                onClick={() => navigateToReminderScreen(activeDialogReminder)}
              >
                Review list
              </EL01Button>
            </div>
          )
        }
      >
        {activeDialogReminder?.type === 'packing' && (
          <button
            type="button"
            onClick={() => navigateToReminderScreen(activeDialogReminder)}
            className="w-full text-left flex flex-col cursor-pointer group rounded-[var(--r-field)]"
          >
            <div className="rounded-[var(--r-field)] bg-[var(--field)] p-4 flex flex-col gap-3 group-hover:bg-[var(--variant)] transition-colors">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <EL14IconTile bgColor="var(--thm-4, #2E7D32)" fgColor="#FFFFFF">
                    <CheckSquare size={18} strokeWidth={2} />
                  </EL14IconTile>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-bold text-[var(--ct)] tabular-nums">
                      {activeDialogReminder.unpackedCount}{' '}
                      {activeDialogReminder.unpackedCount === 1 ? 'item' : 'items'} unpacked
                    </div>
                    <div className="caption font-medium tabular-nums">
                      {activeDialogReminder.totalCount -
                        activeDialogReminder.unpackedCount}{' '}
                      of {activeDialogReminder.totalCount} packed
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <EL02Chip
                    tone="warning"
                    label={`${activeDialogReminder.unpackedCount} left`}
                  />
                  <ChevronRight
                    size={18}
                    strokeWidth={2}
                    className="text-[var(--ct2)] group-hover:text-[var(--accent)] shrink-0 transition-colors"
                  />
                </div>
              </div>

              {activeDialogReminder.sampleItems.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-2.5 border-t border-[var(--divider)]">
                  {activeDialogReminder.sampleItems.map((text, idx) => (
                    <div
                      key={`${text}-${idx}`}
                      className="flex items-center gap-2 text-[13px] font-medium text-[var(--ct)]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                      <span className="truncate">{text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </button>
        )}
      </EL15GlassDialog>

      {/* RMD-04 80% of budget used */}
      <EL15GlassDialog
        open={activeDialogReminder?.type === 'budget'}
        onClose={() =>
          activeDialogReminder &&
          void handleSnoozeOrDismiss(activeDialogReminder, 'dismiss')
        }
        maxWidth={460}
        headerIcon={
          <EL14IconTile
            bgColor={
              activeDialogReminder?.type === 'budget' &&
              activeDialogReminder.isOverBudget
                ? 'var(--danger)'
                : '#F2A33A'
            }
            fgColor={
              activeDialogReminder?.type === 'budget' &&
              activeDialogReminder.isOverBudget
                ? '#FFFFFF'
                : '#12151F'
            }
          >
            <AlertTriangle size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title={
          activeDialogReminder?.type === 'budget'
            ? activeDialogReminder.title
            : `${prefs.budgetAlertThreshold}% of budget used`
        }
        subtitle={
          activeDialogReminder?.type === 'budget'
            ? activeDialogReminder.trip.name
            : undefined
        }
        footer={
          activeDialogReminder?.type === 'budget' && (
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <EL01Button
                variant="glass"
                fullWidth
                onClick={() =>
                  void handleSnoozeOrDismiss(activeDialogReminder, 'dismiss')
                }
              >
                Dismiss
              </EL01Button>
              <EL01Button
                variant="primary"
                fullWidth
                onClick={() => navigateToReminderScreen(activeDialogReminder)}
              >
                View budget
              </EL01Button>
            </div>
          )
        }
      >
        {activeDialogReminder?.type === 'budget' && (
          <button
            type="button"
            onClick={() => navigateToReminderScreen(activeDialogReminder)}
            className="w-full text-left flex flex-col cursor-pointer group rounded-[var(--r-field)]"
          >
            <div className="rounded-[var(--r-field)] bg-[var(--field)] p-4 flex flex-col gap-3 group-hover:bg-[var(--variant)] transition-colors">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <EL14IconTile
                    bgColor={
                      activeDialogReminder.isOverBudget ? 'var(--danger)' : '#F2A33A'
                    }
                    fgColor={activeDialogReminder.isOverBudget ? '#FFFFFF' : '#12151F'}
                  >
                    <Wallet size={18} strokeWidth={2} />
                  </EL14IconTile>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-bold text-[var(--ct)] tabular-nums leading-tight">
                      {maskMoney(
                        formatCurrency(
                          activeDialogReminder.spent,
                          activeDialogReminder.displayCurrency
                        )
                      )}
                    </div>
                    <div className="caption font-medium tabular-nums mt-0.5">
                      of{' '}
                      {maskMoney(
                        formatCurrency(
                          activeDialogReminder.budget,
                          activeDialogReminder.displayCurrency
                        )
                      )}{' '}
                      budget
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <EL02Chip
                    tone={activeDialogReminder.isOverBudget ? 'danger' : 'warning'}
                    label={`${activeDialogReminder.pctUsed}% used`}
                  />
                  <ChevronRight
                    size={16}
                    strokeWidth={2}
                    className="text-[var(--ct2)] group-hover:text-[var(--accent)] shrink-0 transition-colors"
                  />
                </div>
              </div>

              <EL07ProgressBar
                tone={activeDialogReminder.isOverBudget ? 'danger' : 'warning'}
                warnAt={prefs.budgetAlertThreshold}
                value={activeDialogReminder.spent}
                max={activeDialogReminder.budget}
                height="md"
              />

              <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[var(--ct2)] tabular-nums">
                <span className="min-w-0">
                  {activeDialogReminder.isOverBudget
                    ? 'Over budget pace'
                    : 'Remaining per-day allowance'}
                </span>
                <span
                  className="font-bold shrink-0 whitespace-nowrap"
                  style={{
                    color: activeDialogReminder.isOverBudget
                      ? 'var(--danger)'
                      : 'var(--warn-text)',
                  }}
                >
                  {maskMoney(activeDialogReminder.perDayAmountFormatted)} / day
                </span>
              </div>
            </div>
          </button>
        )}
      </EL15GlassDialog>

      {/* RMD-04 Tablet/Desktop 340px Top-Right Glass Toast (EL-16) */}
      {budgetToastReminder && budgetToastReminder.type === 'budget' && (
        <div
          role="status"
          aria-live="polite"
          onClick={() => navigateToReminderScreen(budgetToastReminder)}
          className="hidden min-[700px]:flex fixed top-[max(72px,calc(52px+env(safe-area-inset-top)))] right-[max(20px,env(safe-area-inset-right))] z-[1310] w-[340px] max-w-[calc(100vw-28px)] p-4 flex-col gap-3 cursor-pointer glass g-popup soft-shadow rounded-[var(--r-card)]"
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <EL14IconTile
                className="mt-0.5"
                bgColor={
                  budgetToastReminder.isOverBudget ? 'var(--danger)' : '#F2A33A'
                }
                fgColor={budgetToastReminder.isOverBudget ? '#FFFFFF' : '#12151F'}
              >
                <AlertTriangle size={18} strokeWidth={2} />
              </EL14IconTile>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-extrabold text-[var(--ct)] leading-snug">
                  {budgetToastReminder.title}
                </div>
                <div className="caption font-medium truncate tabular-nums mt-0.5">
                  {budgetToastReminder.trip.name} ·{' '}
                  {maskMoney(budgetToastReminder.perDayAmountFormatted)}/day
                </div>
              </div>
            </div>
            <EL08IconButton
              variant="ghost"
              aria-label="Close budget alert"
              className="-mr-1.5 -mt-1.5 shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                setBudgetToastReminder(null);
              }}
            >
              <X size={16} strokeWidth={2} />
            </EL08IconButton>
          </div>

          <EL07ProgressBar
            tone={budgetToastReminder.isOverBudget ? 'danger' : 'warning'}
            value={budgetToastReminder.spent}
            max={budgetToastReminder.budget}
            height="sm"
          />

          <div className="flex items-center justify-end gap-2">
            <EL01Button
              variant="glass"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setBudgetToastReminder(null);
              }}
            >
              Dismiss
            </EL01Button>
            <EL01Button
              variant="primary"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                navigateToReminderScreen(budgetToastReminder);
              }}
            >
              View budget
            </EL01Button>
          </div>
        </div>
      )}

      {/* RMD-05 Back up your trips */}
      <EL15GlassDialog
        open={activeDialogReminder?.type === 'backup'}
        onClose={() =>
          activeDialogReminder &&
          void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-24h')
        }
        maxWidth={460}
        headerIcon={
          <EL14IconTile bgColor="var(--cat-transit, #14A39A)" fgColor="#FFFFFF">
            <Download size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title="Back up your trips"
        subtitle="Keep a portable offline JSON copy of all itineraries, checklists, and expenses."
        footer={
          activeDialogReminder?.type === 'backup' && (
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <EL01Button
                variant="glass"
                fullWidth
                onClick={() =>
                  void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-24h')
                }
              >
                Remind me
              </EL01Button>
              <EL01Button
                variant="primary"
                fullWidth
                loading={exportingBackup}
                startIcon={<Download size={16} strokeWidth={2} />}
                onClick={() => void handleBackupExportAction()}
              >
                Export JSON
              </EL01Button>
            </div>
          )
        }
      >
        {activeDialogReminder?.type === 'backup' && (
          <button
            type="button"
            onClick={() => navigateToReminderScreen(activeDialogReminder)}
            className="w-full text-left flex flex-col cursor-pointer group rounded-[var(--r-field)]"
          >
            <div className="rounded-[var(--r-field)] bg-[var(--field)] p-4 flex items-center gap-3.5 group-hover:bg-[var(--variant)] transition-colors">
              <EL14IconTile bgColor="var(--cat-transit, #14A39A)" fgColor="#FFFFFF">
                <Download size={18} strokeWidth={2} />
              </EL14IconTile>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-bold text-[var(--ct)] tabular-nums">
                  {activeDialogReminder.tripCount}{' '}
                  {activeDialogReminder.tripCount === 1 ? 'trip' : 'trips'} ready to
                  back up
                </div>
                <div className="caption font-medium mt-0.5 leading-snug">
                  {activeDialogReminder.lastBackupText}
                </div>
              </div>
              <ChevronRight
                size={18}
                strokeWidth={2}
                className="text-[var(--ct2)] group-hover:text-[var(--accent)] shrink-0 transition-colors"
              />
            </div>
          </button>
        )}
      </EL15GlassDialog>

      {/* Opt-in Collaboration Notification Toast (EL-16) */}
      <EL16Toast
        open={Boolean(activeCollabToast)}
        autoHideDuration={5200}
        onClose={() => setCollabToastQueue((prev) => prev.slice(1))}
        icon={
          activeCollabToast?.kind === 'member' ? (
            <UserPlus size={18} strokeWidth={2} style={{ color: 'var(--accent)' }} />
          ) : activeCollabToast?.kind === 'comment' ? (
            <MessageSquare size={18} strokeWidth={2} style={{ color: 'var(--accent)' }} />
          ) : (
            <Pencil size={18} strokeWidth={2} style={{ color: 'var(--accent)' }} />
          )
        }
        message={
          activeCollabToast
            ? `${activeCollabToast.title} — ${activeCollabToast.body}`
            : ''
        }
        action={
          activeCollabToast ? (
            <EL01Button
              variant="tinted"
              size="sm"
              onClick={() => {
                const targetRoute = activeCollabToast.route;
                setCollabToastQueue((prev) => prev.slice(1));
                navigate(targetRoute);
              }}
            >
              Open
            </EL01Button>
          ) : undefined
        }
      />
    </OnboardingAndRemindersContext.Provider>
  );
};

export function useOnboardingAndReminders(): OnboardingAndRemindersContextValue {
  const ctx = useContext(OnboardingAndRemindersContext);
  if (!ctx) {
    throw new Error(
      'useOnboardingAndReminders must be used within OnboardingAndRemindersProvider'
    );
  }
  return ctx;
}
