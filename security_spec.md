# Tripmate v2.0.0 Collaborative Firestore Security Specification

## 1. Data Invariants
1. **Verified Authentication Gate**: All operations require `request.auth != null` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: User email and currency settings in `/users/{userId}/private/profile` are strictly private to `userId`. Only non-PII `displayName` and `photoURL` are published to `/users/{userId}/public/profile` (`allow list: if false`).
3. **Members-Only Access**: Only UIDs present in `/trips/{tripId}.members` with a valid role (`owner`, `editor`, or `viewer`) can read a shared trip or its subcollections (`stops`, `expenses`, `packing`, `notes`, `comments`, `activity`, `invites`).
4. **Viewers Strictly Read-Only**: Members with role `viewer` cannot create, update, or delete `/trips/{tripId}` or any subcollection document. Furthermore, when `hideBudgetFromViewers == true`, viewers cannot read `/trips/{tripId}/expenses/*`.
5. **Owner-Only Role & Membership Governance**: Only the trip owner (`ownerId == request.auth.uid` and `members[request.auth.uid] == 'owner'`) can modify `members`, `hideBudgetFromViewers`, or `deleted` on `/trips/{tripId}`, transfer `ownerId` to an existing member, or manage `/trips/{tripId}/invites/*` and `/inviteLinks/*`. `createdAt` is immutable, owners cannot leave or self-demote without transferring ownership, and non-owner members may only remove their own UID from `members` when leaving a trip.
6. **Unguessable Invite Links & Atomic Redemption**: `/inviteLinks/{token}` requires `token.size() >= 16` with `allow list: if false` so invite links cannot be enumerated. Joining a trip requires writing an atomic batch that creates `/trips/{tripId}/redemptions/{request.auth.uid}` (validated against a non-revoked, non-expired, non-deleted `/trips/{tripId}/invites/{inviteId}`) alongside adding only `request.auth.uid` to `members` with exact `invite.role` (`editor` or `viewer`).
7. **Sync & Soft-Delete Metadata**: Every document in `/trips/{tripId}` and its collaborative subcollections MUST include `updatedAt == request.time`, `updatedBy == request.auth.uid`, and `deleted` (`bool`).
8. **Master Gate & Schema Validation**: Every subcollection write validates parent `/trips/{tripId}` existence (`deleted == false`) and member role, enforces strict `hasAll`/`hasOnly` keys, `.size()` bounds on all strings/maps/lists, and `isValidId()` on all document path IDs.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Trip Read**: Anonymous client attempts `get` on `/trips/trp_1001`.
2. **Non-Member Trip Read & List**: Authenticated `userC` (not in `members`) attempts `get` or `list` on `/trips/trp_1001`.
3. **Cross-User PII Profile Read**: Verified `userB` attempts `get` on `/users/userA/private/profile`, or `list` on `/users/userA/public`.
4. **Viewer Subcollection Write**: Member `viewerUser` attempts `create` or `update` on `/trips/trp_1001/stops/stp_1` or `/trips/trp_1001/comments/cmt_1`.
5. **Viewer Hidden Budget Read**: Member `viewerUser` attempts `get` or `list` on `/trips/trp_1001/expenses` when `hideBudgetFromViewers == true`.
6. **Editor Escalating Own Role / Editing Members**: Member `editorUser` attempts `update` on `/trips/trp_1001` changing `members.editorUser` to `'owner'`, transferring `ownerId`, or removing another member.
7. **Owner Self-Demotion**: `ownerUser` attempts `update` on `/trips/trp_1001` removing `ownerUser` from `members` or setting role to `'viewer'` without transferring ownership to an existing member.
8. **Shadow Field Injection**: `ownerUser` creates a trip or stop containing an undocumented key `isAdmin: true`.
9. **Forged Sync Metadata (`updatedAt` / `updatedBy` / missing `deleted`)**: `editorUser` creates a stop with client-provided `updatedAt`, spoofed `updatedBy: 'ownerUser'`, or missing `deleted` boolean.
10. **Non-Owner Invite Creation & Invite Link Enumeration**: `editorUser` attempts `create` on `/trips/trp_1001/invites/inv_1` or `userC` attempts `list` on `/inviteLinks`.
11. **Oversized Document ID / Expired or Escalated Invite Redemption**: `ownerUser` attempts `create` on `/trips/${'a'.repeat(200)}`, or `userC` redeems a `viewer` invite while requesting `'editor'` or `'owner'` role.
12. **Orphaned / Soft-Deleted Parent Subcollection Write**: `editorUser` attempts `create` on `/trips/trp_missing/stops/stp_1` or on a soft-deleted trip (`deleted == true`).

