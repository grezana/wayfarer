import type { PublicUserProfile } from '../../firebase/syncService';

export function extractFirstName(displayName: string | undefined, fallback = 'Member'): string {
  const clean = displayName?.trim();
  if (!clean) return fallback;
  const first = clean.split(/\s+/)[0];
  return first || fallback;
}

export function resolveMemberFirstName(
  uid: string | undefined,
  currentUid: string | undefined,
  profiles: Record<string, PublicUserProfile>,
  fallback = 'Collaborator'
): string | null {
  if (!uid) return null;
  if (uid === currentUid) return 'You';
  const profile = profiles[uid];
  if (profile?.displayName) {
    return extractFirstName(profile.displayName, fallback);
  }
  return fallback;
}

export function formatLastEditedBy(
  updatedByUid: string | undefined,
  currentUid: string | undefined,
  profiles: Record<string, PublicUserProfile>
): string | null {
  const firstName = resolveMemberFirstName(updatedByUid, currentUid, profiles);
  if (!firstName) return null;
  return `Last edited by ${firstName}`;
}
