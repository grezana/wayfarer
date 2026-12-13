import Dexie, { type EntityTable } from 'dexie';
import type {
  AppSettingRecord,
  ChecklistItem,
  Expense,
  Place,
  Trip,
  TripActivity,
  TripComment,
  TripInvite,
  TripNote,
  TripSettlement,
} from './types';

export class WayfarerDatabase extends Dexie {
  trips!: EntityTable<Trip, 'id'>;
  places!: EntityTable<Place, 'id'>;
  expenses!: EntityTable<Expense, 'id'>;
  checklistItems!: EntityTable<ChecklistItem, 'id'>;
  tripNotes!: EntityTable<TripNote, 'id'>;
  tripComments!: EntityTable<TripComment, 'id'>;
  tripActivity!: EntityTable<TripActivity, 'id'>;
  tripInvites!: EntityTable<TripInvite, 'id'>;
  tripSettlements!: EntityTable<TripSettlement, 'id'>;
  appSettings!: EntityTable<AppSettingRecord, 'key'>;

  constructor() {
    super('WayfarerDB');

    this.version(1).stores({
      trips: '++id, name, destination, startDate, endDate, updatedAt',
      places: '++id, tripId, day, order, category, [tripId+day]',
      expenses: '++id, tripId, category, date, placeId, [tripId+category], [tripId+date]',
      checklistItems: '++id, tripId, completed, order, [tripId+completed]',
    });

    this.version(2).stores({
      trips: '++id, name, destination, startDate, endDate, updatedAt',
      places: '++id, tripId, day, order, category, [tripId+day]',
      expenses: '++id, tripId, category, date, placeId, [tripId+category], [tripId+date]',
      checklistItems: '++id, tripId, completed, order, [tripId+completed]',
    });

    this.version(3).stores({
      trips: '++id, name, destination, startDate, endDate, updatedAt',
      places: '++id, tripId, day, order, category, [tripId+day]',
      expenses: '++id, tripId, category, date, placeId, [tripId+category], [tripId+date]',
      checklistItems: '++id, tripId, completed, order, [tripId+completed]',
    });

    this.version(4).stores({
      trips: '++id, name, destination, startDate, endDate, updatedAt',
      places: '++id, tripId, day, order, category, [tripId+day]',
      expenses: '++id, tripId, category, date, placeId, [tripId+category], [tripId+date]',
      checklistItems: '++id, tripId, completed, order, [tripId+completed]',
      appSettings: 'key',
    });

    this.version(5).stores({
      trips: '++id, cloudId, ownerId, name, destination, startDate, endDate, updatedAt, deleted',
      places: '++id, cloudId, tripId, day, order, category, [tripId+day], deleted',
      expenses:
        '++id, cloudId, tripId, category, date, placeId, [tripId+category], [tripId+date], deleted',
      checklistItems: '++id, cloudId, tripId, completed, order, [tripId+completed], deleted',
      tripNotes: '++id, cloudId, tripId, updatedAt, deleted',
      tripComments: '++id, cloudId, tripId, targetType, targetId, createdAt, deleted',
      tripActivity: '++id, cloudId, tripId, createdAt, deleted',
      tripInvites: '++id, cloudId, tripId, token, revoked, deleted',
      appSettings: 'key',
    });

    this.version(6).stores({
      trips: '++id, cloudId, ownerId, name, destination, startDate, endDate, updatedAt, deleted',
      places: '++id, cloudId, tripId, day, order, category, [tripId+day], deleted',
      expenses:
        '++id, cloudId, tripId, category, date, placeId, [tripId+category], [tripId+date], deleted',
      checklistItems: '++id, cloudId, tripId, completed, order, [tripId+completed], deleted',
      tripNotes: '++id, cloudId, tripId, updatedAt, deleted',
      tripComments: '++id, cloudId, tripId, targetType, targetId, createdAt, deleted',
      tripActivity: '++id, cloudId, tripId, createdAt, deleted',
      tripInvites: '++id, cloudId, tripId, token, revoked, deleted',
      tripSettlements: '++id, cloudId, tripId, fromUid, toUid, date, createdAt, deleted',
      appSettings: 'key',
    });
  }

  async deleteTripCascade(tripId: number): Promise<void> {
    await this.transaction(
      'rw',
      [
        this.trips,
        this.places,
        this.expenses,
        this.checklistItems,
        this.tripNotes,
        this.tripComments,
        this.tripActivity,
        this.tripInvites,
        this.tripSettlements,
      ],
      async () => {
        await this.places.where('tripId').equals(tripId).delete();
        await this.expenses.where('tripId').equals(tripId).delete();
        await this.checklistItems.where('tripId').equals(tripId).delete();
        await this.tripNotes.where('tripId').equals(tripId).delete();
        await this.tripComments.where('tripId').equals(tripId).delete();
        await this.tripActivity.where('tripId').equals(tripId).delete();
        await this.tripInvites.where('tripId').equals(tripId).delete();
        await this.tripSettlements.where('tripId').equals(tripId).delete();
        await this.trips.delete(tripId);
      }
    );
  }
}

export const db = new WayfarerDatabase();
export * from './types';
export * from './hooks';