import React, { useRef, useState } from 'react';

export interface GlassTabItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

export interface GlassTabBarProps {
  items: GlassTabItem[];
  activePath: string;
  onSelect: (path: string) => void;
  className?: string;
}

export const GlassTabBar: React.FC<GlassTabBarProps> = ({
  items,
  activePath,
  onSelect,
  className = '',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startSlot: number;
    hasDragged: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const currentIdx = items.findIndex((item) => activePath.startsWith(item.path));
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;
  const pillPosition = dragIndex ?? activeIndex;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const touchedSlot = Math.max(
      0,
      Math.min(
        items.length - 1,
        Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * items.length)
      )
    );
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startSlot: touchedSlot,
      hasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const track = trackRef.current;
    if (!state || !track || state.pointerId !== e.pointerId) return;
    const deltaX = e.clientX - state.startX;
    if (!state.hasDragged && Math.abs(deltaX) > 6) {
      state.hasDragged = true;
      setIsDragging(true);
      try {
        track.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
    if (state.hasDragged) {
      const rect = track.getBoundingClientRect();
      const colWidth = Math.max(1, rect.width / items.length);
      const nextPos = Math.max(
        0,
        Math.min(items.length - 1, state.startSlot + deltaX / colWidth)
      );
      setDragIndex(nextPos);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const state = dragStateRef.current;
    const track = trackRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    if (state.hasDragged) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);

      if (track) {
        try {
          if (track.hasPointerCapture(e.pointerId)) {
            track.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
      }

      if (!cancelled && track) {
        const rect = track.getBoundingClientRect();
        const colWidth = Math.max(1, rect.width / items.length);
        const deltaX = e.clientX - state.startX;
        const rawPos = Math.max(
          0,
          Math.min(items.length - 1, state.startSlot + deltaX / colWidth)
        );
        let targetIdx = Math.round(rawPos);
        if (targetIdx === state.startSlot && Math.abs(deltaX) > 22) {
          targetIdx = Math.max(
            0,
            Math.min(items.length - 1, state.startSlot + (deltaX > 0 ? 1 : -1))
          );
        }
        onSelect(items[targetIdx].path);
      }
    }

    dragStateRef.current = null;
    setDragIndex(null);
    setIsDragging(false);
  };

  return (
    <nav
      aria-label="Primary navigation"
      style={{
        bottom: 'calc(24px + env(safe-area-inset-bottom))',
        left: '20px',
        right: '20px',
      }}
      className={['fixed z-40 pointer-events-none flex justify-center', className].join(' ')}
    >
      <div
        className="tm-glass-surface pointer-events-auto w-full max-w-[420px] rounded-full p-1.5 overflow-hidden"
        style={{
          backdropFilter: 'var(--tm-glass-blur)',
          WebkitBackdropFilter: 'var(--tm-glass-blur)',
        }}
      >
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          className="relative grid items-center h-[56px] select-none touch-pan-y"
          style={{
            gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
          }}
        >
          {/* Active sliding tinted glass pill */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-0"
            style={{
              width: `${100 / items.length}%`,
              transform: `translate3d(${pillPosition * 100}%, 0, 0)`,
              transition: isDragging
                ? 'none'
                : 'transform 380ms cubic-bezier(0.22, 1.22, 0.36, 1)',
              willChange: 'transform',
            }}
          >
            <div
              className="h-full w-full rounded-full"
              style={{
                background: 'var(--tm-accent-tint)',
                border: '1px solid var(--tm-accent-tint-border)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 14px rgba(10, 15, 30, 0.08)',
                transform: isDragging ? 'scale(1.04, 0.96)' : 'scale(1, 1)',
                transition: 'transform 180ms ease-out',
              }}
            />
          </div>

          {items.map((item, idx) => {
            const proximity = Math.max(0, 1 - Math.abs(pillPosition - idx));
            const isSelected = proximity > 0.5;
            const isCurrentRoute = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={isCurrentRoute ? 'page' : undefined}
                onClick={() => {
                  if (suppressClickRef.current) return;
                  onSelect(item.path);
                }}
                className={[
                  'relative z-10 flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] min-w-0 rounded-full cursor-pointer',
                  'transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--tm-accent)]',
                  isSelected ? 'text-[var(--tm-accent)]' : 'text-[var(--tm-text-secondary)]',
                ].join(' ')}
              >
                <span
                  className="inline-flex items-center justify-center"
                  style={{
                    transform: `scale(${(1 + proximity * 0.06).toFixed(3)})`,
                    transition: isDragging
                      ? 'none'
                      : 'transform 260ms cubic-bezier(0.22, 1.22, 0.36, 1)',
                  }}
                >
                  {item.icon}
                </span>
                <span
                  className={[
                    'text-[11px] leading-none tracking-[0.01em] whitespace-nowrap',
                    isSelected ? 'font-bold' : 'font-semibold',
                  ].join(' ')}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
