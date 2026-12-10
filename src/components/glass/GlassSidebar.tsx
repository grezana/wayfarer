import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, Plus } from 'lucide-react';
import { GlassButton } from './GlassButton';
import { GlassIconButton } from './GlassIconButton';
import { GlassIconTile } from './GlassIconTile';

/**
 * EL-12 Sidebar/Rail
 * Uses tripmate-theme.css `.sidebar`, `.rail`, `.glass`, `.nav-item`, `.nav-item.on`.
 * Supports progressive liquid glass blur, hover droplet, vertical swipe scrubbing,
 * and spring overshoot bounce matching the mobile floating tab bar (EL-09).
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

function useVerticalGlassNav(
  items: GlassNavItem[],
  activePath: string,
  onSelect: (path: string) => void
) {
  const currentIdx = items.findIndex((item) => activePath.startsWith(item.path));
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;
  const slotCount = Math.max(1, items.length);

  const asideRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLElement | null>(null);
  const suppressClickRef = useRef(false);
  const bounceTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastY: number;
    lastTime: number;
    swiped: boolean;
  } | null>(null);

  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [swipeIndex, setSwipeIndex] = useState<number | null>(null);
  const [isSwiping, setIsSwiping] = useState(false);
  const [pointerPctY, setPointerPctY] = useState<number>(
    ((activeIndex + 0.5) / slotCount) * 100
  );
  const [liquidIntensity, setLiquidIntensity] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);

  const triggerBounce = useCallback(() => {
    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
    }
    setIsBouncing(false);
    window.requestAnimationFrame(() => {
      setIsBouncing(true);
    });
    bounceTimerRef.current = window.setTimeout(() => {
      setIsBouncing(false);
      bounceTimerRef.current = null;
    }, 440);
  }, []);

  useEffect(() => {
    return () => {
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isSwiping && hoverIndex === null) {
      setPointerPctY(((activeIndex + 0.5) / slotCount) * 100);
    }
  }, [activeIndex, hoverIndex, isSwiping, slotCount]);

  // Reset transient hover/drag state on tablet orientation or viewport flip
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const resetGesture = () => {
      dragRef.current = null;
      setIsSwiping(false);
      setSwipeIndex(null);
      setHoverIndex(null);
      setLiquidIntensity(0);
    };
    window.addEventListener('orientationchange', resetGesture);
    window.addEventListener('resize', resetGesture);
    return () => {
      window.removeEventListener('orientationchange', resetGesture);
      window.removeEventListener('resize', resetGesture);
    };
  }, []);

  const computeTrackMetrics = (clientY: number) => {
    const trackEl = trackRef.current;
    if (!trackEl || items.length === 0) {
      return { pctY: 50, continuousIdx: activeIndex, snappedIdx: activeIndex };
    }
    const rect = trackEl.getBoundingClientRect();
    const height = Math.max(1, rect.height);
    const rel = Math.min(1, Math.max(0, (clientY - rect.top) / height));
    const rawIdx = ((clientY - rect.top) / height) * items.length - 0.5;
    // Soft rubber-band clamp past top/bottom edges
    const clampedIdx =
      rawIdx < 0
        ? Math.max(-0.18, rawIdx * 0.28)
        : rawIdx > items.length - 1
          ? Math.min(
              items.length - 1 + 0.18,
              items.length - 1 + (rawIdx - (items.length - 1)) * 0.28
            )
          : rawIdx;
    const snappedIdx = Math.min(
      items.length - 1,
      Math.max(0, Math.floor(rel * items.length))
    );
    return {
      pctY: rel * 100,
      continuousIdx: clampedIdx,
      snappedIdx,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const { pctY } = computeTrackMetrics(e.clientY);
    setPointerPctY(pctY);
    setLiquidIntensity((prev) => Math.max(prev, 0.45));
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      swiped: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const metrics = computeTrackMetrics(e.clientY);
    const state = dragRef.current;

    if (state && state.pointerId === e.pointerId) {
      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;

      if (!state.swiped && Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) {
        state.swiped = true;
        setIsSwiping(true);
        setHoverIndex(null);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if pointer capture is unsupported
        }
      }

      if (state.swiped) {
        const now = performance.now();
        const dt = Math.max(8, now - state.lastTime);
        const velocity = Math.abs(e.clientY - state.lastY) / dt;
        state.lastY = e.clientY;
        state.lastTime = now;

        setPointerPctY(metrics.pctY);
        setSwipeIndex(metrics.continuousIdx);
        setLiquidIntensity(Math.min(1, 0.58 + velocity * 0.42));
        return;
      }
    }

    // Hover feedback (desktop mouse / trackpad / tablet stylus)
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      const now = performance.now();
      const lastY = state?.lastY ?? e.clientY;
      const dt = Math.max(12, now - (state?.lastTime ?? now - 16));
      const speed = Math.abs(e.clientY - lastY) / dt;
      setPointerPctY(metrics.pctY);
      setHoverIndex(metrics.snappedIdx);
      setLiquidIntensity(Math.min(0.85, 0.42 + speed * 0.35));
    }
  };

  const finishPointer = (
    e: React.PointerEvent<HTMLElement>,
    cancelled = false
  ) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) {
      if (e.pointerType !== 'mouse') {
        setLiquidIntensity(0);
      }
      return;
    }

    const wasSwiped = state.swiped;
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
        Math.max(0, Math.round(swipeIndex ?? activeIndex))
      );

      suppressClickRef.current = true;
      window.requestAnimationFrame(() => {
        suppressClickRef.current = false;
      });

      setIsSwiping(false);
      setSwipeIndex(null);
      setHoverIndex(null);
      setLiquidIntensity(e.pointerType === 'mouse' ? 0.35 : 0);
      triggerBounce();

      if (!cancelled && items[targetIdx] && targetIdx !== activeIndex) {
        onSelect(items[targetIdx].path);
      }
    } else if (e.pointerType !== 'mouse') {
      setLiquidIntensity(0);
    }
  };

  const handlePointerLeave = () => {
    if (isSwiping) return;
    setHoverIndex(null);
    setLiquidIntensity(0);
  };

  const handleItemClick = (idx: number, path: string) => {
    if (suppressClickRef.current) return;
    triggerBounce();
    if (idx !== activeIndex) {
      onSelect(path);
    }
  };

  const visualIndex = swipeIndex !== null ? swipeIndex : activeIndex;
  const focusedPreviewIndex =
    swipeIndex !== null
      ? Math.min(items.length - 1, Math.max(0, Math.round(swipeIndex)))
      : activeIndex;
  const isInteracting = isSwiping || hoverIndex !== null || liquidIntensity > 0.05;

  const pillHeightExpr = `calc((100% - ${(slotCount - 1) * NAV_GAP_PX}px) / ${slotCount})`;
  const pillTopExpr = `calc(${visualIndex} * ((100% + ${NAV_GAP_PX}px) / ${slotCount}))`;
  const hoverTopExpr =
    hoverIndex !== null
      ? `calc(${hoverIndex} * ((100% + ${NAV_GAP_PX}px) / ${slotCount}))`
      : '0px';

  const dynamicBlurPx = (36 + liquidIntensity * 14).toFixed(1);
  const dynamicSaturatePct = Math.round(180 + liquidIntensity * 45);
  const dynamicBackdrop =
    liquidIntensity > 0.02
      ? `blur(${dynamicBlurPx}px) saturate(${dynamicSaturatePct}%)`
      : undefined;

  return {
    asideRef,
    trackRef,
    activeIndex,
    hoverIndex,
    isSwiping,
    pointerPctY,
    liquidIntensity,
    isBouncing,
    focusedPreviewIndex,
    isInteracting,
    pillHeightExpr,
    pillTopExpr,
    hoverTopExpr,
    dynamicBackdrop,
    handlePointerDown,
    handlePointerMove,
    finishPointer,
    handlePointerLeave,
    handleItemClick,
  };
}

export const GlassSidebar: React.FC<GlassSidebarProps> = ({
  items,
  activePath,
  onSelect,
  onNewTrip,
  className = '',
}) => {
  const nav = useVerticalGlassNav(items, activePath, onSelect);

  return (
    <aside
      ref={nav.asideRef}
      aria-label="Sidebar navigation"
      style={{
        position: 'sticky',
        overflow: 'hidden',
        ...(nav.dynamicBackdrop
          ? {
              backdropFilter: nav.dynamicBackdrop,
              WebkitBackdropFilter: nav.dynamicBackdrop,
            }
          : {}),
        transition: 'backdrop-filter 200ms ease-out',
      }}
      className={[
        'sidebar glass shrink-0 flex flex-col justify-between gap-6 select-none',
        'h-[calc(100dvh-56px)] top-[28px] self-start',
        nav.isBouncing ? 'tm-tabbar-dock-bounce' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Progressive liquid blur & specular spotlight overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          pointerEvents: 'none',
          background: `radial-gradient(156px 140px at 50% ${nav.pointerPctY}%, color-mix(in srgb, var(--a) ${Math.round(
            16 + nav.liquidIntensity * 18
          )}%, var(--glass-b)) 0%, var(--tint) 44%, transparent 78%)`,
          filter: `blur(${Math.round(12 + nav.liquidIntensity * 10)}px)`,
          opacity: nav.isInteracting ? 0.55 + nav.liquidIntensity * 0.45 : 0,
          transition: nav.isSwiping
            ? 'opacity 120ms ease-out'
            : 'opacity 260ms ease-out, filter 220ms ease-out',
        }}
      />

      <div className="relative z-10 flex flex-col gap-5 min-w-0">
        {/* Brand Header */}
        <button
          type="button"
          onClick={() => onSelect('/trips')}
          className="flex items-center gap-3 px-1.5 py-1 text-left min-h-[44px] cursor-pointer"
        >
          <GlassIconTile>
            <Compass size={20} strokeWidth={2} />
          </GlassIconTile>
          <span className="section tracking-[-0.02em] text-[var(--t)] whitespace-nowrap">
            Tripmate
          </span>
        </button>

        {/* Primary Action (EL-01) */}
        <GlassButton
          variant="primary"
          fullWidth
          startIcon={<Plus size={18} strokeWidth={2} />}
          onClick={onNewTrip}
        >
          New trip
        </GlassButton>

        {/* Nav Links Track with Hover Droplet + Vertical Swipe Glass Pill */}
        <nav
          ref={nav.trackRef}
          aria-label="Main navigation"
          onPointerDown={nav.handlePointerDown}
          onPointerMove={nav.handlePointerMove}
          onPointerUp={(e) => nav.finishPointer(e, false)}
          onPointerCancel={(e) => nav.finishPointer(e, true)}
          onLostPointerCapture={(e) => nav.finishPointer(e, false)}
          onPointerLeave={nav.handlePointerLeave}
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: `${NAV_GAP_PX}px`,
            touchAction: 'pan-x',
          }}
        >
          {/* Soft hover liquid droplet */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: nav.hoverTopExpr,
              height: nav.pillHeightExpr,
              borderRadius: '18px',
              background: 'var(--tint)',
              boxShadow: 'var(--hi)',
              backdropFilter: `blur(${Math.round(10 + nav.liquidIntensity * 8)}px) saturate(165%)`,
              WebkitBackdropFilter: `blur(${Math.round(10 + nav.liquidIntensity * 8)}px) saturate(165%)`,
              opacity:
                !nav.isSwiping &&
                nav.hoverIndex !== null &&
                nav.hoverIndex !== nav.activeIndex
                  ? 0.55
                  : 0,
              transform:
                !nav.isSwiping &&
                nav.hoverIndex !== null &&
                nav.hoverIndex !== nav.activeIndex
                  ? 'scale(1.02)'
                  : 'scale(0.95)',
              pointerEvents: 'none',
              transition:
                'top 280ms cubic-bezier(0.34, 1.4, 0.64, 1), opacity 180ms ease, transform 240ms cubic-bezier(0.34, 1.4, 0.64, 1)',
            }}
          />

          {/* Active / Swiping liquid glass pill */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: nav.pillTopExpr,
              height: nav.pillHeightExpr,
              borderRadius: '18px',
              pointerEvents: 'none',
              transition: nav.isSwiping
                ? 'none'
                : 'top 420ms cubic-bezier(0.34, 1.42, 0.64, 1)',
            }}
          >
            <div
              className={nav.isBouncing ? 'tm-tabbar-pill-bounce' : ''}
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 'inherit',
                background: 'var(--tint)',
                boxShadow: nav.isSwiping
                  ? 'var(--hi), 0 6px 20px color-mix(in srgb, var(--a) 22%, transparent)'
                  : 'var(--hi)',
                border: nav.isInteracting
                  ? '1px solid color-mix(in srgb, var(--glass-b) 72%, transparent)'
                  : '1px solid transparent',
                backdropFilter: nav.isInteracting
                  ? `blur(${Math.round(10 + nav.liquidIntensity * 12)}px) saturate(185%)`
                  : undefined,
                WebkitBackdropFilter: nav.isInteracting
                  ? `blur(${Math.round(10 + nav.liquidIntensity * 12)}px) saturate(185%)`
                  : undefined,
                transform: nav.isSwiping
                  ? `scale(${(1.03 + nav.liquidIntensity * 0.04).toFixed(3)}, ${(
                      1.04 +
                      nav.liquidIntensity * 0.04
                    ).toFixed(3)})`
                  : nav.hoverIndex !== null && nav.hoverIndex !== nav.activeIndex
                    ? 'scale(0.985, 1.02)'
                    : undefined,
                transition: nav.isSwiping
                  ? 'transform 120ms ease-out, box-shadow 140ms ease-out, border-color 140ms ease-out'
                  : 'transform 280ms cubic-bezier(0.34, 1.44, 0.64, 1), box-shadow 220ms ease-out, border-color 220ms ease-out',
              }}
            />
          </div>

          {items.map((item, idx) => {
            const isActive = idx === nav.activeIndex;
            const isHighlighted = idx === nav.focusedPreviewIndex;
            const isHovered = !nav.isSwiping && nav.hoverIndex === idx;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => nav.handleItemClick(idx, item.path)}
                style={{
                  position: 'relative',
                  zIndex: 1,
                  minHeight: '46px',
                  background: 'transparent',
                  boxShadow: 'none',
                  border: 'none',
                  color: isHighlighted || isHovered ? 'var(--a)' : 'var(--t2)',
                  transition: 'color 180ms ease',
                }}
                className="nav-item w-full text-left cursor-pointer"
              >
                <span
                  className={[
                    'inline-flex items-center justify-center shrink-0',
                    isActive && nav.isBouncing ? 'tm-tabbar-icon-bounce' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    transform:
                      nav.isSwiping && isHighlighted
                        ? 'scale(1.12)'
                        : isHovered && !isActive
                          ? 'scale(1.08)'
                          : 'scale(1)',
                    transition: 'transform 260ms cubic-bezier(0.34, 1.48, 0.64, 1)',
                  }}
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="relative z-10 label px-2">Offline-ready PWA</div>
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
  const nav = useVerticalGlassNav(items, activePath, onSelect);

  return (
    <aside
      ref={nav.asideRef}
      aria-label="Rail navigation"
      style={{
        position: 'sticky',
        overflow: 'hidden',
        ...(nav.dynamicBackdrop
          ? {
              backdropFilter: nav.dynamicBackdrop,
              WebkitBackdropFilter: nav.dynamicBackdrop,
            }
          : {}),
        transition: 'backdrop-filter 200ms ease-out',
      }}
      className={[
        'sidebar rail glass shrink-0 flex flex-col items-center justify-between gap-5 select-none',
        'h-[calc(100dvh-40px)] top-[20px] self-start',
        nav.isBouncing ? 'tm-tabbar-dock-bounce' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Progressive liquid blur & specular spotlight overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          pointerEvents: 'none',
          background: `radial-gradient(88px 128px at 50% ${nav.pointerPctY}%, color-mix(in srgb, var(--a) ${Math.round(
            16 + nav.liquidIntensity * 18
          )}%, var(--glass-b)) 0%, var(--tint) 44%, transparent 78%)`,
          filter: `blur(${Math.round(10 + nav.liquidIntensity * 10)}px)`,
          opacity: nav.isInteracting ? 0.55 + nav.liquidIntensity * 0.45 : 0,
          transition: nav.isSwiping
            ? 'opacity 120ms ease-out'
            : 'opacity 260ms ease-out, filter 220ms ease-out',
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-4 w-full">
        {/* Brand Emblem (EL-14) */}
        <button
          type="button"
          aria-label="Tripmate Trips"
          onClick={() => onSelect('/trips')}
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <GlassIconTile>
            <Compass size={20} strokeWidth={2} />
          </GlassIconTile>
        </button>

        {/* New trip action (EL-08) */}
        <GlassIconButton
          variant="accent"
          aria-label="New trip"
          title="New trip"
          onClick={onNewTrip}
        >
          <Plus size={20} strokeWidth={2} />
        </GlassIconButton>

        {/* Rail Nav Items Track with Hover Droplet + Vertical Swipe Glass Pill */}
        <nav
          ref={nav.trackRef}
          aria-label="Main navigation"
          onPointerDown={nav.handlePointerDown}
          onPointerMove={nav.handlePointerMove}
          onPointerUp={(e) => nav.finishPointer(e, false)}
          onPointerCancel={(e) => nav.finishPointer(e, true)}
          onLostPointerCapture={(e) => nav.finishPointer(e, false)}
          onPointerLeave={nav.handlePointerLeave}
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
          {/* Soft hover liquid droplet */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: nav.hoverTopExpr,
              height: nav.pillHeightExpr,
              borderRadius: '18px',
              background: 'var(--tint)',
              boxShadow: 'var(--hi)',
              backdropFilter: `blur(${Math.round(10 + nav.liquidIntensity * 8)}px) saturate(165%)`,
              WebkitBackdropFilter: `blur(${Math.round(10 + nav.liquidIntensity * 8)}px) saturate(165%)`,
              opacity:
                !nav.isSwiping &&
                nav.hoverIndex !== null &&
                nav.hoverIndex !== nav.activeIndex
                  ? 0.55
                  : 0,
              transform:
                !nav.isSwiping &&
                nav.hoverIndex !== null &&
                nav.hoverIndex !== nav.activeIndex
                  ? 'scale(1.02)'
                  : 'scale(0.94)',
              pointerEvents: 'none',
              transition:
                'top 280ms cubic-bezier(0.34, 1.4, 0.64, 1), opacity 180ms ease, transform 240ms cubic-bezier(0.34, 1.4, 0.64, 1)',
            }}
          />

          {/* Active / Swiping liquid glass pill */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: nav.pillTopExpr,
              height: nav.pillHeightExpr,
              borderRadius: '18px',
              pointerEvents: 'none',
              transition: nav.isSwiping
                ? 'none'
                : 'top 420ms cubic-bezier(0.34, 1.42, 0.64, 1)',
            }}
          >
            <div
              className={nav.isBouncing ? 'tm-tabbar-pill-bounce' : ''}
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 'inherit',
                background: 'var(--tint)',
                boxShadow: nav.isSwiping
                  ? 'var(--hi), 0 6px 20px color-mix(in srgb, var(--a) 22%, transparent)'
                  : 'var(--hi)',
                border: nav.isInteracting
                  ? '1px solid color-mix(in srgb, var(--glass-b) 72%, transparent)'
                  : '1px solid transparent',
                backdropFilter: nav.isInteracting
                  ? `blur(${Math.round(10 + nav.liquidIntensity * 12)}px) saturate(185%)`
                  : undefined,
                WebkitBackdropFilter: nav.isInteracting
                  ? `blur(${Math.round(10 + nav.liquidIntensity * 12)}px) saturate(185%)`
                  : undefined,
                transform: nav.isSwiping
                  ? `scale(${(1.04 + nav.liquidIntensity * 0.05).toFixed(3)}, ${(
                      1.05 +
                      nav.liquidIntensity * 0.04
                    ).toFixed(3)})`
                  : nav.hoverIndex !== null && nav.hoverIndex !== nav.activeIndex
                    ? 'scale(0.98, 1.02)'
                    : undefined,
                transition: nav.isSwiping
                  ? 'transform 120ms ease-out, box-shadow 140ms ease-out, border-color 140ms ease-out'
                  : 'transform 280ms cubic-bezier(0.34, 1.44, 0.64, 1), box-shadow 220ms ease-out, border-color 220ms ease-out',
              }}
            />
          </div>

          {items.map((item, idx) => {
            const isActive = idx === nav.activeIndex;
            const isHighlighted = idx === nav.focusedPreviewIndex;
            const isHovered = !nav.isSwiping && nav.hoverIndex === idx;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                onClick={() => nav.handleItemClick(idx, item.path)}
                style={{
                  position: 'relative',
                  zIndex: 1,
                  minHeight: '58px',
                  padding: '8px 6px',
                  background: 'transparent',
                  boxShadow: 'none',
                  border: 'none',
                  color: isHighlighted || isHovered ? 'var(--a)' : 'var(--t2)',
                  transition: 'color 180ms ease',
                }}
                className="nav-item w-full flex-col justify-center gap-1 text-center cursor-pointer"
              >
                <span
                  className={[
                    'inline-flex items-center justify-center',
                    isActive && nav.isBouncing ? 'tm-tabbar-icon-bounce' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    transform:
                      nav.isSwiping && isHighlighted
                        ? 'translateY(-1px) scale(1.12)'
                        : isHovered && !isActive
                          ? 'translateY(-1px) scale(1.08)'
                          : 'scale(1)',
                    transition: 'transform 260ms cubic-bezier(0.34, 1.48, 0.64, 1)',
                  }}
                >
                  {item.icon}
                </span>
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export const EL12Sidebar = GlassSidebar;
export const EL12Rail = GlassIconRail;
