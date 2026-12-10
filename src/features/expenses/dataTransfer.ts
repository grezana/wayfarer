import {
  db,
  type ChecklistItem,
  type Expense,
  type Place,
  type Trip,
} from '../../db';
import { getStoredDefaultCurrency } from '../../db/settingsStorage';
import { getLocalISODate } from '../../utils/localDate';
import { convertExpenseToDisplayCurrency } from './expenseCategories';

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

export async function exportWayfarerBackupJSON(
  uid?: string
): Promise<WayfarerBackupPayload> {
  let trips: Trip[];
  let places: Place[];
  let expenses: Expense[];
  let checklistItems: ChecklistItem[];

  if (uid) {
    const { fetchAllCloudData } = await import('../../firebase/syncService');
    const cloud = await fetchAllCloudData(uid);
    trips = cloud.trips;
    places = cloud.places;
    expenses = cloud.expenses;
    checklistItems = cloud.checklistItems;
  } else {
    [trips, places, expenses, checklistItems] = await Promise.all([
      db.trips.toArray(),
      db.places.toArray(),
      db.expenses.toArray(),
      db.checklistItems.toArray(),
    ]);
  }

  const payload: WayfarerBackupPayload = {
    app: 'Tripmate',
    version: 3,
    exportedAt: new Date().toISOString(),
    data: {
      trips,
      places,
      expenses,
      checklistItems,
    },
  };

  const dateStamp = getLocalISODate(0);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  triggerFileDownload(blob, `tripmate-backup-${dateStamp}.json`);
  try {
    const { recordLastBackupTimestamp } = await import('../../db/settingsStorage');
    await recordLastBackupTimestamp();
  } catch {
    // non-fatal
  }
  return payload;
}

export async function importWayfarerBackupJSON(
  file: File,
  mode: 'merge' | 'replace',
  uid?: string
): Promise<{ tripsCount: number; placesCount: number; expensesCount: number }> {
  const rawText = await file.text();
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

  const trips = candidate.data.trips;
  const places = candidate.data.places;
  const expenses = candidate.data.expenses;
  const checklistItems = Array.isArray(candidate.data.checklistItems)
    ? candidate.data.checklistItems
    : [];

  if (uid) {
    const { clearAllCloudTrips, writeTripBundleCloud } = await import(
      '../../firebase/syncService'
    );
    if (mode === 'replace') {
      await clearAllCloudTrips(uid);
    }

    for (const trip of trips) {
      const tid = trip.id;
      const tripPlaces = places.filter((p) => p.tripId === tid);
      const tripExpenses = expenses.filter((e) => e.tripId === tid);
      const tripChecklist = checklistItems.filter((c) => c.tripId === tid);
      await writeTripBundleCloud(
        uid,
        trip,
        tripPlaces,
        tripExpenses,
        tripChecklist,
        mode === 'merge'
      );
    }

    return {
      tripsCount: trips.length,
      placesCount: places.length,
      expensesCount: expenses.length,
    };
  }

  await db.transaction(
    'rw',
    [db.trips, db.places, db.expenses, db.checklistItems],
    async () => {
      if (mode === 'replace') {
        await Promise.all([
          db.trips.clear(),
          db.places.clear(),
          db.expenses.clear(),
          db.checklistItems.clear(),
        ]);
      }

      if (trips.length > 0) await db.trips.bulkPut(trips);
      if (places.length > 0) await db.places.bulkPut(places);
      if (expenses.length > 0) await db.expenses.bulkPut(expenses);
      if (checklistItems.length > 0) await db.checklistItems.bulkPut(checklistItems);
    }
  );

  return {
    tripsCount: trips.length,
    placesCount: places.length,
    expensesCount: expenses.length,
  };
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
  let trips: Trip[];
  let expenses: Expense[];

  if (uid) {
    const { fetchAllCloudData } = await import('../../firebase/syncService');
    const cloud = await fetchAllCloudData(uid);
    trips = cloud.trips;
    expenses =
      tripId !== undefined
        ? cloud.expenses.filter((e) => e.tripId === tripId)
        : cloud.expenses;
  } else {
    trips = await db.trips.toArray();
    expenses =
      tripId !== undefined
        ? await db.expenses.where('tripId').equals(tripId).toArray()
        : await db.expenses.toArray();
  }

  const tripMap = new Map<number, Trip>();
  trips.forEach((t) => {
    if (t.id !== undefined) tripMap.set(t.id, t);
  });

  expenses.sort((a, b) => a.date.localeCompare(b.date));

  const defaultCurrency = await getStoredDefaultCurrency();

  const headers = [
    'Date',
    'Trip',
    'Category',
    'Note',
    'Original Amount',
    'Original Currency',
    'Converted Amount',
    'Default Currency',
  ];

  const rows = expenses.map((exp) => {
    const trip = tripMap.get(exp.tripId);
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

    return [
      escapeCSV(exp.date),
      escapeCSV(trip?.name ?? `Trip #${exp.tripId}`),
      escapeCSV(exp.category),
      escapeCSV(exp.note),
      escapeCSV(exp.amount),
      escapeCSV(exp.currency),
      escapeCSV(converted),
      escapeCSV(defaultCurrency),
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
