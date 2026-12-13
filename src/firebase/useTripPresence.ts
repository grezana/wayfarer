import { useEffect, useMemo, useRef, useState } from 'react';
import type { Trip } from '../db/types';
import { useAuth } from './AuthContext';
import {
  subscribeTripPresenceCloud,
  writeTripPresenceCloud,
  type TripPresenceRecord,
} from './syncService';

const PRESENCE_HEARTBEAT_MS = 25_000;
const PRESENCE_STALE_MS = 65_000;

export function useTripPresence(trip: Trip | undefined): {
  activeUids: Set<string>;
  activeProfiles: TripPresenceRecord[];
} {
  const { user, isOnline } = useAuth();
  const cloudTripId = trip?.cloudId;
  const isMember = Boolean(
    trip &&
      user?.uid &&
      (trip.members?.[user.uid] !== undefined || trip.ownerId === user.uid)
  );
  const isMemberRef = useRef(isMember);
  isMemberRef.current = isMember;

  const [rawPresence, setRawPresence] = useState<TripPresenceRecord[]>([]);
  const [tick, setTick] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!cloudTripId || !user || !isMember) {
      setRawPresence([]);
      return;
    }

    const unsub = subscribeTripPresenceCloud(cloudTripId, (entries) => {
      setRawPresence(entries);
    });

    const isPageVisible = () =>
      typeof document === 'undefined' || document.visibilityState === 'visible';

    const sendHeartbeat = (active: boolean) => {
      if (!isMemberRef.current) return;
      void writeTripPresenceCloud(cloudTripId, user, active);
    };

    if (isOnline && isPageVisible()) {
      sendHeartbeat(true);
    }

    const heartbeatTimer = window.setInterval(() => {
      setTick(Date.now());
      if (isOnline && isPageVisible()) {
        sendHeartbeat(true);
      }
    }, PRESENCE_HEARTBEAT_MS);

    const handleVisibility = () => {
      if (!isOnline) return;
      sendHeartbeat(isPageVisible());
    };

    const handlePageHide = () => {
      sendHeartbeat(false);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      unsub();
      window.clearInterval(heartbeatTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      if (isMemberRef.current) {
        sendHeartbeat(false);
      }
    };
  }, [cloudTripId, user, isMember, isOnline]);

  return useMemo(() => {
    const cutoff = Math.max(tick, Date.now()) - PRESENCE_STALE_MS;
    const activeProfiles = rawPresence.filter(
      (entry) =>
        entry.active &&
        (entry.lastSeen === 0 || entry.lastSeen >= cutoff)
    );
    const activeUids = new Set<string>(activeProfiles.map((e) => e.uid));

    if (
      cloudTripId &&
      user?.uid &&
      isMember &&
      isOnline &&
      (typeof document === 'undefined' || document.visibilityState === 'visible')
    ) {
      activeUids.add(user.uid);
    }

    return { activeUids, activeProfiles };
  }, [rawPresence, tick, cloudTripId, user?.uid, isMember, isOnline]);
}
