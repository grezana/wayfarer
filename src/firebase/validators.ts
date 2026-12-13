import {
  Timestamp,
  deleteField,
  serverTimestamp,
  type DocumentData,
  type UpdateData,
} from 'firebase/firestore';
import type {
  ActivityTargetType,
  ChecklistItem,
  CommentTargetType,
  Expense,
  ExpenseCategory,
  FlightDetails,
  LodgingDetails,
  NewChecklistItem,
  NewExpense,
  NewPlace,
  NewTrip,
  NewTripSettlement,
  Place,
  PlaceCategory,
  PlaceStatus,
  TransitDetails,
  Trip,
  TripDocument,
  TripRole,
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

export type CollabIdPrefix =
  | 'trp'
  | 'stp'
  | 'exp'
  | 'stl'
  | 'pkg'
  | 'nt'
  | 'cmt'
  | 'act'
  | 'inv';

export function generateCollabId(prefix: CollabIdPrefix): string {
  const ts = Date.now().toString(36);
  let rand = '';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    rand = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  } else {
    rand =
      Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8);
  }
  return `${prefix}_${ts}_${rand}`.slice(0, 128);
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

const VALID_COMMENT_TARGET_TYPES: CommentTargetType[] = [
  'trip',
  'stop',
  'expense',
  'note',
];

