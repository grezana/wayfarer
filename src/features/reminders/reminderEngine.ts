import type { ChecklistItem, Expense, Place, Trip } from '../../db';
import {
  clampBudgetAlertThreshold,
  formatTimePreference,
  type ReminderPreferences,
  type ReminderRuntimeState,
  type ReminderType,
} from '../../db/settingsStorage';
import {
  convertExpenseToDisplayCurrency,
  convertTripBudgetToCurrency,
} from '../expenses/expenseCategories';
import { formatCurrency } from '../trips/tripCovers';

export interface CheckInReminderPayload {
  type: 'checkin';
  dedupKey: string;
  trip: Trip;
  place?: Place;
  hotelName: string;
  day: number;
  time24: string;
  time12: string;
  title: string;
  address?: string;
}

export interface PackingReminderPayload {
  type: 'packing';
  dedupKey: string;
  trip: Trip;
  unpackedCount: number;
  totalCount: number;
  sampleItems: string[];
  daysUntilDeparture: number;
  title: string;
}

export interface BudgetReminderPayload {
  type: 'budget';
  dedupKey: string;
  trip: Trip;
  displayCurrency: string;
  spent: number;
  budget: number;
  pctUsed: number;
  perDayAmountFormatted: string;
  remainingDays: number;
  isOverBudget: boolean;
  title: string;
}

export interface BackupReminderPayload {
  type: 'backup';
  dedupKey: string;
  tripCount: number;
  lastBackupAt: number | null;
  lastBackupText: string;
  title: string;
}

export type ActiveReminder =
  | CheckInReminderPayload
  | PackingReminderPayload
  | BudgetReminderPayload
  | BackupReminderPayload;

