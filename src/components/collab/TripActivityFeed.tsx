import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  History,
  Luggage,
  MapPin,
  MessageSquare,
  StickyNote,
  Users,
  Wallet,
} from 'lucide-react';
import {
  useTripActivity,
  type ActivityTargetType,
  type Trip,
  type TripRole,
} from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import { formatRelativeTime } from '../../firebase/syncStatusStore';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import { EL01Button, EL02Chip, EL05Card, EL14IconTile, EL15GlassDialog } from '../glass';
import { MemberAvatar } from './MemberAvatarStack';

function getTargetBadge(targetType: ActivityTargetType): {
  icon: React.ReactNode;
  color: string;
} {
  switch (targetType) {
    case 'stop':
      return { icon: <MapPin size={12} strokeWidth={2.2} />, color: 'var(--accent)' };
    case 'expense':
      return { icon: <Wallet size={12} strokeWidth={2.2} />, color: '#F2A33A' };
    case 'packing':
      return { icon: <Luggage size={12} strokeWidth={2.2} />, color: 'var(--accent)' };
    case 'comment':
      return { icon: <MessageSquare size={12} strokeWidth={2.2} />, color: 'var(--accent)' };
    case 'note':
      return { icon: <StickyNote size={12} strokeWidth={2.2} />, color: '#F2A33A' };
    case 'member':
    case 'invite':
      return { icon: <Users size={12} strokeWidth={2.2} />, color: 'var(--accent)' };
    default:
      return { icon: <Activity size={12} strokeWidth={2.2} />, color: 'var(--accent)' };
  }
}

interface TripActivityListProps {
  trip: Trip;
  role: TripRole | null;
  maxItems?: number;
}

export const TripActivityList: React.FC<TripActivityListProps> = ({
  trip,
  role,
  maxItems = 30,
}) => {
  const { user } = useAuth();
  const rawActivity = useTripActivity(trip.id);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const hideBudget = role === 'viewer' && Boolean(trip.hideBudgetFromViewers);

  const visibleActivity = useMemo(() => {
    const filtered = hideBudget
      ? rawActivity.filter((item) => item.targetType !== 'expense')
      : rawActivity;
    return filtered.slice(0, maxItems);
  }, [rawActivity, hideBudget, maxItems]);

  const actorUids = useMemo(
    () => Array.from(new Set(visibleActivity.map((item) => item.actorId).filter(Boolean))),
    [visibleActivity]
  );
  const profiles = useMemberProfiles(actorUids);

  if (visibleActivity.length === 0) {
    return (
      <div className="py-6 text-center flex flex-col items-center gap-2">
        <EL14IconTile>
          <History size={18} strokeWidth={2} />
        </EL14IconTile>
        <div className="text-[13.5px] font-bold text-[var(--ct)]">No recent activity yet</div>
        <p className="caption max-w-[230px]">
          Edits to stops, expenses, packing items, and comments appear here live.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-[var(--divider)]">
      {visibleActivity.map((entry, idx) => {
        const profile = profiles[entry.actorId];
        const isMe = entry.actorId === user?.uid;
        const displayName =
          profile?.displayName ||
          entry.actorName ||
          (isMe ? 'You' : 'Collaborator');
        const photoURL = isMe
          ? profile?.photoURL || user?.photoURL || undefined
          : profile?.photoURL;
        const badge = getTargetBadge(entry.targetType);

        return (
          <div
            key={entry.cloudId ?? entry.id ?? idx}
            className="flex items-start gap-2.5 py-2.5 first:pt-0.5 last:pb-0.5"
          >
            <div className="relative shrink-0 mt-0.5">
              <MemberAvatar
                uid={entry.actorId}
                name={displayName}
                photoURL={photoURL}
                size={28}
                ringColor="var(--elevated)"
              />
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: 'var(--bg)',
                  color: badge.color,
                  boxShadow: '0 0 0 1px var(--divider)',
                }}
                className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full inline-flex items-center justify-center"
              >
                {badge.icon}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold text-[var(--ct)] leading-snug break-words">
                {entry.summary}
              </p>
              <span className="text-[11px] font-medium text-[var(--ct2)] tabular-nums">
                {formatRelativeTime(entry.createdAt, nowMs)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface TripActivityCardProps {
  trip: Trip;
  role: TripRole | null;
}

export const TripActivityCard: React.FC<TripActivityCardProps> = ({ trip, role }) => {
  const activity = useTripActivity(trip.id);
  const visibleCount =
    role === 'viewer' && trip.hideBudgetFromViewers
      ? activity.filter((a) => a.targetType !== 'expense').length
      : activity.length;

  return (
    <EL05Card>
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <History size={16} strokeWidth={2.2} className="text-[var(--accent)] shrink-0" />
          <h3 className="label text-[var(--ct)] truncate">Activity</h3>
        </div>
        {visibleCount > 0 && (
          <EL02Chip
            tone="neutral"
            label={<span className="tabular-nums">{visibleCount}</span>}
          />
        )}
      </div>

      <div className="max-h-[300px] overflow-y-auto pr-1">
        <TripActivityList trip={trip} role={role} maxItems={25} />
      </div>
    </EL05Card>
  );
};

interface TripActivitySheetProps {
  open: boolean;
  trip: Trip;
  role: TripRole | null;
  onClose: () => void;
}

export const TripActivitySheet: React.FC<TripActivitySheetProps> = ({
  open,
  trip,
  role,
  onClose,
}) => {
  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      maxWidth={480}
      headerIcon={
        <EL14IconTile>
          <History size={18} strokeWidth={2} />
        </EL14IconTile>
      }
      title="Trip Activity"
      subtitle={`Recent updates in "${trip.name}"`}
      footer={
        <EL01Button variant="primary" fullWidth onClick={onClose}>
          Close
        </EL01Button>
      }
    >
      <div className="py-1">
        <TripActivityList trip={trip} role={role} maxItems={50} />
      </div>
    </EL15GlassDialog>
  );
};
