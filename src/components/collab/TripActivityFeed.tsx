import React, { useEffect, useMemo, useState } from 'react';
import {
  History,
  Luggage,
  MapPin,
  MessageSquare,
  Send,
  StickyNote,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import {
  isTripOwner,
  useCommentActions,
  useTripActivity,
  useTripComments,
  type ActivityTargetType,
  type Trip,
  type TripComment,
  type TripRole,
} from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import {
  formatRelativeTime,
  getCommentLastReadAt,
  markCommentThreadRead,
  useCommentReadVersion,
} from '../../firebase/syncStatusStore';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import {
  EL01Button,
  EL02Chip,
  EL03Input,
  EL04Segmented,
  EL05Card,
  EL14IconTile,
  EL15GlassDialog,
} from '../glass';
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
      return { icon: <History size={12} strokeWidth={2.2} />, color: 'var(--accent)' };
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
  canEdit?: boolean;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

export const TripActivitySheet: React.FC<TripActivitySheetProps> = ({
  open,
  trip,
  role,
  canEdit = false,
  onClose,
  onNotify,
}) => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'activity' | 'comments'>('activity');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const allComments = useTripComments(trip.id);
  const commentReadVersion = useCommentReadVersion();
  const { addComment, deleteComment } = useCommentActions(trip);

  const tripLevelComments = useMemo(() => {
    if (!trip.cloudId) return [];
    return allComments.filter(
      (c) => !c.deleted && c.targetType === 'trip' && c.targetId === trip.cloudId
    );
  }, [allComments, trip.cloudId]);

  const hasUnreadComments = useMemo(() => {
    if (!trip.cloudId || tripLevelComments.length === 0) return false;
    void commentReadVersion;
    const lastReadAt = getCommentLastReadAt(trip.cloudId, 'trip', trip.cloudId);
    return tripLevelComments.some(
      (c) => c.authorId !== user?.uid && c.createdAt > lastReadAt
    );
  }, [trip.cloudId, tripLevelComments, user?.uid, commentReadVersion]);

  const authorUids = useMemo(
    () => Array.from(new Set(tripLevelComments.map((c) => c.authorId).filter(Boolean))),
    [tripLevelComments]
  );
  const commentProfiles = useMemberProfiles(authorUids);
  const owner = isTripOwner(trip, user?.uid);

  useEffect(() => {
    if (!open) {
      setDraft('');
      return;
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [open]);

  useEffect(() => {
    if (!open || tab !== 'comments' || !trip.cloudId) return;
    const latestCreatedAt = tripLevelComments.reduce(
      (max, c) => (c.createdAt > max ? c.createdAt : max),
      0
    );
    markCommentThreadRead(
      trip.cloudId,
      'trip',
      trip.cloudId,
      Math.max(Date.now(), latestCreatedAt + 1)
    );
  }, [open, tab, trip.cloudId, tripLevelComments]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !trip.cloudId || !canEdit || sending) return;

    setSending(true);
    try {
      await addComment('trip', trip.cloudId, trimmed, trip.name);
      setDraft('');
      markCommentThreadRead(trip.cloudId, 'trip', trip.cloudId, Date.now() + 1);
    } catch {
      onNotify?.('Could not post comment. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteComment = async (comment: TripComment) => {
    const key = comment.cloudId ?? String(comment.id ?? '');
    if (!key || deletingId) return;
    setDeletingId(key);
    try {
      await deleteComment(comment);
      onNotify?.('Comment deleted');
    } catch {
      onNotify?.('Could not delete comment.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      maxWidth={480}
      headerIcon={
        <EL14IconTile>
          {tab === 'comments' ? (
            <MessageSquare size={18} strokeWidth={2} />
          ) : (
            <History size={18} strokeWidth={2} />
          )}
        </EL14IconTile>
      }
      title={tab === 'comments' ? 'Trip Comments' : 'Trip Activity'}
      subtitle={`Collaboration in "${trip.name}"`}
      footer={
        tab === 'comments' && canEdit ? (
          <form
            onSubmit={(e) => void handleSubmitComment(e)}
            className="flex items-center gap-2 w-full"
          >
            <div className="flex-1 min-w-0">
              <EL03Input
                placeholder="Write a trip comment..."
                aria-label="Write a trip comment"
                maxLength={500}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
            </div>
            <EL01Button
              type="submit"
              variant="primary"
              size="sm"
              loading={sending}
              disabled={!draft.trim() || sending}
              startIcon={<Send size={14} strokeWidth={2} />}
            >
              Send
            </EL01Button>
          </form>
        ) : (
          <EL01Button variant="primary" fullWidth onClick={onClose}>
            Close
          </EL01Button>
        )
      }
    >
      <div className="py-1 flex flex-col gap-3">
        <EL04Segmented
          ariaLabel="Activity and Comments"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'activity', label: 'Activity' },
            {
              value: 'comments',
              ariaLabel: hasUnreadComments ? 'Comments (unread)' : 'Comments',
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <span>Comments</span>
                  {hasUnreadComments && tab !== 'comments' && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[var(--danger)] shrink-0"
                    />
                  )}
                </span>
              ),
            },
          ]}
        />

        {tab === 'activity' ? (
          <TripActivityList trip={trip} role={role} maxItems={50} />
        ) : tripLevelComments.length === 0 ? (
          <div className="py-6 text-center flex flex-col items-center gap-2">
            <EL14IconTile>
              <MessageSquare size={18} strokeWidth={2} />
            </EL14IconTile>
            <div className="label text-[var(--ct)]">No trip comments yet</div>
            <p className="caption max-w-[240px]">
              {canEdit
                ? 'Start a group note or tap the comment icon on any stop.'
                : 'Comments posted by trip editors will appear here.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {tripLevelComments.map((comment, idx) => {
              const key = comment.cloudId ?? String(comment.id ?? idx);
              const profile = commentProfiles[comment.authorId];
              const isMe = comment.authorId === user?.uid;
              const authorName =
                profile?.displayName ||
                comment.authorName ||
                (isMe ? 'You' : 'Member');
              const photoURL = isMe
                ? profile?.photoURL || user?.photoURL || undefined
                : profile?.photoURL;
              const canDelete = canEdit && (owner || isMe);

              return (
                <div
                  key={key}
                  className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5 flex items-start gap-2.5"
                >
                  <MemberAvatar
                    uid={comment.authorId}
                    name={authorName}
                    photoURL={photoURL}
                    size={28}
                    ringColor="var(--dialog)"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[var(--ct)] truncate">
                        {authorName}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-[11px] text-[var(--ct2)] tabular-nums">
                          {formatRelativeTime(comment.createdAt, nowMs)}
                        </span>
                        {canDelete && (
                          <button
                            type="button"
                            aria-label="Delete comment"
                            disabled={deletingId === key}
                            onClick={() => void handleDeleteComment(comment)}
                            className="touch-target-44 inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--ct2)] hover:text-[var(--danger)] hover:bg-[var(--field)] bg-transparent border-0 cursor-pointer transition-colors"
                          >
                            <Trash2 size={12.5} strokeWidth={2} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="selectable mt-0.5 text-[13px] text-[var(--ct)] whitespace-pre-wrap break-words leading-snug">
                      {comment.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </EL15GlassDialog>
  );
};
