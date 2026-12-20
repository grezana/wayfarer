import {
  db,
  type ChecklistItem,
  type Expense,
  type Place,
  type Trip,
} from '../../db';
import {
  getAutoBackupPreferences,
  getAutoBackupSnapshot,
  getStoredDefaultCurrency,
  recordLastBackupTimestamp,
  saveAutoBackupSnapshot,
  updateAutoBackupPreferences,
  type AutoBackupSnapshot,
} from '../../db/settingsStorage';
import { auth } from '../../firebase/config';
import {
  fetchAllAccessibleData,
  fetchPublicMemberProfiles,
  getCachedPublicMemberProfile,
  type PublicUserProfile,
} from '../../firebase/syncService';
import { getLocalISODate } from '../../utils/localDate';
import {
  getExpensePayerUid,
  getExpenseSplitBetween,
  resolveExpenseHomeAmount,
} from '../budget/splitSettle';
import {
  convertExpenseToDisplayCurrency,
  normalizeCurrencyCode,
} from './expenseCategories';

export interface WayfarerBackupPayload {
  app: 'Tripmate' | 'Wayfarer';
  version: number;
  exportedAt: string;
  data: {
    trips: Trip[];
    places: Place[];
    expenses: Expense[];
    checklistItems: ChecklistItem[];
  };
}

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function buildWayfarerBackupPayload(): Promise<WayfarerBackupPayload> {
  const { trips, places, expenses, checklistItems } =
    await fetchAllAccessibleData();

  return {
    app: 'Tripmate',
    version: 4,
    exportedAt: new Date().toISOString(),
    data: {
      trips,
      places,
      expenses,
      checklistItems,
    },
  };
}

export async function exportWayfarerBackupJSON(
  _uid?: string
): Promise<WayfarerBackupPayload> {
  const payload = await buildWayfarerBackupPayload();

  const dateStamp = getLocalISODate(0);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  triggerFileDownload(blob, `tripmate-backup-${dateStamp}.json`);
  try {
    await recordLastBackupTimestamp();
  } catch {
    // non-fatal
  }
  return payload;
}

export async function runAutoBackupSnapshot(
  options?: { force?: boolean }
): Promise<AutoBackupSnapshot | null> {
  const force = Boolean(options?.force);
  const prefs = await getAutoBackupPreferences();
  if (!force && !prefs.enabled) {
    return null;
  }

  const now = Date.now();
  const intervalMs = prefs.frequencyDays * 86_400_000;
  if (
    !force &&
    prefs.lastAutoBackupAt !== null &&
    now - prefs.lastAutoBackupAt < intervalMs
  ) {
    return null;
  }

  const payload = await buildWayfarerBackupPayload();
  if (!force && payload.data.trips.length === 0) {
    return null;
  }

  const snapshot: AutoBackupSnapshot = {
    createdAt: now,
    tripCount: payload.data.trips.length,
    placeCount: payload.data.places.length,
    expenseCount: payload.data.expenses.length,
    checklistCount: payload.data.checklistItems.length,
    jsonText: JSON.stringify(payload, null, 2),
  };

  await saveAutoBackupSnapshot(snapshot);
  await updateAutoBackupPreferences({ lastAutoBackupAt: now });
  try {
    await recordLastBackupTimestamp(now);
  } catch {
    // non-fatal
  }
  return snapshot;
}

export async function downloadAutoBackupSnapshot(): Promise<boolean> {
  const snapshot = await getAutoBackupSnapshot();
  if (!snapshot) return false;
  const dateStamp = getLocalISODate(0);
  const blob = new Blob([snapshot.jsonText], {
    type: 'application/json',
  });
  triggerFileDownload(blob, `tripmate-auto-backup-${dateStamp}.json`);
  return true;
}

