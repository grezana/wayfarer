import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Send, Trash2 } from 'lucide-react';
import {
  isTripOwner,
  useCommentActions,
  useTripComments,
  type CommentTargetType,
  type Trip,
  type TripComment,
} from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import {
  formatRelativeTime,
  getCommentLastReadAt,
  markCommentThreadRead,
} from '../../firebase/syncStatusStore';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import {
  EL01Button,
  EL03Input,
  EL14IconTile,
  EL15GlassDialog,
} from '../glass';
import { MemberAvatar } from './MemberAvatarStack';

export interface CommentTargetContext {
  targetType: CommentTargetType;
  targetId: string;
  title: string;
  subtitle?: string;
}

export function getThreadCommentStats(
  comments: TripComment[],
  cloudTripId: string | undefined,
  targetType: CommentTargetType,
  targetId: string | undefined,
  currentUid: string | undefined
): { count: number; hasUnread: boolean } {
  if (!targetId) return { count: 0, hasUnread: false };
  const thread = comments.filter(
    (c) => !c.deleted && c.targetType === targetType && c.targetId === targetId
  );
  if (thread.length === 0) return { count: 0, hasUnread: false };
  if (!cloudTripId) return { count: thread.length, hasUnread: false };

  const lastReadAt = getCommentLastReadAt(cloudTripId, targetType, targetId);
  const hasUnread = thread.some(
    (c) => c.authorId !== currentUid && c.createdAt > lastReadAt
  );
  return { count: thread.length, hasUnread };
}

interface CommentThreadSheetProps {
  open: boolean;
  trip: Trip | undefined;
  target: CommentTargetContext | null;
  canEdit: boolean;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

export const CommentThreadSheet: React.FC<CommentThreadSheetProps> = ({
  open,
  trip,
  target,
  canEdit,
  onClose,
  onNotify,
}) => {
  const { user } = useAuth();
  const comments = useTripComments(trip?.id);
  const { addComment, deleteComment } = useCommentActions(trip);

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!open) {
      setDraft('');
      return;
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [open]);

  const threadComments = useMemo(() => {
    if (!target) return [];
    return comments.filter(
      (c) =>
        !c.deleted &&
        c.targetType === target.targetType &&
        c.targetId === target.targetId
    );
  }, [comments, target]);

  const authorUids = useMemo(
    () => Array.from(new Set(threadComments.map((c) => c.authorId).filter(Boolean))),
    [threadComments]
  );
  const profiles = useMemberProfiles(authorUids);

  useEffect(() => {
    if (!open || !trip?.cloudId || !target?.targetId) return;
    const latestCreatedAt = threadComments.reduce(
      (max, c) => (c.createdAt > max ? c.createdAt : max),
      0
    );
    markCommentThreadRead(
      trip.cloudId,
      target.targetType,
      target.targetId,
      Math.max(Date.now(), latestCreatedAt + 1)
    );
  }, [open, trip?.cloudId, target?.targetType, target?.targetId, threadComments]);

  const owner = Boolean(trip && isTripOwner(trip, user?.uid));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !canEdit || !target || sending) return;

    setSending(true);
    try {
      await addComment(target.targetType, target.targetId, trimmed, target.title);
      setDraft('');
      if (trip?.cloudId) {
        markCommentThreadRead(
          trip.cloudId,
          target.targetType,
          target.targetId,
          Date.now() + 1
        );
      }
    } catch {
      onNotify?.('Could not post comment. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (comment: TripComment) => {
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
      open={open && Boolean(target)}
      onClose={onClose}
      maxWidth={480}
      headerIcon={
        <span
          className="inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0"
          style={{ backgroundColor: 'var(--tint)', color: 'var(--a)' }}
        >
          <MessageSquare size={18} strokeWidth={2} />
        </span>
      }
      title={target?.title ?? 'Comments'}
      subtitle={target?.subtitle ?? `${threadComments.length} ${threadComments.length === 1 ? 'comment' : 'comments'}`}
      footer={
        canEdit ? (
          <form onSubmit={(e) => void handleSubmit(e)} className="flex items-center gap-2 w-full">
            <div className="flex-1 min-w-0">
              <EL03Input
                placeholder="Write a comment..."
                aria-label="Write a comment"
                maxLength={1000}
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
          <div className="flex items-center justify-between gap-3 w-full">
            <span className="text-[12px] font-medium text-[var(--t2)]">
              View only — editors and owners can post comments
            </span>
            <EL01Button variant="glass" size="sm" onClick={onClose}>
              Close
            </EL01Button>
          </div>
        )
      }
    >
      <div className="py-1 flex flex-col gap-2.5">
        {threadComments.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-2">
            <EL14IconTile>
              <MessageSquare size={20} strokeWidth={2} />
            </EL14IconTile>
            <div className="text-[14.5px] font-bold text-[var(--t)]">No comments yet</div>
            <p className="text-[12.5px] text-[var(--t2)] max-w-[260px]">
              {canEdit
                ? 'Leave a quick note or question for your travel companions.'
                : 'Comments added by editors will appear here.'}
            </p>
          </div>
        ) : (
          threadComments.map((comment, idx) => {
            const profile = profiles[comment.authorId];
            const isMe = comment.authorId === user?.uid;
            const authorName =
              profile?.displayName ||
              comment.authorName ||
              (isMe ? 'You' : 'Collaborator');
            const photoURL = isMe
              ? profile?.photoURL || user?.photoURL || comment.authorPhoto
              : profile?.photoURL || comment.authorPhoto;
            const canDelete = canEdit && (isMe || owner);
            const rowKey = comment.cloudId ?? comment.id ?? idx;

            return (
              <div
                key={rowKey}
                style={{ borderRadius: 'var(--r-tile)' }}
                className="glass px-3.5 py-2.5 flex items-start gap-2.5"
              >
                <MemberAvatar
                  uid={comment.authorId}
                  name={authorName}
                  photoURL={photoURL}
                  size={30}
                  ringColor="var(--dlg)"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[13px] font-bold text-[var(--t)] truncate">
                        {authorName}
                      </span>
                      {isMe && (
                        <span className="text-[11px] font-semibold text-[var(--t2)] shrink-0">
                          (You)
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[11px] font-medium text-[var(--t2)] tabular-nums">
                        {formatRelativeTime(comment.createdAt, nowMs)}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          disabled={deletingId === String(rowKey)}
                          onClick={() => void handleDelete(comment)}
                          aria-label="Delete comment"
                          className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--t2)] hover:text-[var(--danger)] hover:bg-[var(--tint)] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 size={12.5} strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-[13px] text-[var(--t)] whitespace-pre-wrap break-words leading-relaxed">
                    {comment.text}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </EL15GlassDialog>
  );
};
