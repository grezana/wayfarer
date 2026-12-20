import React, { useEffect, useMemo, useState } from 'react';
import {
  History,
  MessageSquare,
  Send,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import {
  isTripOwner,
  useCommentActions,
  useTripComments,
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
import type { PublicUserProfile } from '../../firebase/syncService';
import {
  EL01Button,
  EL02Chip,
  EL04Segmented,
  EL05Card,
  EL14IconTile,
} from '../glass';
import { MemberAvatar, getSortedMemberEntries } from './MemberAvatarStack';
import { TripActivityList } from './TripActivityFeed';

type CollabPaneTab = 'activity' | 'members' | 'comments';

interface TripCollabSidePaneProps {
  trip: Trip;
  role: TripRole | null;
  canEdit: boolean;
  profiles: Record<string, PublicUserProfile>;
  activeUids: Set<string>;
  syncing?: boolean;
  onShare: () => void;
  onManageMembers: () => void;
  onNotify?: (msg: string) => void;
}

const ROLE_LABEL: Record<TripRole, string> = {
  owner: 'Owner',
  editor: 'Editor',
  viewer: 'Viewer',
};

export const TripCollabSidePane: React.FC<TripCollabSidePaneProps> = ({
  trip,
  role,
  canEdit,
  profiles,
  activeUids,
  syncing = false,
  onShare,
  onManageMembers,
  onNotify,
}) => {
  const { user } = useAuth();
  const [tab, setTab] = useState<CollabPaneTab>('activity');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const allComments = useTripComments(trip.id);
  const commentReadVersion = useCommentReadVersion();
  const { addComment, deleteComment } = useCommentActions(trip);

  useEffect(() => {
    if (tab !== 'comments') return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [tab]);

  const memberEntries = useMemo(
    () => getSortedMemberEntries(trip.members, trip.ownerId, user?.uid),
    [trip.members, trip.ownerId, user?.uid]
  );

  const tripLevelComments = useMemo(() => {
    if (!trip.cloudId) return [];
    return allComments.filter(
      (c) =>
        !c.deleted &&
        c.targetType === 'trip' &&
        c.targetId === trip.cloudId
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

  useEffect(() => {
    if (tab !== 'comments' || !trip.cloudId) return;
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
  }, [tab, trip.cloudId, tripLevelComments]);

  const commentAuthorUids = useMemo(
    () => Array.from(new Set(tripLevelComments.map((c) => c.authorId).filter(Boolean))),
    [tripLevelComments]
  );
  const commentProfiles = useMemberProfiles(commentAuthorUids);
  const owner = isTripOwner(trip, user?.uid);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !trip.cloudId || !canEdit || sending) return;

    setSending(true);
    try {
      await addComment('trip', trip.cloudId, trimmed, trip.name);
      setDraft('');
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
    <EL05Card className="flex flex-col gap-3.5">
      <EL04Segmented
        ariaLabel="Collaboration view"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'activity', label: 'Activity' },
          { value: 'members', label: 'Members' },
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

      {tab === 'activity' && (
        trip.cloudId ? (
          <div className="max-h-[280px] overflow-y-auto pr-1">
            <TripActivityList trip={trip} role={role} maxItems={25} />
          </div>
        ) : (
          <div className="py-4 text-center flex flex-col items-center gap-2.5">
            <EL14IconTile>
              <History size={18} strokeWidth={2} />
            </EL14IconTile>
            <div className="text-[14px] font-bold text-[var(--ct)]">Live trip activity</div>
            <p className="caption max-w-[240px] leading-relaxed">
              Share this trip to see collaborator edits, comments, and packing updates in real time.
            </p>
            <EL01Button
              variant="tinted"
              size="sm"
              loading={syncing}
              startIcon={<Share2 size={15} strokeWidth={2} />}
              onClick={onShare}
            >
              Share trip
            </EL01Button>
          </div>
        )
      )}

      {tab === 'members' && (
        <div className="flex flex-col gap-3">
          {trip.cloudId && memberEntries.length > 0 ? (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] divide-y divide-[var(--divider)] overflow-hidden">
              {memberEntries.map(([uid, memberRole]) => {
                const profile = profiles[uid];
                const isMe = uid === user?.uid;
                const displayName =
                  profile?.displayName ||
                  (isMe ? user?.displayName || 'You' : 'Collaborator');
                const photoURL = isMe
                  ? profile?.photoURL || user?.photoURL || undefined
                  : profile?.photoURL;
                return (
                  <div
                    key={uid}
                    className="list-item !px-3.5 !py-2.5 !gap-3 bg-transparent"
                  >
                    <MemberAvatar
                      uid={uid}
                      name={displayName}
                      photoURL={photoURL}
                      size={32}
                      ringColor="var(--field)"
                      isOnline={activeUids.has(uid)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-bold text-[var(--ct)] truncate">
                        {displayName}
                        {isMe ? ' (You)' : ''}
                      </div>
                      <div className="caption truncate">
                        {activeUids.has(uid)
                          ? 'Viewing now'
                          : isMe && user?.email
                            ? user.email
                            : ROLE_LABEL[memberRole]}
                      </div>
                    </div>
                    <EL02Chip
                      tone={memberRole === 'viewer' ? 'neutral' : 'accent'}
                      className={
                        memberRole === 'viewer'
                          ? '!bg-[var(--surface)] !h-[26px] !px-2.5 !text-[11.5px]'
                          : '!bg-[var(--tint)] !h-[26px] !px-2.5 !text-[11.5px]'
                      }
                      label={ROLE_LABEL[memberRole]}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex items-center gap-3">
              <MemberAvatar
                uid={user?.uid ?? 'local-owner'}
                name={user?.displayName || 'You'}
                photoURL={user?.photoURL || undefined}
                size={34}
                ringColor="var(--field)"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold text-[var(--ct)] truncate">
                  {user?.displayName || 'You (Local)'}
                </div>
                <div className="caption truncate">Stored on this device</div>
              </div>
              <EL02Chip
                tone="accent"
                className="!bg-[var(--tint)] !h-[26px] !px-2.5 !text-[11.5px]"
                label="Owner"
              />
            </div>
          )}

          {trip.cloudId ? (
            <EL01Button
              variant="tinted"
              size="sm"
              fullWidth
              startIcon={<Users size={15} strokeWidth={2} />}
              onClick={onManageMembers}
            >
              Manage members &amp; roles
            </EL01Button>
          ) : (
            <EL01Button
              variant="tinted"
              size="sm"
              fullWidth
              loading={syncing}
              startIcon={<Share2 size={15} strokeWidth={2} />}
              onClick={onShare}
            >
              Share &amp; invite collaborators
            </EL01Button>
          )}
        </div>
      )}

      {tab === 'comments' && (
        trip.cloudId ? (
          <div className="flex flex-col gap-3">
            {tripLevelComments.length === 0 ? (
              <div className="py-4 text-center flex flex-col items-center gap-2">
                <EL14IconTile>
                  <MessageSquare size={18} strokeWidth={2} />
                </EL14IconTile>
                <div className="text-[13.5px] font-bold text-[var(--ct)]">No trip comments yet</div>
                <p className="caption max-w-[230px]">
                  Discuss plans here or tap the comment icon on any itinerary stop.
                </p>
              </div>
            ) : (
              <div className="max-h-[240px] overflow-y-auto pr-1 flex flex-col gap-2">
                {tripLevelComments.map((comment, idx) => {
                  const key = comment.cloudId ?? String(comment.id ?? idx);
                  const profile = commentProfiles[comment.authorId] ?? profiles[comment.authorId];
                  const isMe = comment.authorId === user?.uid;
                  const authorName =
                    profile?.displayName ||
                    comment.authorName ||
                    (isMe ? 'You' : 'Member');
                  const photoURL = isMe
                    ? profile?.photoURL || user?.photoURL || undefined
                    : profile?.photoURL;
                  const canDelete = owner || isMe;

                  return (
                    <div
                      key={key}
                      className="rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2.5 flex items-start gap-2.5"
                    >
                      <MemberAvatar
                        uid={comment.authorId}
                        name={authorName}
                        photoURL={photoURL}
                        size={26}
                        ringColor="var(--field)"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12.5px] font-bold text-[var(--ct)] truncate">
                            {authorName}
                          </span>
                          <span className="text-[11px] text-[var(--ct2)] tabular-nums shrink-0">
                            {formatRelativeTime(comment.createdAt, nowMs)}
                          </span>
                        </div>
                        <p className="selectable mt-0.5 text-[13px] text-[var(--ct)] break-words leading-snug">
                          {comment.text}
                        </p>
                      </div>
                      {canDelete && (
                        <button
                          type="button"
                          aria-label="Delete comment"
                          disabled={deletingId === key}
                          onClick={() => void handleDeleteComment(comment)}
                          className="touch-target-44 p-1.5 rounded-full text-[var(--ct3)] hover:text-[var(--danger)] bg-transparent border-0 cursor-pointer shrink-0 transition-colors"
                        >
                          <Trash2 size={13} strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {canEdit && (
              <form onSubmit={handleSubmitComment} className="flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a trip comment..."
                  aria-label="Write a trip comment"
                  maxLength={500}
                  className="message-input flex-1 min-w-0 px-4 border-0 text-[16px] font-medium text-[var(--ct)] placeholder:text-[var(--ct2)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  aria-label="Send comment"
                  className="icon-btn shrink-0 bg-[var(--accent)] text-[var(--on-accent)] border-0 cursor-pointer disabled:opacity-40 transition-transform active:scale-95"
                >
                  <Send size={16} strokeWidth={2} />
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="py-4 text-center flex flex-col items-center gap-2.5">
            <EL14IconTile>
              <MessageSquare size={18} strokeWidth={2} />
            </EL14IconTile>
            <div className="text-[14px] font-bold text-[var(--ct)]">Trip comments</div>
            <p className="caption max-w-[240px] leading-relaxed">
              Share this trip to chat about itinerary stops and trip notes with your group.
            </p>
            <EL01Button
              variant="tinted"
              size="sm"
              loading={syncing}
              startIcon={<Share2 size={15} strokeWidth={2} />}
              onClick={onShare}
            >
              Share trip
            </EL01Button>
          </div>
        )
      )}
    </EL05Card>
  );
};