export async function restoreParsedBackupPayload(
  rawText: string,
  mode: 'merge' | 'replace',
  _uid?: string
): Promise<{ tripsCount: number; placesCount: number; expensesCount: number }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Invalid JSON file.');
  }

  const candidate = parsed as Partial<WayfarerBackupPayload>;
  if (
    (candidate.app !== 'Tripmate' && candidate.app !== 'Wayfarer') ||
    !candidate.data ||
    !Array.isArray(candidate.data.trips) ||
    !Array.isArray(candidate.data.places) ||
    !Array.isArray(candidate.data.expenses)
  ) {
    throw new Error('File is not a valid Tripmate backup.');
  }

  // Imported backups restore cleanly as local trips until shared explicitly by the owner
  const now = Date.now();
  const trips: Trip[] = candidate.data.trips.map((t) => ({
    ...t,
    cloudId: undefined,
    isShared: false,
    ownerId: undefined,
    members: undefined,
    deleted: false,
    updatedAt: t.updatedAt ?? now,
    createdAt: t.createdAt ?? now,
  }));

  const places: Place[] = candidate.data.places.map((p) => ({
    ...p,
    cloudId: undefined,
    deleted: false,
  }));

  const expenses: Expense[] = candidate.data.expenses.map((e) => ({
    ...e,
    cloudId: undefined,
    stopId: undefined,
    deleted: false,
  }));

  const checklistItems: ChecklistItem[] = (
    Array.isArray(candidate.data.checklistItems)
      ? candidate.data.checklistItems
      : []
  ).map((c) => ({
    ...c,
    cloudId: undefined,
    deleted: false,
  }));

  await db.transaction(
    'rw',
    [db.trips, db.places, db.expenses, db.checklistItems],
    async () => {
      if (mode === 'replace') {
        const existingLocal = await db.trips.toArray();
        for (const t of existingLocal) {
          if (!t.cloudId && t.id !== undefined) {
            await db.places.where('tripId').equals(t.id).delete();
            await db.expenses.where('tripId').equals(t.id).delete();
            await db.checklistItems.where('tripId').equals(t.id).delete();
            await db.trips.delete(t.id);
          }
        }
      }

      const tripIdMap = new Map<number, number>();
      for (const trip of trips) {
        const oldTripId = trip.id;
        const { id: _ignoredId, ...tripWithoutId } = trip;
        const newTripId = (await db.trips.add(tripWithoutId)) as number;
        if (oldTripId !== undefined) {
          tripIdMap.set(oldTripId, newTripId);
        }
      }

      const placeIdMap = new Map<number, number>();
      for (const place of places) {
        const mappedTripId = tripIdMap.get(place.tripId);
        if (mappedTripId === undefined) continue;
        const oldPlaceId = place.id;
        const { id: _ignoredId, ...placeWithoutId } = place;
        const newPlaceId = (await db.places.add({
          ...placeWithoutId,
          tripId: mappedTripId,
        })) as number;
        if (oldPlaceId !== undefined) {
          placeIdMap.set(oldPlaceId, newPlaceId);
        }
      }

      const mappedExpenses = expenses
        .map((exp): Omit<Expense, 'id'> | null => {
          const mappedTripId = tripIdMap.get(exp.tripId);
          if (mappedTripId === undefined) return null;
          const { id: _ignoredId, ...expWithoutId } = exp;
          return {
            ...expWithoutId,
            tripId: mappedTripId,
            placeId:
              exp.placeId !== undefined
                ? placeIdMap.get(exp.placeId)
                : undefined,
          };
        })
        .filter((item): item is Omit<Expense, 'id'> => item !== null);
      if (mappedExpenses.length > 0) {
        await db.expenses.bulkAdd(mappedExpenses);
      }

      const mappedChecklist = checklistItems
        .map((item) => {
          const mappedTripId = tripIdMap.get(item.tripId);
          if (mappedTripId === undefined) return null;
          const { id: _ignoredId, ...itemWithoutId } = item;
          return {
            ...itemWithoutId,
            tripId: mappedTripId,
          };
        })
        .filter((item): item is Omit<ChecklistItem, 'id'> => item !== null);
      if (mappedChecklist.length > 0) {
        await db.checklistItems.bulkAdd(mappedChecklist);
      }
    }
  );

  return {
    tripsCount: trips.length,
    placesCount: places.length,
    expensesCount: expenses.length,
  };
}

export async function importWayfarerBackupJSON(
  file: File,
  mode: 'merge' | 'replace',
  uid?: string
): Promise<{ tripsCount: number; placesCount: number; expensesCount: number }> {
  const rawText = await file.text();
  return restoreParsedBackupPayload(rawText, mode, uid);
}

export async function restoreAutoBackupSnapshot(
  mode: 'merge' | 'replace',
  uid?: string
): Promise<{ tripsCount: number; placesCount: number; expensesCount: number }> {
  const snapshot = await getAutoBackupSnapshot();
  if (!snapshot) {
    throw new Error('No automatic backup snapshot is stored on this device yet.');
  }
  return restoreParsedBackupPayload(snapshot.jsonText, mode, uid);
}

