import React, { useRef, useState } from 'react';
import { Compass, Plus } from 'lucide-react';
import { GlassButton } from './GlassButton';
import { GlassIconButton } from './GlassIconButton';
import { GlassIconTile } from './GlassIconTile';

/**
 * EL-12 Sidebar/Rail
 * Built with tripmate-iris-theme.css `.glass`, `.g-bar`, `.soft-shadow`, `--r-card`, `--r-pill`, `--accent`, `--on-accent`.
 */
export interface GlassNavItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
}

export interface GlassSidebarProps {
  items: GlassNavItem[];
  activePath: string;
  onSelect: (path: string) => void;
  onNewTrip: () => void;
  className?: string;
}

export interface GlassIconRailProps {
  items: GlassNavItem[];
  activePath: string;
  onSelect: (path: string) => void;
  onNewTrip: () => void;
  className?: string;
}

const NAV_GAP_PX = 6;

function useVerticalNav(
  items: GlassNavItem[],
  activePath: string,
  onSelect: (path: string) => void
) {
  const currentIdx = items.findIndex((item) => activePath.startsWith(item.path));
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;
  const slotCount = Math.max(1, items.length);

  const trackRef = useRef<HTMLElement | null>(null);
  const suppressClickRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    swiped: boolean;
    latestSwipeIdx: number | null;
  } | null>(null);

  const [swipeIndex, setSwipeIndex] = useState<number | null>(null);
  const [isSwiping, setIsSwiping] = useState(false);

  const computeTrackMetrics = (clientY: number) => {
    const trackEl = trackRef.current;
    if (!trackEl || items.length === 0) {
      return { continuousIdx: activeIndex };
    }
    const rect = trackEl.getBoundingClientRect();
    const height = Math.max(1, rect.height);
    const rawIdx = ((clientY - rect.top) / height) * items.length - 0.5;
    const clampedIdx =
      rawIdx < 0
        ? Math.max(-0.14, rawIdx * 0.25)
        : rawIdx > items.length - 1
          ? Math.min(
              items.length - 1 + 0.14,
              items.length - 1 + (rawIdx - (items.length - 1)) * 0.25
            )
          : rawIdx;
    return { continuousIdx: clampedIdx };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      swiped: false,
      latestSwipeIdx: null,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (!state.swiped && Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) {
      state.swiped = true;
      setIsSwiping(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }

    if (state.swiped) {
      const metrics = computeTrackMetrics(e.clientY);
      state.latestSwipeIdx = metrics.continuousIdx;
      setSwipeIndex(metrics.continuousIdx);
    }
  };

  const finishPointer = (e: React.PointerEvent<HTMLElement>, cancelled = false) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    const wasSwiped = state.swiped;
    const latestSwipeIdx = state.latestSwipeIdx;
    dragRef.current = null;

    if (wasSwiped) {
      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }

      const targetIdx = Math.min(
        items.length - 1,
        Math.max(0, Math.round(latestSwipeIdx ?? swipeIndex ?? activeIndex))
      );

      suppressClickRef.current = true;
      window.requestAnimationFrame(() => {
        suppressClickRef.current = false;
      });

      setIsSwiping(false);
      setSwipeIndex(null);

      if (!cancelled && items[targetIdx] && targetIdx !== activeIndex) {
        onSelect(items[targetIdx].path);
      }
    }
  };

  const visualIndex = swipeIndex !== null ? swipeIndex : activeIndex;
  const focusedPreviewIndex =
    swipeIndex !== null
      ? Math.min(items.length - 1, Math.max(0, Math.round(swipeIndex)))
      : activeIndex;

  const pillHeightExpr = `calc((100% - ${(slotCount - 1) * NAV_GAP_PX}px) / ${slotCount})`;
  const pillTopExpr = `calc(${visualIndex} * ((100% + ${NAV_GAP_PX}px) / ${slotCount}))`;

  return {
    trackRef,
    activeIndex,
    isSwiping,
    focusedPreviewIndex,
    pillHeightExpr,
    pillTopExpr,
    handlePointerDown,
    handlePointerMove,
    finishPointer,
    suppressClickRef,
  };
}

