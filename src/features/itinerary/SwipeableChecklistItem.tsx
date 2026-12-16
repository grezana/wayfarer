import React, { useEffect, useRef, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import type { ChecklistItem } from '../../db';
import {
  EL03Input,
  EL08IconButton,
  EL11Checkbox,
} from '../../components/glass';

interface SwipeableChecklistItemProps {
  item: ChecklistItem;
  readOnly?: boolean;
  isEditing: boolean;
  editingText: string;
  onEditingTextChange: (text: string) => void;
  onStartEdit: (item: ChecklistItem) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onToggle: (item: ChecklistItem) => void;
  onDelete: (item: ChecklistItem) => void;
  isSwipeOpen: boolean;
  onSwipeOpenChange: (open: boolean) => void;
}

const ACTION_WIDTH = 76;
const FULL_SWIPE_THRESHOLD = 148;
const MAX_DRAG = 196;

export const SwipeableChecklistItem: React.FC<SwipeableChecklistItemProps> = ({
  item,
  readOnly = false,
  isEditing,
  editingText,
  onEditingTextChange,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onToggle,
  onDelete,
  isSwipeOpen,
  onSwipeOpenChange,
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
    applyOffset(isEditing ? 0 : isSwipeOpen ? -ACTION_WIDTH : 0);
  }, [isSwipeOpen, isDragging, isDeleting, isEditing]);

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current !== null) {
        window.clearTimeout(deleteTimerRef.current);
      }
    };
  }, []);

  const triggerDelete = () => {
    if (readOnly || isDeleting) return;
    setIsDeleting(true);
    setIsDragging(false);
    applyOffset(-320);
    deleteTimerRef.current = window.setTimeout(() => {
      onDelete(item);
    }, 180);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (readOnly || isEditing || isDeleting || e.button > 0) return;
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
    if (readOnly || g.pointerId !== e.pointerId || isEditing || isDeleting) return;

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

  const handleRowClick = () => {
    if (readOnly || isEditing) return;
    if (gestureRef.current.moved || isDeleting) {
      gestureRef.current.moved = false;
      return;
    }
    if (isSwipeOpen || currentOffsetRef.current < -8) {
      applyOffset(0);
      onSwipeOpenChange(false);
      return;
    }
    onStartEdit(item);
  };

  const revealWidth = readOnly ? 0 : Math.max(0, -offsetX - 6);

  return (
    <div
      className={[
        'relative overflow-hidden select-none transition-[opacity] duration-200',
        isDeleting ? 'opacity-0' : 'opacity-100',
      ].join(' ')}
    >
      {/* Revealed Swipe-to-Delete Action */}
      {!readOnly && (
        <button
          type="button"
          aria-label={`Delete ${item.text}`}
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
          className="absolute right-0 top-0 bottom-0 flex flex-col items-center justify-center gap-0.5 text-[#FFFFFF] cursor-pointer overflow-hidden border-0"
        >
          <Trash2 size={16} strokeWidth={2.2} className="shrink-0" />
          <span className="text-[11px] font-bold tracking-[0.02em] leading-none">
            Delete
          </span>
        </button>
      )}

      {/* Foreground Grouped Checklist Row */}
      <div
        role={readOnly || isEditing ? undefined : 'button'}
        tabIndex={readOnly || isEditing ? undefined : 0}
        aria-label={readOnly || isEditing ? undefined : `Edit "${item.text}"`}
        onPointerDown={readOnly ? undefined : handlePointerDown}
        onPointerMove={readOnly ? undefined : handlePointerMove}
        onPointerUp={readOnly ? undefined : (e) => finishGesture(e, false)}
        onPointerCancel={readOnly ? undefined : (e) => finishGesture(e, true)}
        onClick={readOnly ? undefined : handleRowClick}
        onKeyDown={(e) => {
          if (readOnly || isEditing) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onStartEdit(item);
          } else if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            triggerDelete();
          }
        }}
        style={{
          touchAction: 'pan-y',
          transform: `translate3d(${readOnly ? 0 : offsetX}px, 0, 0)`,
          transition: isDragging ? 'none' : 'transform 220ms var(--ease-decel)',
        }}
      >
        <div
          className={[
            'list-item !py-2.5 bg-[var(--elevated)] transition-colors',
            !readOnly && !isDragging && !isEditing ? 'cursor-pointer hover:bg-[var(--surface)]/50' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            className="shrink-0 flex items-center"
          >
            <EL11Checkbox
              checked={item.completed}
              disabled={isEditing || readOnly}
              ariaLabel={
                readOnly
                  ? `${item.text} (${item.completed ? 'packed' : 'not packed'})`
                  : `Mark "${item.text}" as ${item.completed ? 'unpacked' : 'packed'}`
              }
              onChange={() => {
                if (!readOnly) onToggle(item);
              }}
            />
          </div>

          {isEditing ? (
            <div
              className="flex items-center gap-1.5 flex-1 min-w-0"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <div className="flex-1 min-w-0">
                <EL03Input
                  compact
                  autoFocus
                  maxLength={240}
                  value={editingText}
                  onChange={(e) => onEditingTextChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      onSaveEdit();
                    } else if (e.key === 'Escape') {
                      e.stopPropagation();
                      onCancelEdit();
                    }
                  }}
                  aria-label="Edit packing item"
                />
              </div>
              <EL08IconButton
                variant="tinted"
                aria-label="Save item"
                disabled={!editingText.trim()}
                onClick={onSaveEdit}
              >
                <Check size={16} strokeWidth={2.2} />
              </EL08IconButton>
              <EL08IconButton
                variant="ghost"
                aria-label="Cancel edit"
                onClick={onCancelEdit}
              >
                <X size={16} strokeWidth={2} />
              </EL08IconButton>
            </div>
          ) : (
            <span
              className={[
                'flex-1 min-w-0 text-[15px] font-semibold break-words leading-snug',
                item.completed ? 'line-through text-[var(--ct2)] opacity-75' : 'text-[var(--ct)]',
              ].join(' ')}
            >
              {item.text}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