function escapeCSV(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportExpensesCSV(
  tripId?: number,
  uid?: string
): Promise<number> {
  const accessible = await fetchAllAccessibleData();
  const trips = accessible.trips;
  const resolvedUid = uid ?? auth.currentUser?.uid;

  const tripMap = new Map<number, Trip>();
  trips.forEach((t) => {
    if (t.id !== undefined) tripMap.set(t.id, t);
  });

  const expenses = accessible.expenses.filter((e) => {
    if (tripId !== undefined && e.tripId !== tripId) return false;
    const trip = tripMap.get(e.tripId);
    if (
      trip?.cloudId &&
      trip.hideBudgetFromViewers &&
      resolvedUid &&
      trip.members?.[resolvedUid] === 'viewer'
    ) {
      return false;
    }
    return true;
  });

  const memberUidSet = new Set<string>();
  for (const exp of expenses) {
    if (exp.paidBy) memberUidSet.add(exp.paidBy);
    if (Array.isArray(exp.splitBetween)) {
      for (const participantUid of exp.splitBetween) {
        if (participantUid) memberUidSet.add(participantUid);
      }
    }
    const trip = tripMap.get(exp.tripId);
    if (trip?.ownerId) memberUidSet.add(trip.ownerId);
    if (trip?.members) {
      for (const memberUid of Object.keys(trip.members)) {
        if (memberUid) memberUidSet.add(memberUid);
      }
    }
  }

  const profileMap: Record<string, PublicUserProfile> = {};
  for (const memberUid of memberUidSet) {
    const cached = getCachedPublicMemberProfile(memberUid);
    if (cached) profileMap[memberUid] = cached;
  }
  if (memberUidSet.size > 0) {
    try {
      const fetched = await fetchPublicMemberProfiles(Array.from(memberUidSet));
      Object.assign(profileMap, fetched);
    } catch {
      // Offline fallback to cached profiles
    }
  }

  const resolveMemberCsvName = (memberUid: string, trip?: Trip): string => {
    if (!memberUid) return '';
    if (resolvedUid && memberUid === resolvedUid) {
      return (
        auth.currentUser?.displayName?.trim() ||
        profileMap[memberUid]?.displayName?.trim() ||
        'You'
      );
    }
    const profile = profileMap[memberUid];
    if (profile?.displayName?.trim()) return profile.displayName.trim();
    if (trip?.ownerId === memberUid) return 'Owner';
    return 'Member';
  };

  expenses.sort((a, b) => a.date.localeCompare(b.date));

  const defaultCurrency = await getStoredDefaultCurrency();

  const headers = [
    'Date',
    'Trip',
    'Category',
    'Note',
    'Original Amount',
    'Original Currency',
    'Locked FX Rate',
    'Home Currency Amount',
    'Home Currency',
    'Converted Amount',
    'Default Currency',
    'Paid By',
    'Split Between',
  ];

  const rows = expenses.map((exp) => {
    const trip = tripMap.get(exp.tripId);
    const homeCurrency = normalizeCurrencyCode(trip?.currency, 'SGD');
    const expCurrency = normalizeCurrencyCode(exp.currency, homeCurrency);
    const homeAmount = trip
      ? Number(resolveExpenseHomeAmount(exp, trip).toFixed(2))
      : exp.amount;
    const lockedFxDisplay =
      exp.lockedFxRate !== undefined && Number.isFinite(exp.lockedFxRate)
        ? exp.lockedFxRate
        : expCurrency === homeCurrency
          ? 1
          : '';

    const converted = trip
      ? Number(
          convertExpenseToDisplayCurrency(
            exp.amount,
            exp.currency,
            trip,
            defaultCurrency
          ).toFixed(2)
        )
      : exp.amount;

    const isCollaborativeExpense = Boolean(
      trip?.cloudId || exp.paidBy || (exp.splitBetween && exp.splitBetween.length > 0)
    );

    let paidByLabel = '';
    let splitBetweenLabel = 'Personal';

    if (isCollaborativeExpense) {
      const payerUid = trip
        ? getExpensePayerUid(exp, trip)
        : (exp.paidBy ?? resolvedUid ?? '');
      const splitUids = trip
        ? getExpenseSplitBetween(exp, trip, payerUid || resolvedUid)
        : (exp.splitBetween ?? []);
      paidByLabel = payerUid ? resolveMemberCsvName(payerUid, trip) : '';
      splitBetweenLabel =
        splitUids.length > 0
          ? splitUids.map((u) => resolveMemberCsvName(u, trip)).join('; ')
          : paidByLabel || 'Personal';
    } else if (resolvedUid) {
      paidByLabel = resolveMemberCsvName(resolvedUid, trip);
    } else {
      paidByLabel = 'You';
    }

    return [
      escapeCSV(exp.date),
      escapeCSV(trip?.name ?? `Trip #${exp.tripId}`),
      escapeCSV(exp.category),
      escapeCSV(exp.note),
      escapeCSV(exp.amount),
      escapeCSV(exp.currency),
      escapeCSV(lockedFxDisplay),
      escapeCSV(homeAmount),
      escapeCSV(homeCurrency),
      escapeCSV(converted),
      escapeCSV(defaultCurrency),
      escapeCSV(paidByLabel),
      escapeCSV(splitBetweenLabel),
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const dateStamp = getLocalISODate(0);
  const selectedTrip = tripId !== undefined ? tripMap.get(tripId) : undefined;
  const slug = selectedTrip
    ? selectedTrip.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    : 'all-trips';

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerFileDownload(blob, `tripmate-expenses-${slug}-${dateStamp}.csv`);
  return expenses.length;
}
