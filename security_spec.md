# Wayfarer Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership & Verified Identity**: All user data lives under `/users/{userId}` and requires `request.auth != null`, `request.auth.uid == userId`, and `request.auth.token.email_verified == true`.
2. **PII Isolation**: User email, display name, and avatar URL are stored strictly inside `/users/{userId}/private/profile` and cannot be read or listed by any other user.
3. **Master Gate Consistency**: Places, expenses, and checklist items under `/users/{userId}/trips/{tripId}/*` cannot be created or updated unless the parent `/users/{userId}/trips/{tripId}` document exists and is owned by `request.auth.uid`, and `string(incoming().tripId) == tripId`.
4. **Immutable Ownership & Identity**: `ownerId`, `id`, `tripId`, and `createdAt` are immutable once created.
5. **Server Timestamp Integrity**: `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
6. **Strict Schema & Bounds**: Every string field has a `.size()` limit, numeric amounts and coordinates are range-checked, arrays/maps are bounded, and unknown/shadow keys are blocked via `hasOnly()`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Trip Read**: Anonymous client attempts `get` on `/users/userA/trips/1001`.
2. **Cross-User Trip List**: Verified `userB` attempts `list` on `/users/userA/trips`.
3. **Cross-User PII Profile Read**: Verified `userB` attempts `get` on `/users/userA/private/profile`.
4. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts `create` on `/users/userA/trips/1001`.
5. **Identity Spoofing on Create**: `userA` creates a trip under `/users/userA/trips/1001` with `ownerId: "userB"`.
6. **Shadow Field Injection**: `userA` creates a trip including an undocumented ghost key `isAdmin: true`.
7. **Forged Timestamp on Create**: `userA` creates a trip with client-supplied `createdAt` instead of `request.time`.
8. **Orphaned Subcollection Write**: `userA` creates a place under `/users/userA/trips/999999/places/1` where parent trip `999999` does not exist.
9. **Oversized Document ID Poisoning**: `userA` writes to `/users/userA/trips/${'a'.repeat(200)}`.
10. **Immutable Field Tampering**: `userA` updates an existing place and attempts to change `tripId` or `ownerId`.
11. **Value Type / Bounds Poisoning**: `userA` updates an expense with `amount: -50` or `currency: "TOOLONGCURRENCYCODE"`.
12. **Unbounded Array / String Attack**: `userA` updates a trip with a `notes` string > 10,000 characters or > 50 `documents`.
