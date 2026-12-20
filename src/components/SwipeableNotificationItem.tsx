import React, { useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { haptic } from '../native/native';

interface SwipeableNotificationItemProps {
  onDismiss: () => void;
  children: React.ReactNode;
  className?: string;
}

const SWIPE_THRESHOLD = 72;

// Native-like horizontal swipe-to-dismiss wrapper for items in the Notification popup.
export const SwipeableNotificationItem: React.FC<SwipeableNotificationItemProps> = ({
  onDismiss,
  children,
  className = '',
}) => {
  const [offsetX, setOffsetX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const suppressClickRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    swiping: boolean;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dismissing) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: Date.now(),
      swiping: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId || dismissing) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (!state.swiping) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
        // Vertical scroll wins — stop tracking horizontal swipe
        dragRef.current = null;
        return;
      }
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        state.swiping = true;
        setDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    }

    if (state.swiping) {
      setOffsetX(dx);
    }
  };

  const finishSwipe = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    dragRef.current = null;

    if (!state.swiping) return;

    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    const dx = e.clientX - state.startX;
    const elapsed = Math.max(1, Date.now() - state.startTime);
    const velocity = Math.abs(dx) / elapsed;
    setDragging(false);

    if (!cancelled && (Math.abs(dx) >= SWIPE_THRESHOLD || (velocity > 0.45 && Math.abs(dx) > 36))) {
      suppressClickRef.current = true;
      haptic(10);
      setDismissing(true);
      setOffsetX(dx >= 0 ? 320 : -320);
      window.setTimeout(() => {
        onDismiss();
      }, 170);
      return;
    }

    if (Math.abs(dx) > 8) {
      suppressClickRef.current = true;
      window.requestAnimationFrame(() => {
        suppressClickRef.current = false;
      });
    }
    setOffsetX(0);
  };

  const absOffset = Math.abs(offsetX);
  const revealOpacity = Math.min(1, absOffset / 56);
  const fgOpacity = dismissing ? 0 : Math.max(0.35, 1 - absOffset / 260);
  const showLeftReveal = offsetX > 4;
  const showRightReveal = offsetX < -4;

  return (
    <div
      className={['relative overflow-hidden rounded-[14px] w-full shrink-0 !h-auto !p-0 !block !gap-0', className]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Background clear affordance revealed while swiping left or right */}
      <div
        aria-hidden="true"
        style={{
          opacity: revealOpacity,
          background: 'color-mix(in srgb, var(--danger) 22%, var(--surface))',
          color: 'var(--danger)',
        }}
        className="pointer-events-none absolute inset-0 flex items-center justify-between px-3.5 rounded-[14px]"
      >
        <span className={showLeftReveal ? 'inline-flex items-center' : 'opacity-0'}>
          <Trash2 size={15} strokeWidth={2} />
        </span>
        <span className={showRightReveal ? 'inline-flex items-center' : 'opacity-0'}>
          <Trash2 size={15} strokeWidth={2} />
        </span>
      </div>

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishSwipe(e, false)}
        onPointerCancel={(e) => finishSwipe(e, true)}
        onClickCapture={(e) => {
          if (suppressClickRef.current) {
            e.preventDefault();
            e.stopPropagation();
            suppressClickRef.current = false;
          }
        }}
        style={{
          touchAction: 'pan-y',
          transform: `translate3d(${offsetX}px, 0, 0)`,
          opacity: fgOpacity,
          transition: dragging
            ? 'none'
            : dismissing
              ? 'transform 170ms ease-in, opacity 170ms ease-in'
              : 'transform 260ms cubic-bezier(0.22, 1.2, 0.36, 1), opacity 180ms ease',
        }}
        className="relative z-10 w-full"
      >
        {children}
      </div>
    </div>
  );
};
