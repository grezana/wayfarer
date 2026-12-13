export type PlaceCategory =
  | 'sightseeing'
  | 'food'
  | 'lodging'
  | 'flights'
  | 'transit'
  | 'activity'
  | 'shopping'
  | 'other';

export type PlaceStatus = 'plan' | 'completed' | 'cancelled';

export type ExpenseCategory =
  | 'flights'
  | 'lodging'
  | 'food'
  | 'transit'
  | 'activities'
  | 'shopping'
  | 'other';

export type DocumentType = 'flight' | 'hotel' | 'ticket' | 'id' | 'other';

export type TripRole = 'owner' | 'editor' | 'viewer';

export interface TripDocument {
  id: string;
  title: string;
  type: DocumentType;
  reference?: string;
  details?: string;
}

export interface Trip {
  id?: number;
  cloudId?: string;
  isShared?: boolean;
  ownerId?: string;
  members?: Record<string, TripRole>;
  hideBudgetFromViewers?: boolean;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  currency: string;
  budget: number;
  exchangeRates?: Record<string, number>;
  notes?: string;
  documents?: TripDocument[];
  cover?: string;
  createdAt: number;
  updatedAt: number;
  updatedBy?: string;
  deleted?: boolean;
}

export interface FlightDetails {
  airline: string;
  flightNumber: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  direction?: 'departure' | 'arrival' | 'connecting';
  pnr?: string;
  bookingCode?: string;
  terminal?: string;
  gate?: string;
}

export interface LodgingDetails {
  hotelName: string;
  checkInDate: string;
  checkInTime: string;
  checkOutDate: string;
  checkOutTime: string;
}

export interface TransitDetails {
  from: string;
  to: string;
  mode?: string;
}

export interface Place {
  id?: number;
  cloudId?: string;
  tripId: number;
  day: number;
  order: number;
  name: string;
  lat: number;
  lng: number;
  notes?: string;
  time?: string;
  category: PlaceCategory;
  status?: PlaceStatus;
  flightDetails?: FlightDetails;
  lodgingDetails?: LodgingDetails;
  transitDetails?: TransitDetails;
  createdAt?: number;
  updatedAt?: number;
  updatedBy?: string;
  deleted?: boolean;
}

export interface Expense {
  id?: number;
  cloudId?: string;
  tripId: number;
  amount: number;
  currency: string;
  category: ExpenseCategory;
  date: string;
  note: string;
  placeId?: number;
  stopId?: string;
  paidBy?: string;
  splitBetween?: string[];
  lockedFxRate?: number;
  lockedHomeCurrency?: string;
  createdAt?: number;
  updatedAt?: number;
  updatedBy?: string;
  deleted?: boolean;
}

export interface ChecklistItem {
  id?: number;
  cloudId?: string;
  tripId: number;
  text: string;
  completed: boolean;
  category?: string;
  order: number;
  createdAt?: number;
  updatedAt?: number;
  updatedBy?: string;
  deleted?: boolean;
}

export interface TripNote {
  id?: number;
  cloudId?: string;
  tripId: number;
  title: string;
  content: string;
  category?: string;
  reference?: string;
  createdAt: number;
  updatedAt: number;
  updatedBy?: string;
  deleted?: boolean;
}

export type CommentTargetType = 'trip' | 'stop' | 'expense' | 'note';

export interface TripComment {
  id?: number;
  cloudId?: string;
  tripId: number;
  targetType: CommentTargetType;
  targetId?: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  text: string;
  createdAt: number;
  updatedAt: number;
  updatedBy?: string;
  deleted?: boolean;
}

export type ActivityTargetType =
  | 'trip'
  | 'stop'
  | 'expense'
  | 'packing'
  | 'note'
  | 'comment'
  | 'member'
  | 'invite';

export interface TripActivity {
  id?: number;
  cloudId?: string;
  tripId: number;
  actorId: string;
  actorName: string;
  action: string;
  targetType: ActivityTargetType;
  targetId?: string;
  summary: string;
  createdAt: number;
  updatedAt: number;
  updatedBy?: string;
  deleted?: boolean;
}

export interface TripInvite {
  id?: number;
  cloudId?: string;
  tripId: number;
  role: Exclude<TripRole, 'owner'>;
  token: string;
  createdBy: string;
  revoked: boolean;
  useCount: number;
  maxUses?: number;
  expiresAt?: number;
  createdAt: number;
  updatedAt: number;
  updatedBy?: string;
  deleted?: boolean;
}

export interface TripSettlement {
  id?: number;
  cloudId?: string;
  tripId: number;
  fromUid: string;
  toUid: string;
  amount: number;
  currency: string;
  note?: string;
  date: string;
  createdAt: number;
  updatedAt: number;
  updatedBy?: string;
  deleted?: boolean;
}

export type NewTrip = Omit<Trip, 'id' | 'createdAt' | 'updatedAt'>;
export type NewPlace = Omit<Place, 'id'>;
export type NewExpense = Omit<Expense, 'id'>;
export type NewChecklistItem = Omit<ChecklistItem, 'id'>;
export type NewTripSettlement = Omit<TripSettlement, 'id'>;

export interface AppSettingRecord<T = unknown> {
  key: string;
  value: T;
  updatedAt: number;
}

export function getTripRole(
  trip: Pick<Trip, 'cloudId' | 'ownerId' | 'members'> | undefined | null,
  uid?: string
): TripRole | null {
  if (!trip) return null;
  if (!trip.cloudId) return 'owner';
  if (!uid) return null;
  const memberRole = trip.members?.[uid];
  if (memberRole === 'owner' || memberRole === 'editor' || memberRole === 'viewer') {
    return memberRole;
  }
  if (trip.ownerId === uid) return 'owner';
  return null;
}

export function isTripOwner(
  trip: Pick<Trip, 'cloudId' | 'ownerId' | 'members'> | undefined | null,
  uid?: string
): boolean {
  return getTripRole(trip, uid) === 'owner';
}

export function canEditTrip(
  trip: Pick<Trip, 'cloudId' | 'ownerId' | 'members'> | undefined | null,
  uid?: string
): boolean {
  const role = getTripRole(trip, uid);
  return role === 'owner' || role === 'editor';
}

export function canViewTripBudget(
  trip:
    | Pick<Trip, 'cloudId' | 'ownerId' | 'members' | 'hideBudgetFromViewers'>
    | undefined
    | null,
  uid?: string
): boolean {
  const role = getTripRole(trip, uid);
  if (!role) return false;
  if (role === 'viewer' && trip?.hideBudgetFromViewers) return false;
  return true;
}
