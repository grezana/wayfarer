import React, { useEffect, useRef, useState } from 'react';
import { Lock, Pencil, Trash2 } from 'lucide-react';
import type { Expense } from '../../db';
import {
  formatDatePreference,
  useDisplayPreferences,
} from '../../db/settingsStorage';
import { EL02Chip, EL05Card, EL14IconTile } from '../../components/glass';
import { CommentTriggerButton } from '../../components/collab/CommentTriggerButton';
import type { ExpenseReceiptThumbnail, PaymentMethod } from '../expenses/expenseExtras';

interface SwipeableExpenseCardProps {
  expense: Expense;
  categoryLabel: string;
  categoryColor: string;
  categoryIcon: React.ReactNode;
  formattedAmount: string;
  formattedConvertedAmount?: string;
  paymentMethod?: PaymentMethod;
  receipt?: ExpenseReceiptThumbnail;
  onViewReceipt?: (receipt: ExpenseReceiptThumbnail, expense: Expense) => void;
  isSwipeOpen: boolean;
  onSwipeOpenChange: (open: boolean) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  readOnly?: boolean;
  lastEditedLabel?: string | null;
  commentCount?: number;
  hasUnreadComments?: boolean;
  onOpenComments?: (expense: Expense) => void;
  isRateLocked?: boolean;
}

const ACTION_WIDTH = 144;
const FULL_SWIPE_THRESHOLD = 206;
const MAX_DRAG = 240;

export const SwipeableExpenseCard: React.FC<SwipeableExpenseCardProps> = ({
  expense,
  categoryLabel,
  categoryColor,
  categoryIcon,
  formattedAmount,
  formattedConvertedAmount,
  paymentMethod,
  receipt,
  onViewReceipt,
  isSwipeOpen,
  onSwipeOpenChange,
  onEdit,
  onDelete,
  readOnly = false,
  lastEditedLabel,
  commentCount = 0,
  hasUnreadComments = false,
  onOpenComments,
  isRateLocked = false,
}) => {
  const [offsetX, setOffsetX] = useState(isSwipeOpen ? -ACTION_WIDTH : 0);
  const [isDragging, setIsDragging] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  useDisplayPreferences();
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
    applyOffset(-340);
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
      (velocityX < -0.65 && currentOffset < -120)
    ) {
      triggerDelete();
      return;
    }

    if (currentOffset <= -ACTION_WIDTH * 0.35) {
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
  const paymentLabel = paymentMethod === 'cash' ? 'Cash' : paymentMethod === 'card' ? 'Card' : null;

  return (
    <div
      className={[
        'relative overflow-hidden rounded-[var(--r-card)] select-none transition-[opacity,max-height] duration-200',
        isDeleting ? 'opacity-0' : 'opacity-100',
      ].join(' ')}
    >
      {/* Revealed Swipe-to-Edit & Delete Actions */}
      <div
        style={{
          width: `${revealWidth}px`,
          opacity: revealWidth > 6 ? Math.min(1, revealWidth / 36) : 0,
        }}
        className="absolute right-0 top-0 bottom-0 flex items-stretch gap-1 overflow-hidden"
      >
        <button
          type="button"
          aria-label={`Edit ${titleText}`}
          tabIndex={isSwipeOpen ? 0 : -1}
          onClick={(e) => {
            e.stopPropagation();
            applyOffset(0);
            onSwipeOpenChange(false);
            onEdit(expense);
          }}
          className="flex-1 min-w-0 rounded-[var(--r-card)] bg-[var(--accent)] text-[var(--on-accent)] flex flex-col items-center justify-center gap-0.5 cursor-pointer overflow-hidden"
        >
          <Pencil size={15} strokeWidth={2.2} className="shrink-0" />
          <span className="text-[10.5px] font-bold tracking-[0.02em] leading-none">
            Edit
          </span>
        </button>

        <button
          type="button"
          aria-label={`Delete ${titleText}`}
          tabIndex={isSwipeOpen ? 0 : -1}
          onClick={(e) => {
            e.stopPropagation();
            triggerDelete();
          }}
          className="flex-1 min-w-0 rounded-[var(--r-card)] bg-[var(--danger)] text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer overflow-hidden"
        >
          <Trash2 size={15} strokeWidth={2.2} className="shrink-0" />
          <span className="text-[10.5px] font-bold tracking-[0.02em] leading-none">
            Delete
          </span>
        </button>
      </div>

      {/* Foreground Card */}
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
          transition: isDragging ? 'none' : 'transform var(--t-fade) var(--spring-press)',
        }}
      >
        <EL05Card
          interactive={!readOnly && !isDragging}
          className="flex items-center gap-2.5 max-[699px]:!p-3"
        >
          <EL14IconTile
            style={{
              backgroundColor: `color-mix(in srgb, ${categoryColor} 18%, transparent)`,
              color: categoryColor,
            }}
          >
            {categoryIcon}
          </EL14IconTile>

          <div className="flex-1 min-w-0">
            <div className="text-[13.5px] font-bold text-[var(--ct)] truncate leading-tight">
              {titleText}
            </div>
            <div className="flex items-center gap-1.5 mt-1 min-w-0 flex-wrap">
              <EL02Chip
                tone="neutral"
                label={categoryLabel}
                className="!bg-[var(--field)] max-[699px]:!px-2.5 max-[699px]:!text-[11px]"
              />
              <span className="text-[11px] font-medium text-[var(--ct2)] tabular-nums truncate">
                {formatDatePreference(expense.date, { includeYear: false })}
                {paymentLabel ? ` · ${paymentLabel}` : ''}
              </span>
            </div>
            {lastEditedLabel && (
              <div className="text-[10.5px] font-medium text-[var(--ct2)] truncate mt-0.5">
                {lastEditedLabel}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pl-1">
            {receipt && (
              <button
                type="button"
                aria-label={`View receipt for ${titleText}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onViewReceipt?.(receipt, expense);
                }}
                className="touch-target-44 w-8 h-8 rounded-[8px] overflow-hidden shrink-0 bg-[var(--field)] ring-1 ring-[var(--divider)] cursor-pointer active:scale-95 transition-transform"
              >
                <img
                  src={receipt.dataUrl}
                  alt="Receipt thumbnail"
                  className="w-full h-full object-cover"
                />
              </button>
            )}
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
              <div className="text-[13.5px] font-bold text-[var(--ct)] tabular-nums leading-tight">
                {formattedAmount}
              </div>
              {formattedConvertedAmount && (
                <div className="inline-flex items-center justify-end gap-1 text-[10.5px] font-medium text-[var(--ct2)] tabular-nums mt-0.5 leading-tight">
                  {isRateLocked && (
                    <Lock
                      size={10}
                      strokeWidth={2.2}
                      className="text-[var(--accent)] shrink-0"
                      aria-label="Locked FX rate"
                    />
                  )}
                  <span>≈ {formattedConvertedAmount}</span>
                </div>
              )}
            </div>
          </div>
        </EL05Card>
      </div>
    </div>
  );
};