const VALID_ACTIVITY_TARGET_TYPES: ActivityTargetType[] = [
  'trip',
  'stop',
  'expense',
  'packing',
  'note',
  'comment',
  'member',
  'invite',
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

function sanitizeMembersMap(
  ownerId: string,
  members?: Record<string, TripRole>
): Record<string, TripRole> {
  const clean: Record<string, TripRole> = { [ownerId]: 'owner' };
  if (!members) return clean;
  for (const [memberUid, role] of Object.entries(members)) {
    if (Object.keys(clean).length >= 50) break;
    const trimmedUid = memberUid.trim();
    if (!trimmedUid || trimmedUid === ownerId) continue;
    if (role === 'editor' || role === 'viewer') {
      clean[trimmedUid] = role;
    }
  }
  return clean;
}

export function buildCollabTripCreatePayload(
  uid: string,
  data: Omit<NewTrip, 'ownerId' | 'members'> & { hideBudgetFromViewers?: boolean }
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    members: { [uid]: 'owner' as TripRole },
    hideBudgetFromViewers: Boolean(data.hideBudgetFromViewers),
    name: clampStr(data.name, 120, 'Untitled Trip'),
    destination: clampStr(data.destination, 160, 'Destination'),
    startDate: normalizeDate(data.startDate),
    endDate: normalizeDate(data.endDate),
    currency: clampStr(data.currency.toUpperCase(), 10, 'SGD'),
    budget: clampNum(data.budget, 0, 1000000000, 0),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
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

export function buildCollabTripUpdatePayload(
  uid: string,
  changes: Partial<Omit<Trip, 'id' | 'createdAt'>>,
  options?: { isOwner?: boolean; ownerId?: string }
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
    updatedBy: uid,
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

  if (options?.isOwner) {
    if ('hideBudgetFromViewers' in changes && changes.hideBudgetFromViewers !== undefined) {
      payload.hideBudgetFromViewers = Boolean(changes.hideBudgetFromViewers);
    }
    if ('deleted' in changes && changes.deleted !== undefined) {
      payload.deleted = Boolean(changes.deleted);
    }
    if ('members' in changes && changes.members !== undefined) {
      payload.members = sanitizeMembersMap(options.ownerId ?? uid, changes.members);
    }
  }

  return payload;
}

export function buildCollabStopCreatePayload(
  uid: string,
  data: Omit<NewPlace, 'tripId'>
): Record<string, unknown> {
  const category = VALID_PLACE_CATEGORIES.includes(data.category)
    ? data.category
    : 'other';

  const payload: Record<string, unknown> = {
    day: Math.trunc(clampNum(data.day, 0, 365, 1)),
    order: Math.trunc(clampNum(data.order, 0, 5000, 0)),
    name: clampStr(data.name, 200, 'Stop'),
    lat: clampNum(data.lat, -90, 90, 0),
    lng: clampNum(data.lng, -180, 180, 0),
    category,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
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

export function buildCollabStopUpdatePayload(
  uid: string,
  changes: Partial<Omit<Place, 'id' | 'tripId'>>
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
    updatedBy: uid,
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
  if ('deleted' in changes && changes.deleted !== undefined) {
    payload.deleted = Boolean(changes.deleted);
  }

  return payload;
}

function sanitizeSplitBetween(uids: string[] | undefined): string[] | undefined {
  if (!Array.isArray(uids) || uids.length === 0) return undefined;
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const raw of uids) {
    if (clean.length >= 50) break;
    const trimmed = typeof raw === 'string' ? raw.trim().slice(0, 128) : '';
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      clean.push(trimmed);
    }
  }
  return clean.length > 0 ? clean : undefined;
}

export function buildCollabExpenseCreatePayload(
  uid: string,
  data: Omit<NewExpense, 'tripId'>,
  stopCloudId?: string
): Record<string, unknown> {
  const category = VALID_EXPENSE_CATEGORIES.includes(data.category)
    ? data.category
    : 'other';

  const payload: Record<string, unknown> = {
    amount: clampNum(data.amount, 0.0001, 1000000000, 0.01),
    currency: clampStr(data.currency.toUpperCase(), 10, 'SGD'),
    category,
    date: normalizeDate(data.date),
    note: clampStr(data.note, 300),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
  };

  const resolvedStopId = (stopCloudId ?? data.stopId)?.trim();
  if (resolvedStopId) {
    payload.stopId = clampStr(resolvedStopId, 128);
  }
  if (data.paidBy?.trim()) {
    payload.paidBy = clampStr(data.paidBy, 120);
  }
  const cleanSplit = sanitizeSplitBetween(data.splitBetween);
  if (cleanSplit) {
    payload.splitBetween = cleanSplit;
  }
  if (
    data.lockedFxRate !== undefined &&
    Number.isFinite(data.lockedFxRate) &&
    data.lockedFxRate > 0
  ) {
    payload.lockedFxRate = clampNum(data.lockedFxRate, 0.000001, 10000000, 1);
  }
  if (data.lockedHomeCurrency?.trim()) {
    payload.lockedHomeCurrency = clampStr(data.lockedHomeCurrency.toUpperCase(), 10, 'SGD');
  }

  return payload;
}

export function buildCollabExpenseUpdatePayload(
  uid: string,
  changes: Partial<Omit<Expense, 'id' | 'tripId'>>,
  stopCloudId?: string | null
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
    updatedBy: uid,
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
  if (stopCloudId !== undefined) {
    payload.stopId = stopCloudId?.trim() ? clampStr(stopCloudId, 128) : deleteField();
  } else if ('stopId' in changes) {
    payload.stopId = changes.stopId?.trim()
      ? clampStr(changes.stopId, 128)
      : deleteField();
  }
  if ('paidBy' in changes) {
    payload.paidBy = changes.paidBy?.trim()
      ? clampStr(changes.paidBy, 120)
      : deleteField();
  }
  if ('splitBetween' in changes) {
    const cleanSplit = sanitizeSplitBetween(changes.splitBetween);
    payload.splitBetween = cleanSplit ?? deleteField();
  }
  if ('lockedFxRate' in changes) {
    payload.lockedFxRate =
      changes.lockedFxRate !== undefined &&
      Number.isFinite(changes.lockedFxRate) &&
      changes.lockedFxRate > 0
        ? clampNum(changes.lockedFxRate, 0.000001, 10000000, 1)
        : deleteField();
  }
  if ('lockedHomeCurrency' in changes) {
    payload.lockedHomeCurrency = changes.lockedHomeCurrency?.trim()
      ? clampStr(changes.lockedHomeCurrency.toUpperCase(), 10, 'SGD')
      : deleteField();
  }
  if ('deleted' in changes && changes.deleted !== undefined) {
    payload.deleted = Boolean(changes.deleted);
  }

  return payload;
}

export function buildCollabSettlementCreatePayload(
  uid: string,
  data: Omit<NewTripSettlement, 'tripId'>
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    fromUid: clampStr(data.fromUid, 128),
    toUid: clampStr(data.toUid, 128),
    amount: clampNum(data.amount, 0.01, 1000000000, 0.01),
    currency: clampStr(data.currency.toUpperCase(), 10, 'SGD'),
    date: normalizeDate(data.date),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
  };
  if (data.note?.trim()) {
    payload.note = clampStr(data.note, 300);
  }
  return payload;
}

export function buildCollabPackingCreatePayload(
  uid: string,
  data: Omit<NewChecklistItem, 'tripId'>
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    text: clampStr(data.text, 240, 'Item'),
    completed: Boolean(data.completed),
    order: Math.trunc(clampNum(data.order, 0, 5000, 0)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
  };

  if (data.category?.trim()) {
    payload.category = clampStr(data.category, 60);
  }

  return payload;
}

export function buildCollabPackingUpdatePayload(
  uid: string,
  changes: Partial<Omit<ChecklistItem, 'id' | 'tripId'>>
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
    updatedBy: uid,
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
  if ('deleted' in changes && changes.deleted !== undefined) {
    payload.deleted = Boolean(changes.deleted);
  }

  return payload;
}

export function buildCollabNoteCreatePayload(
  uid: string,
  data: {
    title: string;
    content: string;
    category?: string;
    reference?: string;
  }
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    title: clampStr(data.title, 160, 'Note'),
    content: (data.content ?? '').slice(0, 10000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
  };

  if (data.category?.trim()) {
    payload.category = clampStr(data.category, 40);
  }
  if (data.reference?.trim()) {
    payload.reference = clampStr(data.reference, 120);
  }

  return payload;
}

export function buildCollabNoteUpdatePayload(
  uid: string,
  changes: Partial<{
    title: string;
    content: string;
    category?: string;
    reference?: string;
    deleted?: boolean;
  }>
): UpdateData<DocumentData> {
  const payload: UpdateData<DocumentData> = {
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  if ('title' in changes && changes.title !== undefined) {
    payload.title = clampStr(changes.title, 160, 'Note');
  }
  if ('content' in changes && changes.content !== undefined) {
    payload.content = changes.content.slice(0, 10000);
  }
  if ('category' in changes) {
    payload.category = changes.category?.trim()
      ? clampStr(changes.category, 40)
      : deleteField();
  }
  if ('reference' in changes) {
    payload.reference = changes.reference?.trim()
      ? clampStr(changes.reference, 120)
      : deleteField();
  }
  if ('deleted' in changes && changes.deleted !== undefined) {
    payload.deleted = Boolean(changes.deleted);
  }

  return payload;
}

export function buildCollabCommentCreatePayload(
  uid: string,
  authorName: string,
  authorPhoto: string | null | undefined,
  data: {
    targetType: CommentTargetType;
    targetId?: string;
    text: string;
  }
): Record<string, unknown> {
  const targetType = VALID_COMMENT_TARGET_TYPES.includes(data.targetType)
    ? data.targetType
    : 'trip';
  const payload: Record<string, unknown> = {
    targetType,
    authorId: uid,
    authorName: clampStr(authorName, 120, 'Tripmate Member'),
    text: clampStr(data.text, 2000, '...'),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
  };

  if (data.targetId?.trim()) {
    payload.targetId = clampStr(data.targetId, 128);
  }
  if (authorPhoto?.trim()) {
    payload.authorPhoto = clampStr(authorPhoto, 500);
  }

  return payload;
}

export function buildCollabActivityCreatePayload(
  uid: string,
  actorName: string,
  data: {
    action: string;
    targetType: ActivityTargetType;
    targetId?: string;
    summary: string;
  }
): Record<string, unknown> {
  const targetType = VALID_ACTIVITY_TARGET_TYPES.includes(data.targetType)
    ? data.targetType
    : 'trip';
  const payload: Record<string, unknown> = {
    actorId: uid,
    actorName: clampStr(actorName, 120, 'Tripmate Member'),
    action: clampStr(data.action, 60, 'updated'),
    targetType,
    summary: clampStr(data.summary, 280, 'Updated trip'),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
  };

  if (data.targetId?.trim()) {
    payload.targetId = clampStr(data.targetId, 128);
  }

  return payload;
}

export function buildCollabInviteCreatePayload(
  uid: string,
  data: {
    role: Exclude<TripRole, 'owner'>;
    token: string;
    maxUses?: number;
    expiresAtMillis?: number;
  }
): Record<string, unknown> {
  const role: Exclude<TripRole, 'owner'> = data.role === 'viewer' ? 'viewer' : 'editor';
  const safeToken = clampStr(data.token.replace(/[^a-zA-Z0-9_-]/g, ''), 128);
  const token =
    safeToken.length >= 8 ? safeToken : `${generateCollabId('inv')}_tok`.slice(0, 48);

  const payload: Record<string, unknown> = {
    role,
    token,
    createdBy: uid,
    revoked: false,
    useCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
    deleted: false,
  };

  if (data.maxUses !== undefined) {
    payload.maxUses = Math.trunc(clampNum(data.maxUses, 1, 10000, 1));
  }
  if (data.expiresAtMillis !== undefined && Number.isFinite(data.expiresAtMillis)) {
    payload.expiresAt = Timestamp.fromMillis(data.expiresAtMillis);
  }

  return payload;
}

const INVITE_TOKEN_ALPHABET =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

export function generateInviteToken(length = 24): string {
  const safeLen = Math.max(16, Math.min(64, length));
  const bytes = new Uint8Array(safeLen);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < safeLen; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = 'tm_';
  for (let i = 0; i < safeLen - 3; i += 1) {
    out += INVITE_TOKEN_ALPHABET[bytes[i] % INVITE_TOKEN_ALPHABET.length];
  }
  return out;
}

export function buildPublicUserProfilePayload(user: {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}): Record<string, unknown> {
  const fallbackName = user.email ? user.email.split('@')[0] : 'Tripmate Member';
  const payload: Record<string, unknown> = {
    uid: clampStr(user.uid, 128),
    displayName: clampStr(user.displayName ?? undefined, 120, fallbackName || 'Tripmate Member'),
    updatedAt: serverTimestamp(),
  };
  if (user.photoURL?.trim()) {
    const cleanPhoto = user.photoURL.trim().slice(0, 500);
    if (/^https?:\/\//i.test(cleanPhoto)) {
      payload.photoURL = cleanPhoto;
    }
  }
  return payload;
}

export function buildInviteLinkPreviewPayload(
  uid: string,
  data: {
    tripId: string;
    inviteId: string;
    role: Exclude<TripRole, 'owner'>;
    inviterName: string;
    inviterPhoto?: string | null;
    tripName: string;
    tripDestination: string;
    tripStartDate: string;
    tripEndDate: string;
    tripCover?: string;
    expiresAtMillis?: number;
  }
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    tripId: clampStr(data.tripId, 128),
    inviteId: clampStr(data.inviteId, 128),
    role: data.role === 'viewer' ? 'viewer' : 'editor',
    inviterId: clampStr(uid, 128),
    inviterName: clampStr(data.inviterName, 120, 'Trip Owner'),
    tripName: clampStr(data.tripName, 120, 'Untitled Trip'),
    tripDestination: clampStr(data.tripDestination, 160, 'Destination'),
    tripStartDate: normalizeDate(data.tripStartDate),
    tripEndDate: normalizeDate(data.tripEndDate),
    revoked: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: clampStr(uid, 128),
    deleted: false,
  };

  if (data.inviterPhoto?.trim() && /^https?:\/\//i.test(data.inviterPhoto.trim())) {
    payload.inviterPhoto = data.inviterPhoto.trim().slice(0, 500);
  }
  const safeCover = sanitizeTripCover(data.tripCover);
  if (safeCover) {
    payload.tripCover = safeCover;
  }
  if (data.expiresAtMillis !== undefined && Number.isFinite(data.expiresAtMillis)) {
    payload.expiresAt = Timestamp.fromMillis(data.expiresAtMillis);
  }

  return payload;
}

export function buildRedemptionCreatePayload(
  uid: string,
  inviteId: string,
  token: string,
  role: Exclude<TripRole, 'owner'>
): Record<string, unknown> {
  return {
    uid: clampStr(uid, 128),
    inviteId: clampStr(inviteId, 128),
    token: clampStr(token, 128),
    role: role === 'viewer' ? 'viewer' : 'editor',
    redeemedAt: serverTimestamp(),
  };
}

export function buildCollabPresencePayload(user: {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}, active: boolean): Record<string, unknown> {
  const fallbackName = user.email ? user.email.split('@')[0] : 'Collaborator';
  const payload: Record<string, unknown> = {
    uid: clampStr(user.uid, 128),
    displayName: clampStr(user.displayName ?? undefined, 120, fallbackName || 'Collaborator'),
    active,
    lastSeen: serverTimestamp(),
  };
  if (user.photoURL?.trim()) {
    const cleanPhoto = user.photoURL.trim().slice(0, 500);
    if (/^https?:\/\//i.test(cleanPhoto)) {
      payload.photoURL = cleanPhoto;
    }
  }
  return payload;
}


