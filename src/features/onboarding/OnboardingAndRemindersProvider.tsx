import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckSquare,
  Download,
  Hotel,
  Wallet,
  X,
} from 'lucide-react';
import {
  useAllChecklistItems,
  useAllExpenses,
  useAllPlaces,
  useTrips,
} from '../../db';
import {
  dismissReminderKey,
  markReminderNotified,
  setOnboardingCompleted,
  snoozeReminderKey,
  updateReminderPreferences,
  useOnboardingState,
  useReminderPreferences,
  useReminderRuntimeState,
  type ReminderType,
} from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import {
  GlassButton,
  GlassChip,
  GlassDialog,
  GlassIconButton,
  GlassProgressBar,
} from '../../components/glass';
import { exportWayfarerBackupJSON } from '../expenses/dataTransfer';
import { formatCurrency } from '../trips/tripCovers';
import {
  buildPreviewReminder,
  dispatchLocalNotification,
  evaluateActiveReminders,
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
}

const OnboardingAndRemindersContext =
  createContext<OnboardingAndRemindersContextValue | null>(null);

function readBrowserPermission(): BrowserPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export const OnboardingAndRemindersProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { trips } = useTrips();
  const { places } = useAllPlaces(trips);
  const { expenses } = useAllExpenses(trips);
  const { checklistItems } = useAllChecklistItems(trips);

  const { ready: onboardingReady, completed: onboardingCompleted } =
    useOnboardingState();
  const { ready: prefsReady, prefs } = useReminderPreferences();
  const { ready: runtimeReady, state: runtimeState } = useReminderRuntimeState();

  const [manualOnboardingOpen, setManualOnboardingOpen] = useState(false);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);
  const [activeDialogReminder, setActiveDialogReminder] =
    useState<ActiveReminder | null>(null);
  const [isPreviewReminder, setIsPreviewReminder] = useState(false);
  const [dismissedToastKey, setDismissedToastKey] = useState<string | null>(null);
  const [previewBudgetToast, setPreviewBudgetToast] =
    useState<ActiveReminder | null>(null);
  const [exportingBackup, setExportingBackup] = useState(false);
  const [permissionState, setPermissionState] = useState<BrowserPermissionState>(
    () => readBrowserPermission()
  );

  const shownThisSessionRef = useRef<Set<string>>(new Set());

  const showFirstRunOnboarding = onboardingReady && !onboardingCompleted;
  const onboardingOpen = manualOnboardingOpen || showFirstRunOnboarding;

  const activeReminders = useMemo(() => {
    if (!onboardingCompleted || !prefsReady || !runtimeReady) return [];
    return evaluateActiveReminders({
      trips,
      places,
      expenses,
      checklistItems,
      prefs,
      state: runtimeState,
    });
  }, [
    onboardingCompleted,
    prefsReady,
    runtimeReady,
    trips,
    places,
    expenses,
    checklistItems,
    prefs,
    runtimeState,
  ]);

  const activeBudgetReminder = useMemo(
    () => activeReminders.find((r) => r.type === 'budget') ?? null,
    [activeReminders]
  );

  const toastBudgetReminder = useMemo(() => {
    if (previewBudgetToast && previewBudgetToast.type === 'budget') {
      return previewBudgetToast;
    }
    if (
      activeBudgetReminder &&
      dismissedToastKey !== activeBudgetReminder.dedupKey
    ) {
      return activeBudgetReminder;
    }
    return null;
  }, [previewBudgetToast, activeBudgetReminder, dismissedToastKey]);

  const requestBrowserNotifications =
    useCallback(async (): Promise<BrowserPermissionState> => {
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
    onboardingReady,
    onboardingCompleted,
    onboardingOpen,
    prefsReady,
    prefs.permissionPromptShown,
    permissionDialogOpen,
  ]);

  // Fire local notifications & queue one reminder dialog automatically when active
  useEffect(() => {
    if (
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
          if (reminder.type === 'checkin') {
            body = `${reminder.hotelName} · ${reminder.trip.name}`;
          } else if (reminder.type === 'packing') {
            body = `${reminder.unpackedCount} items still unpacked for ${reminder.trip.name}`;
          } else if (reminder.type === 'budget') {
            body = `${reminder.pctUsed}% of ${reminder.trip.name} budget used (${reminder.perDayAmountFormatted}/day left)`;
          } else {
            body = `${reminder.tripCount} trips stored · ${reminder.lastBackupText}`;
          }
          void dispatchLocalNotification(reminder.title, body, reminder.dedupKey);
          void markReminderNotified(reminder.dedupKey);
        }
      });
    }

    if (!activeDialogReminder) {
      const nextToShow = activeReminders.find(
        (r) => !shownThisSessionRef.current.has(r.dedupKey)
      );
      if (nextToShow) {
        shownThisSessionRef.current.add(nextToShow.dedupKey);
        setIsPreviewReminder(false);
        setActiveDialogReminder(nextToShow);
      }
    }
  }, [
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
    activeDialogReminder,
  ]);

  const handlePermissionAllow = async () => {
    await updateReminderPreferences({
      permissionPromptShown: true,
      masterEnabled: true,
    });
    const perm = await requestBrowserNotifications();
    setPermissionDialogOpen(false);
    if (perm === 'granted') {
      void dispatchLocalNotification(
        'Tripmate reminders enabled',
        'You will receive gentle alerts for check-ins, packing, budgets, and backups.',
        'tripmate-reminders-enabled'
      );
    }
  };

  const handlePermissionDecline = () => {
    setPermissionDialogOpen(false);
    void updateReminderPreferences({
      permissionPromptShown: true,
    });
  };

  const closeReminderDialog = () => {
    setActiveDialogReminder(null);
    setIsPreviewReminder(false);
  };

  const handleSnoozeOrDismiss = (
    reminder: ActiveReminder,
    mode: 'snooze-1h' | 'snooze-12h' | 'snooze-24h' | 'dismiss'
  ) => {
    const wasPreview = isPreviewReminder;
    if (reminder.type === 'budget') {
      setDismissedToastKey(reminder.dedupKey);
      setPreviewBudgetToast(null);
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

  const handlePrimaryReminderAction = async (reminder: ActiveReminder) => {
    if (reminder.type === 'checkin') {
      closeReminderDialog();
      if (reminder.trip.id !== undefined) {
        navigate(`/trips/${reminder.trip.id}?day=${reminder.day}`);
      } else {
        navigate('/trips');
      }
      return;
    }

    if (reminder.type === 'packing') {
      closeReminderDialog();
      if (reminder.trip.id !== undefined) {
        navigate(`/trips/${reminder.trip.id}?tab=packing`);
      } else {
        navigate('/trips');
      }
      return;
    }

    if (reminder.type === 'budget') {
      setPreviewBudgetToast(null);
      closeReminderDialog();
      if (reminder.trip.id !== undefined) {
        navigate(`/budget?tripId=${reminder.trip.id}`);
      } else {
        navigate('/budget');
      }
      return;
    }

    if (reminder.type === 'backup') {
      setExportingBackup(true);
      try {
        await exportWayfarerBackupJSON(user?.uid);
      } finally {
        setExportingBackup(false);
        closeReminderDialog();
      }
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
        runtimeState
      );
      setIsPreviewReminder(true);
      setActiveDialogReminder(preview);
      if (target === 'budget') {
        setPreviewBudgetToast(preview);
      }
    },
    [trips, places, expenses, checklistItems, runtimeState]
  );

  const contextValue = useMemo<OnboardingAndRemindersContextValue>(
    () => ({
      onboardingOpen,
      reopenOnboarding,
      openReminderPreview,
      requestBrowserNotifications,
      permissionState,
    }),
    [
      onboardingOpen,
      reopenOnboarding,
      openReminderPreview,
      requestBrowserNotifications,
      permissionState,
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
      <GlassDialog
        open={permissionDialogOpen}
        onClose={handlePermissionDecline}
        title="Allow reminders?"
        subtitle="Stay effortlessly ahead of flights, check-ins, packing, and trip budgets."
        footer={
          <>
            <GlassButton variant="glass" onClick={handlePermissionDecline}>
              Not now
            </GlassButton>
            <GlassButton variant="primary" onClick={handlePermissionAllow}>
              Allow
            </GlassButton>
          </>
        }
      >
        <div className="flex flex-col gap-3.5 py-2">
          <div className="flex items-center gap-3.5">
            <span
              className="w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent-tint)',
                border: '1px solid var(--tm-accent-tint-border)',
                color: 'var(--tm-accent)',
              }}
            >
              <Bell size={22} strokeWidth={2} />
            </span>
            <p className="text-[13px] font-medium text-[var(--tm-text-secondary)] leading-relaxed">
              Tripmate uses gentle local reminders only for upcoming check-ins, unpacked
              bags, 80% budget milestones, and JSON backups. Customize them anytime in
              Settings &gt; Reminders.
            </p>
          </div>
        </div>
      </GlassDialog>

      {/* RMD-02 Check-in */}
      <GlassDialog
        open={activeDialogReminder?.type === 'checkin'}
        onClose={() =>
          activeDialogReminder &&
          void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-1h')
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
            <>
              <GlassButton
                variant="glass"
                onClick={() =>
                  void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-1h')
                }
              >
                Snooze 1h
              </GlassButton>
              <GlassButton
                variant="primary"
                onClick={() => void handlePrimaryReminderAction(activeDialogReminder)}
              >
                Open stay
              </GlassButton>
            </>
          )
        }
      >
        {activeDialogReminder?.type === 'checkin' && (
          <div className="flex flex-col gap-3 py-2">
            <div className="tm-glass-surface rounded-[22px] p-4 flex items-start gap-3.5">
              <span
                className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--tm-accent-tint)',
                  border: '1px solid var(--tm-accent-tint-border)',
                  color: 'var(--tm-accent)',
                }}
              >
                <Hotel size={20} strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-bold text-[var(--tm-text)] truncate">
                  {activeDialogReminder.hotelName}
                </div>
                <div className="text-[13px] font-medium text-[var(--tm-text-secondary)] mt-0.5">
                  Check-in starts at {activeDialogReminder.time12}
                </div>
                {activeDialogReminder.address && (
                  <p className="text-[12px] text-[var(--tm-text-secondary)] mt-1.5 leading-snug">
                    {activeDialogReminder.address}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </GlassDialog>

      {/* RMD-03 Pack tonight */}
      <GlassDialog
        open={activeDialogReminder?.type === 'packing'}
        onClose={() =>
          activeDialogReminder &&
          void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-12h')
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
            <>
              <GlassButton
                variant="glass"
                onClick={() =>
                  void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-12h')
                }
              >
                Later
              </GlassButton>
              <GlassButton
                variant="primary"
                onClick={() => void handlePrimaryReminderAction(activeDialogReminder)}
              >
                Review list
              </GlassButton>
            </>
          )
        }
      >
        {activeDialogReminder?.type === 'packing' && (
          <div className="flex flex-col gap-3.5 py-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--tm-accent-tint)',
                    border: '1px solid var(--tm-accent-tint-border)',
                    color: 'var(--tm-accent)',
                  }}
                >
                  <CheckSquare size={20} strokeWidth={2} />
                </span>
                <div>
                  <div className="text-[15px] font-bold text-[var(--tm-text)] tabular-nums">
                    {activeDialogReminder.unpackedCount}{' '}
                    {activeDialogReminder.unpackedCount === 1 ? 'item' : 'items'} unpacked
                  </div>
                  <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] tabular-nums">
                    {activeDialogReminder.totalCount -
                      activeDialogReminder.unpackedCount}{' '}
                    of {activeDialogReminder.totalCount} packed
                  </div>
                </div>
              </div>
              <GlassChip
                tone="warning"
                label={`${activeDialogReminder.unpackedCount} left`}
              />
            </div>

            {activeDialogReminder.sampleItems.length > 0 && (
              <div className="tm-glass-surface rounded-[20px] p-3.5 flex flex-col gap-1.5">
                {activeDialogReminder.sampleItems.map((text, idx) => (
                  <div
                    key={`${text}-${idx}`}
                    className="flex items-center gap-2 text-[13px] font-medium text-[var(--tm-text)]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--tm-accent)] shrink-0" />
                    <span className="truncate">{text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </GlassDialog>

      {/* RMD-04 80% of budget used */}
      <GlassDialog
        open={activeDialogReminder?.type === 'budget'}
        onClose={() =>
          activeDialogReminder &&
          void handleSnoozeOrDismiss(activeDialogReminder, 'dismiss')
        }
        title="80% of budget used"
        subtitle={
          activeDialogReminder?.type === 'budget'
            ? activeDialogReminder.trip.name
            : undefined
        }
        footer={
          activeDialogReminder?.type === 'budget' && (
            <>
              <GlassButton
                variant="glass"
                onClick={() =>
                  void handleSnoozeOrDismiss(activeDialogReminder, 'dismiss')
                }
              >
                Dismiss
              </GlassButton>
              <GlassButton
                variant="primary"
                onClick={() => void handlePrimaryReminderAction(activeDialogReminder)}
              >
                View budget
              </GlassButton>
            </>
          )
        }
      >
        {activeDialogReminder?.type === 'budget' && (
          <div className="flex flex-col gap-4 py-2">
            <div className="tm-glass-surface rounded-[22px] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-[12px] flex items-center justify-center bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                    <Wallet size={18} strokeWidth={2} />
                  </span>
                  <span className="text-[14px] font-bold text-[var(--tm-text)] tabular-nums">
                    {formatCurrency(
                      activeDialogReminder.spent,
                      activeDialogReminder.trip.currency
                    )}{' '}
                    / {formatCurrency(
                      activeDialogReminder.budget,
                      activeDialogReminder.trip.currency
                    )}
                  </span>
                </div>
                <GlassChip
                  tone="warning"
                  label={`${activeDialogReminder.pctUsed}% used`}
                />
              </div>

              <GlassProgressBar
                tone="warning"
                value={activeDialogReminder.spent}
                max={activeDialogReminder.budget}
                height="md"
              />

              <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--tm-text-secondary)] tabular-nums">
                <span>
                  {activeDialogReminder.isOverBudget
                    ? 'Over budget pace'
                    : 'Remaining per-day allowance'}
                </span>
                <span className="text-amber-800 dark:text-amber-300 font-bold">
                  {activeDialogReminder.perDayAmountFormatted} / day
                </span>
              </div>
            </div>
          </div>
        )}
      </GlassDialog>

      {/* RMD-04 Tablet/Desktop 340px Glass Toast at top right */}
      {toastBudgetReminder && toastBudgetReminder.type === 'budget' && (
        <div
          role="status"
          aria-live="polite"
          className="hidden min-[700px]:flex fixed top-5 right-5 z-[1250] w-[340px] tm-glass-dialog rounded-[28px] p-4 flex-col gap-3"
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-[12px] flex items-center justify-center bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                <AlertTriangle size={18} strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <div className="text-[14px] font-extrabold text-[var(--tm-text)] leading-snug">
                  80% of budget used
                </div>
                <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] truncate tabular-nums">
                  {toastBudgetReminder.trip.name} ·{' '}
                  {toastBudgetReminder.perDayAmountFormatted}/day
                </div>
              </div>
            </div>
            <GlassIconButton
              variant="ghost"
              aria-label="Close budget alert"
              onClick={() => {
                setDismissedToastKey(toastBudgetReminder.dedupKey);
                setPreviewBudgetToast(null);
                if (!isPreviewReminder) {
                  void dismissReminderKey(toastBudgetReminder.dedupKey);
                }
              }}
            >
              <X size={16} strokeWidth={2} />
            </GlassIconButton>
          </div>

          <GlassProgressBar
            tone="warning"
            value={toastBudgetReminder.spent}
            max={toastBudgetReminder.budget}
            height="sm"
          />

          <div className="flex items-center justify-end gap-2">
            <GlassButton
              variant="glass"
              size="sm"
              onClick={() => {
                setDismissedToastKey(toastBudgetReminder.dedupKey);
                setPreviewBudgetToast(null);
                if (!isPreviewReminder) {
                  void dismissReminderKey(toastBudgetReminder.dedupKey);
                }
              }}
            >
              Dismiss
            </GlassButton>
            <GlassButton
              variant="primary"
              size="sm"
              onClick={() => {
                setPreviewBudgetToast(null);
                if (toastBudgetReminder.trip.id !== undefined) {
                  navigate(`/budget?tripId=${toastBudgetReminder.trip.id}`);
                } else {
                  navigate('/budget');
                }
              }}
            >
              View budget
            </GlassButton>
          </div>
        </div>
      )}

      {/* RMD-05 Back up your trips */}
      <GlassDialog
        open={activeDialogReminder?.type === 'backup'}
        onClose={() =>
          activeDialogReminder &&
          void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-24h')
        }
        title="Back up your trips"
        subtitle="Keep a portable offline JSON copy of all itineraries, checklists, and expenses."
        footer={
          activeDialogReminder?.type === 'backup' && (
            <>
              <GlassButton
                variant="glass"
                onClick={() =>
                  void handleSnoozeOrDismiss(activeDialogReminder, 'snooze-24h')
                }
              >
                Remind me
              </GlassButton>
              <GlassButton
                variant="primary"
                loading={exportingBackup}
                startIcon={<Download size={16} strokeWidth={2} />}
                onClick={() => void handlePrimaryReminderAction(activeDialogReminder)}
              >
                Export JSON
              </GlassButton>
            </>
          )
        }
      >
        {activeDialogReminder?.type === 'backup' && (
          <div className="flex flex-col gap-3 py-2">
            <div className="tm-glass-surface rounded-[22px] p-4 flex items-center gap-3.5">
              <span
                className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--tm-accent-tint)',
                  border: '1px solid var(--tm-accent-tint-border)',
                  color: 'var(--tm-accent)',
                }}
              >
                <Download size={20} strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <div className="text-[14px] font-bold text-[var(--tm-text)] tabular-nums">
                  {activeDialogReminder.tripCount}{' '}
                  {activeDialogReminder.tripCount === 1 ? 'trip' : 'trips'} ready to
                  back up
                </div>
                <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] mt-0.5">
                  {activeDialogReminder.lastBackupText}
                </div>
              </div>
            </div>
          </div>
        )}
      </GlassDialog>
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
