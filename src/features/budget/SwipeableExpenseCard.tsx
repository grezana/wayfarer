import React, { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { Expense } from '../../db';
import { EL02Chip, EL05Card, EL14IconTile } from '../../components/glass';
import { CommentTriggerButton } from '../../components/collab/CommentTriggerButton';

interface SwipeableExpenseCardProps {
  expense: Expense;
  categoryLabel: string;
  categoryColor: string;
  categoryIcon: React.ReactNode;
  formattedAmount: string;
  formattedConvertedAmount?: string;
  isSwipeOpen: boolean;
  onSwipeOpenChange: (open: boolean) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  readOnly?: boolean;
  lastEditedLabel?: string | null;
  commentCount?: number;
  hasUnreadComments?: boolean;
  onOpenComments?: (expense: Expense) => void;
}

const ACTION_WIDTH = 76;
const FULL_SWIPE_THRESHOLD = 148;
const MAX_DRAG = 196;

export const SwipeableExpenseCard: React.FC<SwipeableExpenseCardProps> = ({
  expense,
  categoryLabel,
  categoryColor,
  categoryIcon,
  formattedAmount,
  formattedConvertedAmount,
  isSwipeOpen,
  onSwipeOpenChange,
  onEdit,
  onDelete,
  readOnly = false,
  lastEditedLabel,
  commentCount = 0,
  hasUnreadComments = false,
  onOpenComments,
}) => {
  const [offsetX, setOffsetX] = useState(isSwipeOpen ? -ACTION_WIDTH : 0);
  const [isDragging, setIsDragging] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const currentOffsetRef = useRef(isSwipeOpen ? -ACTION_WIDTH : 0);

  const applyOffset = (next: number) => {
    currentOffsetRef.current = next;
    setOffsetX(next);
  };

  const gestureRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    baseOffset: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    mode: 'idle' | 'horizontal' | 'vertical';
    moved: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    baseOffset: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    mode: 'idle',
    moved: false,
  });

  const deleteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isDragging || isDeleting) return;
    applyOffset(isSwipeOpen ? -ACTION_WIDTH : 0);
  }, [isSwipeOpen, isDragging, isDeleting]);

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current !== null) {
        window.clearTimeout(deleteTimerRef.current);
      }
    };
  }, []);

  const triggerDelete = () => {
    if (isDeleting) return;
    setIsDeleting(true);
    setIsDragging(false);
    applyOffset(-320);
    deleteTimerRef.current = window.setTimeout(() => {
      onDelete(expense);
    }, 180);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (readOnly || isDeleting || e.button > 0) return;
    gestureRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseOffset: isSwipeOpen ? -ACTION_WIDTH : 0,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      mode: 'idle',
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (g.pointerId !== e.pointerId || isDeleting) return;

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (g.mode === 'idle') {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.1) {
        g.mode = 'vertical';
        return;
      }
      g.mode = 'horizontal';
      g.moved = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    if (g.mode !== 'horizontal') return;

    const now = performance.now();
    const dt = Math.max(1, now - g.lastTime);
    g.velocityX = (e.clientX - g.lastX) / dt;
    g.lastX = e.clientX;
    g.lastTime = now;

    const raw = g.baseOffset + dx;
    const clamped = Math.min(0, Math.max(-MAX_DRAG, raw));
    applyOffset(clamped);
  };

  const finishGesture = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const g = gestureRef.current;
    if (g.pointerId !== e.pointerId || isDeleting) return;

    const wasHorizontal = g.mode === 'horizontal';
    const velocityX = g.velocityX;
    g.pointerId = null;
    g.mode = 'idle';
    setIsDragging(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (!wasHorizontal) return;

    if (cancelled) {
      applyOffset(isSwipeOpen ? -ACTION_WIDTH : 0);
      return;
    }

    const currentOffset = currentOffsetRef.current;

    if (
      currentOffset <= -FULL_SWIPE_THRESHOLD ||
      (velocityX < -0.55 && currentOffset < -64)
    ) {
      triggerDelete();
      return;
    }

    if (currentOffset <= -ACTION_WIDTH * 0.45) {
      applyOffset(-ACTION_WIDTH);
      onSwipeOpenChange(true);
    } else {
      applyOffset(0);
      onSwipeOpenChange(false);
    }
  };

  const handleCardClick = () => {
    if (readOnly) return;
    if (gestureRef.current.moved || isDeleting) {
      gestureRef.current.moved = false;
      return;
    }
    if (isSwipeOpen || currentOffsetRef.current < -8) {
      applyOffset(0);
      onSwipeOpenChange(false);
      return;
    }
    onEdit(expense);
  };

  const revealWidth = Math.max(0, -offsetX - 6);
  const titleText = expense.note || categoryLabel;

  return (
    <div
      className={[
        'relative overflow-hidden rounded-[20px] select-none transition-[opacity,max-height] duration-200',
        isDeleting ? 'opacity-0' : 'opacity-100',
      ].join(' ')}
    >
      {/* Revealed Swipe-to-Delete Action (kept 0px & 0 opacity at rest so glass stays pure) */}
      <button
        type="button"
        aria-label={`Delete ${titleText}`}
        tabIndex={isSwipeOpen ? 0 : -1}
        onClick={(e) => {
          e.stopPropagation();
          triggerDelete();
        }}
        style={{
          width: `${revealWidth}px`,
          opacity: revealWidth > 4 ? Math.min(1, revealWidth / 28) : 0,
          background: 'var(--danger)',
        }}
        className="absolute right-0 top-0 bottom-0 rounded-[20px] flex flex-col items-center justify-center gap-0.5 text-white cursor-pointer overflow-hidden shadow-[var(--hi)]"
      >
        <Trash2 size={16} strokeWidth={2.2} className="shrink-0" />
        <span className="text-[10.5px] font-bold tracking-[0.02em] leading-none">
          Delete
        </span>
      </button>

      {/* Foreground Glass Card */}
      <div
        role={readOnly ? undefined : 'button'}
        tabIndex={readOnly ? undefined : 0}
        aria-label={readOnly ? undefined : `Edit ${titleText}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishGesture(e, false)}
        onPointerCancel={(e) => finishGesture(e, true)}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (readOnly) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEdit(expense);
          }
        }}
        style={{
          touchAction: 'pan-y',
          transform: `translate3d(${offsetX}px, 0, 0)`,
          transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <EL05Card
          interactive={!readOnly && !isDragging}
          className="flex items-center gap-2.5 max-[699px]:!p-3 max-[699px]:!rounded-[20px]"
        >
          <EL14IconTile
            className="max-[699px]:!w-9 max-[699px]:!h-9 max-[699px]:!rounded-[12px]"
            style={{
              backgroundColor: `color-mix(in srgb, ${categoryColor} 18%, transparent)`,
              color: categoryColor,
            }}
          >
            {categoryIcon}
          </EL14IconTile>

          <div className="flex-1 min-w-0">
            <div className="text-[13.5px] font-bold text-[var(--t)] truncate leading-tight">
              {titleText}
            </div>
            <div className="flex items-center gap-1.5 mt-1 min-w-0 flex-wrap">
              <EL02Chip
                tone="neutral"
                label={categoryLabel}
                className="max-[699px]:!px-2 max-[699px]:!py-[2px] max-[699px]:!text-[10.5px]"
              />
              <span className="text-[11px] font-medium text-[var(--t2)] tabular-nums truncate">
                {expense.date}
              </span>
            </div>
            {lastEditedLabel && (
              <div className="text-[10.5px] font-medium text-[var(--t2)] truncate mt-0.5">
                {lastEditedLabel}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pl-1">
            {onOpenComments && (
              <CommentTriggerButton
                compact
                count={commentCount}
                hasUnread={hasUnreadComments}
                ariaLabel={`Comments for ${titleText}`}
                onClick={() => onOpenComments(expense)}
              />
            )}
            <div className="text-right">
              <div className="text-[13.5px] font-bold text-[var(--t)] tabular-nums leading-tight">
                {formattedAmount}
              </div>
              {formattedConvertedAmount && (
                <div className="text-[10.5px] font-medium text-[var(--t2)] tabular-nums mt-0.5 leading-tight">
                  ≈ {formattedConvertedAmount}
                </div>
              )}
            </div>
          </div>
        </EL05Card>
      </div>
    </div>
  );
};
