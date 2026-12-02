/**
 * Security test specification verifying the "Dirty Dozen" payloads against firestore.rules.
 * Compatible with @firebase/rules-unit-testing when run against the Firebase Emulator Suite.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  actorUid: string | null;
  emailVerified: boolean;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Trip Read',
    actorUid: null,
    emailVerified: false,
    operation: 'get',
    path: '/users/userA/trips/1001',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User Trip List',
    actorUid: 'userB',
    emailVerified: true,
    operation: 'list',
    path: '/users/userA/trips',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-User PII Profile Read',
    actorUid: 'userB',
    emailVerified: true,
    operation: 'get',
    path: '/users/userA/private/profile',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified Email Write',
    actorUid: 'userA',
    emailVerified: false,
    operation: 'create',
    path: '/users/userA/trips/1001',
    payload: {
      id: 1001,
      ownerId: 'userA',
      name: 'Unverified Trip',
      destination: 'Tokyo',
      startDate: '2026-12-01',
      endDate: '2026-12-05',
      currency: 'SGD',
      budget: 1000,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing on Create',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA/trips/1001',
    payload: {
      id: 1001,
      ownerId: 'userB',
      name: 'Spoofed Trip',
      destination: 'Tokyo',
      startDate: '2026-12-01',
      endDate: '2026-12-05',
      currency: 'SGD',
      budget: 1000,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA/trips/1001',
    payload: {
      id: 1001,
      ownerId: 'userA',
      name: 'Shadow Trip',
      destination: 'Tokyo',
      startDate: '2026-12-01',
      endDate: '2026-12-05',
      currency: 'SGD',
      budget: 1000,
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Forged Timestamp on Create',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA/trips/1001',
    payload: {
      id: 1001,
      ownerId: 'userA',
      name: 'Forged Timestamp',
      destination: 'Tokyo',
      startDate: '2026-12-01',
      endDate: '2026-12-05',
      currency: 'SGD',
      budget: 1000,
      createdAt: 1700000000000,
      updatedAt: 1700000000000,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Orphaned Subcollection Write',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: '/users/userA/trips/999999/places/1',
    payload: {
      id: 1,
      ownerId: 'userA',
      tripId: 999999,
      day: 1,
      order: 0,
      name: 'Orphan Stop',
      lat: 0,
      lng: 0,
      category: 'sightseeing',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized Document ID Poisoning',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'create',
    path: `/users/userA/trips/${'a'.repeat(200)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Field Tampering',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'update',
    path: '/users/userA/trips/1001/places/1',
    payload: {
      tripId: 1002,
      ownerId: 'userB',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value Type / Bounds Poisoning',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'update',
    path: '/users/userA/trips/1001/expenses/1',
    payload: {
      amount: -50,
      currency: 'TOOLONGCURRENCYCODE',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unbounded Array / String Attack',
    actorUid: 'userA',
    emailVerified: true,
    operation: 'update',
    path: '/users/userA/trips/1001',
    payload: {
      notes: 'x'.repeat(10001),
    },
    expected: 'PERMISSION_DENIED',
  },
];
