import { useEffect, useMemo, useState } from 'react';
import {
  fetchPublicMemberProfiles,
  getCachedPublicMemberProfile,
  type PublicUserProfile,
} from './syncService';
import { useAuth } from './AuthContext';

export function useMemberProfiles(
  memberUids: string[]
): Record<string, PublicUserProfile> {
  const { user } = useAuth();
  const uidsKey = useMemo(
    () => Array.from(new Set(memberUids.map((u) => u.trim()).filter(Boolean))).sort().join('|'),
    [memberUids]
  );

  const [profiles, setProfiles] = useState<Record<string, PublicUserProfile>>(() => {
    const initial: Record<string, PublicUserProfile> = {};
    if (uidsKey) {
      for (const uid of uidsKey.split('|')) {
        const cached = getCachedPublicMemberProfile(uid);
        if (cached) initial[uid] = cached;
      }
    }
    return initial;
  });

  useEffect(() => {
    if (!uidsKey) {
      setProfiles({});
      return;
    }

    const uids = uidsKey.split('|');
    const seeded: Record<string, PublicUserProfile> = {};
    for (const uid of uids) {
      const cached = getCachedPublicMemberProfile(uid);
      if (cached) {
        seeded[uid] = cached;
      } else if (user && user.uid === uid) {
        seeded[uid] = {
          uid: user.uid,
          displayName: user.displayName || user.email?.split('@')[0] || 'You',
          photoURL: user.photoURL ?? undefined,
        };
      }
    }
    setProfiles(seeded);

    if (!user) return;

    let cancelled = false;
    void fetchPublicMemberProfiles(uids).then((fetched) => {
      if (cancelled) return;
      setProfiles((prev) => ({
        ...prev,
        ...fetched,
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [uidsKey, user]);

  return profiles;
}