export function getLocalISODate(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTime12h(time24?: string): string {
  if (!time24 || !/^\d{1,2}:\d{2}/.test(time24)) {
    return formatTimePreference('15:00');
  }
  return formatTimePreference(time24, { fallback: formatTimePreference('15:00') });
}

export function formatLastBackupLabel(lastBackupAt: number | null): string {
  if (!lastBackupAt) return 'No JSON backup created yet';
  const diffMs = Math.max(0, Date.now() - lastBackupAt);
  const diffDays = Math.floor(diffMs / 86_400_000);
  if (diffDays === 0) return 'Last backup today';
  if (diffDays === 1) return 'Last backup yesterday';
  return `Last backup ${diffDays} days ago`;
}

function isSuppressed(
  dedupKey: string,
  state: ReminderRuntimeState,
  now = Date.now()
): boolean {
  if (state.dismissedKeys[dedupKey]) return true;
  const snoozedUntil = state.snoozedUntil[dedupKey];
  if (snoozedUntil && snoozedUntil > now) return true;
  return false;
}

function computeBudgetReminderForTrip(
  trip: Trip,
  tripExpenses: Expense[],
  todayISO: string,
  defaultCurrency: string,
  thresholdPct = 80
): BudgetReminderPayload {
  const displayCurrency = defaultCurrency || trip.currency;
  const spent = tripExpenses.reduce(
    (sum, exp) =>
      sum +
      convertExpenseToDisplayCurrency(
        exp.amount,
        exp.currency,
        trip,
        displayCurrency
      ),
    0
  );
  const budget = Math.max(
    1,
    convertTripBudgetToCurrency(trip, displayCurrency) || 0
  );
  const pctUsed = Math.round((spent / budget) * 100);
  const isOverBudget = spent > budget;

  const end = new Date(`${trip.endDate || todayISO}T00:00:00`);
  const today = new Date(`${todayISO}T00:00:00`);
  const remainingDays = Math.max(
    1,
    Math.ceil((end.getTime() - today.getTime()) / 86_400_000) + 1
  );

  const remainingAmount = Math.max(0, budget - spent);
  const perDayRaw = isOverBudget
    ? Math.max(0, (spent - budget) / remainingDays)
    : remainingAmount / remainingDays;
  const perDayAmountFormatted = formatCurrency(perDayRaw, displayCurrency);

  const safeThreshold = clampBudgetAlertThreshold(thresholdPct);
  const pctBucket = pctUsed >= 100 ? '100' : String(safeThreshold);
  const title = isOverBudget
    ? 'Over trip budget'
    : `${safeThreshold}% of budget used`;

  return {
    type: 'budget',
    dedupKey: `budget:${trip.id ?? 'sample'}:${pctBucket}`,
    trip,
    displayCurrency,
    spent,
    budget,
    pctUsed,
    perDayAmountFormatted,
    remainingDays,
    isOverBudget,
    title,
  };
}

export function isTripCompleted(trip: Trip, todayISO = getLocalISODate(0)): boolean {
  const compareDate = trip.endDate || trip.startDate;
  return Boolean(compareDate) && compareDate < todayISO;
}

export function evaluateActiveReminders(params: {
  trips: Trip[];
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
  prefs: ReminderPreferences;
  state: ReminderRuntimeState;
  defaultCurrency?: string;
  now?: number;
}): ActiveReminder[] {
  const {
    trips,
    places,
    expenses,
    checklistItems,
    prefs,
    state,
    defaultCurrency = 'SGD',
    now = Date.now(),
  } = params;

  const todayISO = getLocalISODate(0);
  const tomorrowISO = getLocalISODate(1);
  const activeTrips = trips.filter(
    (t) => t.id !== undefined && !isTripCompleted(t, todayISO)
  );

  if (!prefs.masterEnabled || activeTrips.length === 0) {
    return [];
  }

  const activeTripById = new Map<number, Trip>();
  activeTrips.forEach((t) => {
    if (t.id !== undefined) activeTripById.set(t.id, t);
  });

  const results: ActiveReminder[] = [];

  // RMD-02: Check-in today (only active, non-completed trips)
  if (prefs.checkin) {
    const checkInPlace = places.find((p) => {
      if (p.category !== 'lodging') return false;
      const trip = activeTripById.get(p.tripId);
      if (!trip) return false;
      const checkInDate = p.lodgingDetails?.checkInDate;
      return (
        checkInDate === todayISO &&
        p.status !== 'cancelled' &&
        p.status !== 'completed'
      );
    });

    if (checkInPlace) {
      const trip = activeTripById.get(checkInPlace.tripId);
      if (trip) {
        const time24 = checkInPlace.lodgingDetails?.checkInTime || checkInPlace.time || '15:00';
        const time12 = formatTime12h(time24);
        const dedupKey = `checkin:${checkInPlace.id ?? checkInPlace.name}:${todayISO}`;
        if (!isSuppressed(dedupKey, state, now)) {
          results.push({
            type: 'checkin',
            dedupKey,
            trip,
            place: checkInPlace,
            hotelName: checkInPlace.lodgingDetails?.hotelName || checkInPlace.name,
            day: checkInPlace.day || 1,
            time24,
            time12,
            title: `Check-in today at ${time12}`,
            address: checkInPlace.notes,
          });
        }
      }
    }
  }

  // RMD-03: Pack tonight (active, non-completed trip starting today or tomorrow with unpacked items)
  if (prefs.packing) {
    const soonTrip = activeTrips.find(
      (t) => t.startDate === todayISO || t.startDate === tomorrowISO
    );
    if (soonTrip && soonTrip.id !== undefined) {
      const items = checklistItems.filter((item) => item.tripId === soonTrip.id);
      const unpacked = items.filter((item) => !item.completed);
      if (unpacked.length > 0) {
        const dedupKey = `packing:${soonTrip.id}:${todayISO}`;
        if (!isSuppressed(dedupKey, state, now)) {
          results.push({
            type: 'packing',
            dedupKey,
            trip: soonTrip,
            unpackedCount: unpacked.length,
            totalCount: items.length,
            sampleItems: unpacked.slice(0, 3).map((i) => i.text),
            daysUntilDeparture: soonTrip.startDate === todayISO ? 0 : 1,
            title: 'Pack tonight',
          });
        }
      }
    }
  }

  // RMD-04: Threshold% of budget used (only active, non-completed trips)
  if (prefs.budget) {
    const thresholdPct = clampBudgetAlertThreshold(prefs.budgetAlertThreshold);
    const thresholdRatio = thresholdPct / 100;
    const budgetTrips = activeTrips.filter((t) => t.budget > 0);
    for (const trip of budgetTrips) {
      const tripExpenses = expenses.filter((e) => e.tripId === trip.id);
      const spent = tripExpenses.reduce(
        (sum, exp) =>
          sum +
          convertExpenseToDisplayCurrency(
            exp.amount,
            exp.currency,
            trip,
            defaultCurrency
          ),
        0
      );
      const tripBudgetInDefault = convertTripBudgetToCurrency(trip, defaultCurrency);
      if (tripBudgetInDefault > 0 && spent / tripBudgetInDefault >= thresholdRatio) {
        const payload = computeBudgetReminderForTrip(
          trip,
          tripExpenses,
          todayISO,
          defaultCurrency,
          thresholdPct
        );
        if (!isSuppressed(payload.dedupKey, state, now)) {
          results.push(payload);
          break;
        }
      }
    }
  }

  // RMD-05: Back up your trips (only when active non-completed trips exist & no backup > 7 days)
  if (prefs.backup) {
    const staleThreshold = 7 * 86_400_000;
    const needsBackup =
      state.lastBackupAt === null || now - state.lastBackupAt > staleThreshold;
    if (needsBackup) {
      const weekBucket = Math.floor(now / (7 * 86_400_000));
      const dedupKey = `backup:${weekBucket}`;
      if (!isSuppressed(dedupKey, state, now)) {
        results.push({
          type: 'backup',
          dedupKey,
          tripCount: activeTrips.length,
          lastBackupAt: state.lastBackupAt,
          lastBackupText: formatLastBackupLabel(state.lastBackupAt),
          title: 'Back up your trips',
        });
      }
    }
  }

  return results;
}

export function buildPreviewReminder(
  type: ReminderType,
  trips: Trip[],
  places: Place[],
  expenses: Expense[],
  checklistItems: ChecklistItem[],
  state: ReminderRuntimeState,
  defaultCurrency = 'SGD',
  budgetAlertThreshold = 80
): ActiveReminder {
  const todayISO = getLocalISODate(0);
  const fallbackTrip: Trip = trips[0] ?? {
    id: 1,
    name: 'Kyoto Autumn Escape',
    destination: 'Kyoto, Japan',
    startDate: todayISO,
    endDate: getLocalISODate(5),
    currency: defaultCurrency,
    budget: 2400,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  if (type === 'checkin') {
    const lodgingPlace = places.find((p) => p.category === 'lodging');
    const hostTrip =
      (lodgingPlace && trips.find((t) => t.id === lodgingPlace.tripId)) || fallbackTrip;
    const time24 = lodgingPlace?.lodgingDetails?.checkInTime || '15:00';
    const time12 = formatTime12h(time24);
    return {
      type: 'checkin',
      dedupKey: `preview:checkin`,
      trip: hostTrip,
      place: lodgingPlace,
      hotelName:
        lodgingPlace?.lodgingDetails?.hotelName ||
        lodgingPlace?.name ||
        'Hotel Mitsui Kyoto',
      day: lodgingPlace?.day || 1,
      time24,
      time12,
      title: `Check-in today at ${time12}`,
      address: lodgingPlace?.notes,
    };
  }

  if (type === 'packing') {
    const tripChecklist = checklistItems.filter((c) => c.tripId === fallbackTrip.id);
    const unpacked = tripChecklist.filter((c) => !c.completed);
    return {
      type: 'packing',
      dedupKey: `preview:packing`,
      trip: fallbackTrip,
      unpackedCount: unpacked.length > 0 ? unpacked.length : 5,
      totalCount: tripChecklist.length > 0 ? tripChecklist.length : 12,
      sampleItems:
        unpacked.length > 0
          ? unpacked.slice(0, 3).map((i) => i.text)
          : ['Passport & boarding pass', 'Universal power adapter', 'Rain jacket'],
      daysUntilDeparture: 1,
      title: 'Pack tonight',
    };
  }

  if (type === 'budget') {
    const thresholdPct = clampBudgetAlertThreshold(budgetAlertThreshold);
    const tripExpenses = expenses.filter((e) => e.tripId === fallbackTrip.id);
    const base = computeBudgetReminderForTrip(
      fallbackTrip,
      tripExpenses,
      todayISO,
      defaultCurrency,
      thresholdPct
    );
    if (base.pctUsed >= thresholdPct) {
      return { ...base, dedupKey: 'preview:budget' };
    }
    const simulatedPct = Math.min(99, thresholdPct + 4);
    const displayBudget = base.budget;
    const simulatedSpent = Math.round(displayBudget * (simulatedPct / 100));
    const simulatedRemaining = Math.max(0, displayBudget - simulatedSpent);
    return {
      type: 'budget',
      dedupKey: 'preview:budget',
      trip: fallbackTrip,
      displayCurrency: base.displayCurrency,
      spent: simulatedSpent,
      budget: displayBudget,
      pctUsed: simulatedPct,
      perDayAmountFormatted: formatCurrency(
        simulatedRemaining / Math.max(1, base.remainingDays),
        base.displayCurrency
      ),
      remainingDays: base.remainingDays,
      isOverBudget: false,
      title: `${thresholdPct}% of budget used`,
    };
  }

  return {
    type: 'backup',
    dedupKey: 'preview:backup',
    tripCount: trips.length,
    lastBackupAt: state.lastBackupAt,
    lastBackupText: formatLastBackupLabel(state.lastBackupAt),
    title: 'Back up your trips',
  };
}

export async function dispatchLocalNotification(
  title: string,
  body: string,
  tag?: string,
  onClick?: () => void,
  targetUrl = '/'
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  // Prefer ServiceWorkerRegistration.showNotification so Android TWA delegates natively under Tripmate
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        const options = {
          body,
          tag,
          icon: '/pwa-192x192.png',
          badge: '/monochrome-512.svg',
          renotify: Boolean(tag),
          vibrate: [120, 40, 120],
          timestamp: Date.now(),
          data: { url: targetUrl },
        } as NotificationOptions;
        await reg.showNotification(title, options);
        return true;
      }
    } catch {
      // Fall back to window Notification below
    }
  }

  try {
    const notification = new Notification(title, {
      body,
      tag,
      icon: '/pwa-192x192.png',
    });
    if (onClick) {
      notification.onclick = () => {
        window.focus();
        notification.close();
        onClick();
      };
    }
    return true;
  } catch {
    return false;
  }
}