export const GlassSidebar: React.FC<GlassSidebarProps> = ({
  items,
  activePath,
  onSelect,
  onNewTrip,
  className = '',
}) => {
  const nav = useVerticalNav(items, activePath, onSelect);

  return (
    <aside
      aria-label="Sidebar navigation"
      className={[
        'glass g-bar soft-shadow rounded-[var(--r-card)] w-[240px] p-4 shrink-0 flex flex-col justify-between gap-6 select-none',
        'sticky h-[calc(100dvh-max(28px,env(safe-area-inset-top))-max(28px,env(safe-area-inset-bottom)))] top-[max(28px,env(safe-area-inset-top))] self-start',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex flex-col gap-5 min-w-0">
        {/* Brand Header */}
        <button
          type="button"
          onClick={() => onSelect('/trips')}
          className="flex items-center gap-3 px-1.5 py-1 text-left min-h-[var(--h-btn)] bg-transparent border-0 cursor-pointer"
        >
          <GlassIconTile>
            <Compass size={20} strokeWidth={2} />
          </GlassIconTile>
          <span className="label text-[var(--ct)] whitespace-nowrap">
            Tripmate
          </span>
        </button>

        {/* Navigation List */}
        <nav
          ref={nav.trackRef}
          aria-label="Main navigation"
          onPointerDown={nav.handlePointerDown}
          onPointerMove={nav.handlePointerMove}
          onPointerUp={(e) => nav.finishPointer(e, false)}
          onPointerCancel={(e) => nav.finishPointer(e, true)}
          onLostPointerCapture={(e) => nav.finishPointer(e, false)}
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: `${NAV_GAP_PX}px`,
            touchAction: 'pan-x',
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: nav.pillTopExpr,
              height: nav.pillHeightExpr,
              borderRadius: 'var(--r-pill)',
              background: 'var(--accent)',
              pointerEvents: 'none',
              transition: nav.isSwiping
                ? 'none'
                : 'top var(--t-page) var(--spring-press)',
            }}
          />

          {items.map((item, idx) => {
            const isActive = idx === nav.activeIndex;
            const isHighlighted = idx === nav.focusedPreviewIndex;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  if (nav.suppressClickRef.current) return;
                  if (idx !== nav.activeIndex) onSelect(item.path);
                }}
                style={{
                  color: isHighlighted ? 'var(--on-accent)' : 'var(--ct2)',
                  borderRadius: 'var(--r-pill)',
                  transition: 'color var(--t-fade) ease',
                }}
                className="relative z-10 flex items-center gap-3 h-[var(--h-btn)] px-4 w-full text-left font-bold text-[15px] bg-transparent border-0 cursor-pointer hover:text-[var(--ct)]"
              >
                <span className="inline-flex items-center justify-center shrink-0">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Primary Action at Bottom (EL-01) */}
      <div className="flex flex-col gap-2.5">
        <div className="caption font-bold px-2">Offline-ready PWA</div>
        <GlassButton
          variant="primary"
          fullWidth
          startIcon={<Plus size={18} strokeWidth={2} />}
          onClick={onNewTrip}
        >
          New trip
        </GlassButton>
      </div>
    </aside>
  );
};

export const GlassIconRail: React.FC<GlassIconRailProps> = ({
  items,
  activePath,
  onSelect,
  onNewTrip,
  className = '',
}) => {
  const nav = useVerticalNav(items, activePath, onSelect);

  return (
    <aside
      aria-label="Rail navigation"
      className={[
        'glass g-bar soft-shadow rounded-[var(--r-card)] w-[88px] py-4 px-2.5 shrink-0 flex flex-col items-center justify-between gap-5 select-none',
        'sticky h-[calc(100dvh-max(20px,env(safe-area-inset-top))-max(20px,env(safe-area-inset-bottom)))] top-[max(20px,env(safe-area-inset-top))] self-start',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex flex-col items-center gap-4 w-full">
        {/* Brand Emblem (EL-14) */}
        <button
          type="button"
          aria-label="Tripmate Trips"
          onClick={() => onSelect('/trips')}
          className="inline-flex items-center justify-center min-w-[var(--h-btn)] min-h-[var(--h-btn)] bg-transparent border-0 cursor-pointer"
        >
          <GlassIconTile>
            <Compass size={20} strokeWidth={2} />
          </GlassIconTile>
        </button>

        {/* Rail Nav Items */}
        <nav
          ref={nav.trackRef}
          aria-label="Main navigation"
          onPointerDown={nav.handlePointerDown}
          onPointerMove={nav.handlePointerMove}
          onPointerUp={(e) => nav.finishPointer(e, false)}
          onPointerCancel={(e) => nav.finishPointer(e, true)}
          onLostPointerCapture={(e) => nav.finishPointer(e, false)}
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            gap: `${NAV_GAP_PX}px`,
            width: '100%',
            touchAction: 'pan-x',
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: nav.pillTopExpr,
              height: nav.pillHeightExpr,
              borderRadius: 'var(--r-card)',
              background: 'var(--accent)',
              pointerEvents: 'none',
              transition: nav.isSwiping
                ? 'none'
                : 'top var(--t-page) var(--spring-press)',
            }}
          />

          {items.map((item, idx) => {
            const isActive = idx === nav.activeIndex;
            const isHighlighted = idx === nav.focusedPreviewIndex;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                onClick={() => {
                  if (nav.suppressClickRef.current) return;
                  if (idx !== nav.activeIndex) onSelect(item.path);
                }}
                style={{
                  color: isHighlighted ? 'var(--on-accent)' : 'var(--ct2)',
                  borderRadius: 'var(--r-card)',
                  transition: 'color var(--t-fade) ease',
                }}
                className="relative z-10 w-full min-h-[56px] py-2 px-1 flex flex-col items-center justify-center gap-1 text-center bg-transparent border-0 cursor-pointer"
              >
                <span className="inline-flex items-center justify-center">
                  {item.icon}
                </span>
                <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* New trip action at Bottom (EL-08) */}
      <GlassIconButton
        variant="accent"
        aria-label="New trip"
        title="New trip"
        onClick={onNewTrip}
      >
        <Plus size={20} strokeWidth={2} />
      </GlassIconButton>
    </aside>
  );
};

export const EL12Sidebar = GlassSidebar;
export const EL12Rail = GlassIconRail;
