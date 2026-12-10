import {
  Timestamp,
  deleteField,
  serverTimestamp,
  type DocumentData,
  type UpdateData,
} from 'firebase/firestore';
import type {
  ChecklistItem,
  Expense,
  ExpenseCategory,
  FlightDetails,
  LodgingDetails,
  NewChecklistItem,
  NewExpense,
  NewPlace,
  NewTrip,
  Place,
  PlaceCategory,
  PlaceStatus,
  TransitDetails,
  Trip,
  TripDocument,
} from '../db/types';
import { getLocalISODate } from '../utils/localDate';

let lastIdSeed = 0;

export function generateEntityId(): number {
  const candidate = Date.now() * 1000 + Math.floor(Math.random() * 1000);
  if (candidate <= lastIdSeed) {
    lastIdSeed += 1;
    return lastIdSeed;
  }
  lastIdSeed = candidate;
  return candidate;
}

export function timestampToMillis(value: unknown, fallback = Date.now()): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value instanceof Timestamp) return value.toMillis();
  if (
    value &&
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof (value as { toMillis?: unknown }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return fallback;
}

const VALID_PLACE_CATEGORIES: PlaceCategory[] = [
  'sightseeing',
  'food',
  'lodging',
  'flights',
  'transit',
  'activity',
  'shopping',
  'other',
];

const VALID_PLACE_STATUSES: PlaceStatus[] = ['plan', 'completed', 'cancelled'];

const VALID_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'flights',
  'lodging',
  'food',
  'transit',
  'activities',
  'shopping',
  'other',
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function clampStr(value: string | undefined, maxLen: number, fallback = ''): string {
  const trimmed = (value ?? '').trim();
  const effective = trimmed.length > 0 ? trimmed : fallback.trim();
  return effective.slice(0, maxLen);
}

function normalizeDate(value: string | undefined): string {
  if (value && ISO_DATE_RE.test(value)) return value;
  return getLocalISODate(0);
}

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function sanitizeExchangeRates(
  rates: Record<string, number> | undefined
): Record<string, number> | undefined {
  if (!rates || typeof rates !== 'object') return undefined;
  const result: Record<string, number> = {};
  let count = 0;
  for (const [rawCode, rawVal] of Object.entries(rates)) {
    if (count >= 40) break;
    const code = rawCode.trim().toUpperCase().slice(0, 10);
    const val = Number(rawVal);
    if (code && Number.isFinite(val) && val > 0) {
      result[code] = val;
      count += 1;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

function sanitizeDocuments(docs: TripDocument[] | undefined): TripDocument[] | undefined {
  if (!Array.isArray(docs) || docs.length === 0) return undefined;
  return docs.slice(0, 50).map((doc, idx) => {
    const clean: TripDocument = {
      id: clampStr(doc.id, 64, `doc-${idx + 1}`),
      title: clampStr(doc.title, 120, 'Document'),
      type: doc.type ?? 'other',
    };
    const ref = clampStr(doc.reference, 120);
    if (ref) clean.reference = ref;
    const details = clampStr(doc.details, 500);
    if (details) clean.details = details;
    return clean;
  });
}

function sanitizeFlightDetails(
  details: FlightDetails | undefined
): FlightDetails | undefined {
  if (!details) return undefined;
  const clean: FlightDetails = {
    airline: clampStr(details.airline, 80, 'Airline'),
    flightNumber: clampStr(details.flightNumber, 30, 'FL'),
    from: clampStr(details.from, 80, '---'),
    to: clampStr(details.to, 80, '---'),
    departureTime: clampStr(details.departureTime, 20),
    arrivalTime: clampStr(details.arrivalTime, 20),
  };
  if (details.direction) clean.direction = details.direction;
  if (details.pnr?.trim()) clean.pnr = clampStr(details.pnr, 40);
  if (details.bookingCode?.trim()) clean.bookingCode = clampStr(details.bookingCode, 60);
  if (details.terminal?.trim()) clean.terminal = clampStr(details.terminal, 20);
  if (details.gate?.trim()) clean.gate = clampStr(details.gate, 20);
  return clean;
}

function sanitizeLodgingDetails(
  details: LodgingDetails | undefined
): LodgingDetails | undefined {
  if (!details) return undefined;
  return {
    hotelName: clampStr(details.hotelName, 160, 'Stay'),
    checkInDate: normalizeDate(details.checkInDate),
    checkInTime: clampStr(details.checkInTime, 20),
    checkOutDate: normalizeDate(details.checkOutDate),
    checkOutTime: clampStr(details.checkOutTime, 20),
  };
}

function sanitizeTransitDetails(
  details: TransitDetails | undefined
): TransitDetails | undefined {
  if (!details) return undefined;
  const clean: TransitDetails = {
    from: clampStr(details.from, 120, 'Origin'),
    to: clampStr(details.to, 120, 'Destination'),
  };
  if (details.mode?.trim()) clean.mode = clampStr(details.mode, 60);
  return clean;
}

function sanitizeTripCover(rawCover: string | undefined): string {
  const trimmed = (rawCover ?? '').trim();
  if (!trimmed) return '';
  if (/^https:\/\//i.test(trimmed)) {
    return trimmed.length <= 1000 ? trimmed : '';
  }
  if (/^http:\/\//i.test(trimmed)) {
    const upgraded = `https://${trimmed.slice(7)}`;
    return upgraded.length <= 1000 ? upgraded : '';
  }
  if (/^[a-z0-9-]+$/i.test(trimmed)) {
    return clampStr(trimmed, 40);
  }
  return '';
}

export function buildTripCreatePayload(
  uid: string,
  id: number,
  data: NewTrip
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id: Math.trunc(id),
    ownerId: uid,
    name: clampStr(data.name, 120, 'Untitled Trip'),
    destination: clampStr(data.destination, 160, 'Destination'),
    startDate: normalizeDate(data.startDate),
    endDate: normalizeDate(data.endDate),
    currency: clampStr(data.currency.toUpperCase(), 10, 'SGD'),
    budget: clampNum(data.budget, 0, 1000000000, 0),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const rates = sanitizeExchangeRates(data.exchangeRates);
  if (rates) payload.exchangeRates = rates;
  if (data.notes !== undefined && data.notes.length > 0) {
    payload.notes = data.notes.slice(0, 10000);
  }
  const docs = sanitizeDocuments(data.documents);
  if (docs) payload.documents = docs;
  if (data.cover?.trim()) {
    const safeCover = sanitizeTripCover(data.cover);
    if (safeCover) payload.cover = safeCover;
  }

  return payload;
}

export function buildTripUpdatePayload(
  changes: Partial<Omit<Trip, 'id' | 'createdAt'>>
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
  };

  if ('name' in changes && changes.name !== undefined) {
    payload.name = clampStr(changes.name, 120, 'Untitled Trip');
  }
  if ('destination' in changes && changes.destination !== undefined) {
    payload.destination = clampStr(changes.destination, 160, 'Destination');
  }
  if ('startDate' in changes && changes.startDate !== undefined) {
    payload.startDate = normalizeDate(changes.startDate);
  }
  if ('endDate' in changes && changes.endDate !== undefined) {
    payload.endDate = normalizeDate(changes.endDate);
  }
  if ('currency' in changes && changes.currency !== undefined) {
    payload.currency = clampStr(changes.currency.toUpperCase(), 10, 'SGD');
  }
  if ('budget' in changes && changes.budget !== undefined) {
    payload.budget = clampNum(changes.budget, 0, 1000000000, 0);
  }
  if ('exchangeRates' in changes) {
    const rates = sanitizeExchangeRates(changes.exchangeRates);
    payload.exchangeRates = rates ?? deleteField();
  }
  if ('notes' in changes) {
    payload.notes =
      changes.notes !== undefined ? changes.notes.slice(0, 10000) : deleteField();
  }
  if ('documents' in changes) {
    const docs = sanitizeDocuments(changes.documents);
    payload.documents = docs ?? [];
  }
  if ('cover' in changes) {
    const safeCover = changes.cover?.trim() ? sanitizeTripCover(changes.cover) : '';
    payload.cover = safeCover || deleteField();
  }

  return payload;
}

export function buildPlaceCreatePayload(
  uid: string,
  id: number,
  data: NewPlace
): Record<string, unknown> {
  const category = VALID_PLACE_CATEGORIES.includes(data.category)
    ? data.category
    : 'other';

  const payload: Record<string, unknown> = {
    id: Math.trunc(id),
    ownerId: uid,
    tripId: Math.trunc(data.tripId),
    day: Math.trunc(clampNum(data.day, 0, 365, 1)),
    order: Math.trunc(clampNum(data.order, 0, 5000, 0)),
    name: clampStr(data.name, 200, 'Stop'),
    lat: clampNum(data.lat, -90, 90, 0),
    lng: clampNum(data.lng, -180, 180, 0),
    category,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (data.notes?.trim()) payload.notes = data.notes.trim().slice(0, 2000);
  if (data.time?.trim()) payload.time = clampStr(data.time, 20);
  if (data.status && VALID_PLACE_STATUSES.includes(data.status)) {
    payload.status = data.status;
  }
  const flight = sanitizeFlightDetails(data.flightDetails);
  if (flight) payload.flightDetails = flight;
  const lodging = sanitizeLodgingDetails(data.lodgingDetails);
  if (lodging) payload.lodgingDetails = lodging;
  const transit = sanitizeTransitDetails(data.transitDetails);
  if (transit) payload.transitDetails = transit;

  return payload;
}

export function buildPlaceUpdatePayload(
  changes: Partial<Omit<Place, 'id' | 'tripId'>>
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
  };

  if ('day' in changes && changes.day !== undefined) {
    payload.day = Math.trunc(clampNum(changes.day, 0, 365, 1));
  }
  if ('order' in changes && changes.order !== undefined) {
    payload.order = Math.trunc(clampNum(changes.order, 0, 5000, 0));
  }
  if ('name' in changes && changes.name !== undefined) {
    payload.name = clampStr(changes.name, 200, 'Stop');
  }
  if ('lat' in changes && changes.lat !== undefined) {
    payload.lat = clampNum(changes.lat, -90, 90, 0);
  }
  if ('lng' in changes && changes.lng !== undefined) {
    payload.lng = clampNum(changes.lng, -180, 180, 0);
  }
  if ('category' in changes && changes.category !== undefined) {
    payload.category = VALID_PLACE_CATEGORIES.includes(changes.category)
      ? changes.category
      : 'other';
  }
  if ('status' in changes) {
    payload.status =
      changes.status && VALID_PLACE_STATUSES.includes(changes.status)
        ? changes.status
        : deleteField();
  }
  if ('notes' in changes) {
    payload.notes = changes.notes?.trim()
      ? changes.notes.trim().slice(0, 2000)
      : deleteField();
  }
  if ('time' in changes) {
    payload.time = changes.time?.trim()
      ? clampStr(changes.time, 20)
      : deleteField();
  }
  if ('flightDetails' in changes) {
    const flight = sanitizeFlightDetails(changes.flightDetails);
    payload.flightDetails = flight ?? deleteField();
  }
  if ('lodgingDetails' in changes) {
    const lodging = sanitizeLodgingDetails(changes.lodgingDetails);
    payload.lodgingDetails = lodging ?? deleteField();
  }
  if ('transitDetails' in changes) {
    const transit = sanitizeTransitDetails(changes.transitDetails);
    payload.transitDetails = transit ?? deleteField();
  }

  return payload;
}

export function buildExpenseCreatePayload(
  uid: string,
  id: number,
  data: NewExpense
): Record<string, unknown> {
  const category = VALID_EXPENSE_CATEGORIES.includes(data.category)
    ? data.category
    : 'other';

  const payload: Record<string, unknown> = {
    id: Math.trunc(id),
    ownerId: uid,
    tripId: Math.trunc(data.tripId),
    amount: clampNum(data.amount, 0.0001, 1000000000, 0.01),
    currency: clampStr(data.currency.toUpperCase(), 10, 'SGD'),
    category,
    date: normalizeDate(data.date),
    note: clampStr(data.note, 300),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (data.placeId !== undefined && data.placeId > 0) {
    payload.placeId = Math.trunc(data.placeId);
  }
  if (data.paidBy?.trim()) {
    payload.paidBy = clampStr(data.paidBy, 120);
  }

  return payload;
}

export function buildExpenseUpdatePayload(
  changes: Partial<Omit<Expense, 'id' | 'tripId'>>
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
  };

  if ('amount' in changes && changes.amount !== undefined) {
    payload.amount = clampNum(changes.amount, 0.0001, 1000000000, 0.01);
  }
  if ('currency' in changes && changes.currency !== undefined) {
    payload.currency = clampStr(changes.currency.toUpperCase(), 10, 'SGD');
  }
  if ('category' in changes && changes.category !== undefined) {
    payload.category = VALID_EXPENSE_CATEGORIES.includes(changes.category)
      ? changes.category
      : 'other';
  }
  if ('date' in changes && changes.date !== undefined) {
    payload.date = normalizeDate(changes.date);
  }
  if ('note' in changes && changes.note !== undefined) {
    payload.note = clampStr(changes.note, 300);
  }
  if ('placeId' in changes) {
    payload.placeId =
      changes.placeId !== undefined && changes.placeId > 0
        ? Math.trunc(changes.placeId)
        : deleteField();
  }
  if ('paidBy' in changes) {
    payload.paidBy = changes.paidBy?.trim()
      ? clampStr(changes.paidBy, 120)
      : deleteField();
  }

  return payload;
}

export function buildChecklistCreatePayload(
  uid: string,
  id: number,
  data: NewChecklistItem
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id: Math.trunc(id),
    ownerId: uid,
    tripId: Math.trunc(data.tripId),
    text: clampStr(data.text, 240, 'Item'),
    completed: Boolean(data.completed),
    order: Math.trunc(clampNum(data.order, 0, 5000, 0)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (data.category?.trim()) {
    payload.category = clampStr(data.category, 60);
  }

  return payload;
}

export function buildChecklistUpdatePayload(
  changes: Partial<Omit<ChecklistItem, 'id' | 'tripId'>>
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
  };

  if ('text' in changes && changes.text !== undefined) {
    payload.text = clampStr(changes.text, 240, 'Item');
  }
  if ('completed' in changes && changes.completed !== undefined) {
    payload.completed = Boolean(changes.completed);
  }
  if ('order' in changes && changes.order !== undefined) {
    payload.order = Math.trunc(clampNum(changes.order, 0, 5000, 0));
  }
  if ('category' in changes) {
    payload.category = changes.category?.trim()
      ? clampStr(changes.category, 60)
      : deleteField();
  }

  return payload;
}
