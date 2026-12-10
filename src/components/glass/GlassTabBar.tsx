import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * EL-09 TabBar
 * Uses tripmate-theme.css `.tabbar`, `.glass`, and theme variables (phone < 700px).
 * Supports progressive liquid blur & spring bounce on hover/swipe, and shrinks while
 * hiding labels when scrolling down on any page.
 */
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
  const currentIdx = items.findIndex((item) => activePath.startsWith(item.path));
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;

  const navRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const scrollPositionsRef = useRef<WeakMap<EventTarget, number>>(new WeakMap());
  const suppressClickRef = useRef(false);
  const bounceTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    swiped: boolean;
  } | null>(null);

  const [isScrolledCompact, setIsScrolledCompact] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [swipeIndex, setSwipeIndex] = useState<number | null>(null);
  const [isSwiping, setIsSwiping] = useState(false);
  const [pointerPct, setPointerPct] = useState<number>(
    items.length > 0 ? ((activeIndex + 0.5) / items.length) * 100 : 50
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

  // Reset compact state cleanly on route changes
  useEffect(() => {
    setIsScrolledCompact(false);
    scrollPositionsRef.current = new WeakMap();
  }, [activePath]);

  // Listen for vertical scroll on window or any scrollable page container
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const handleScroll = (event: Event) => {
      const target = event.target ?? window;
      if (
        target instanceof Element &&
        target.closest(
          '[role="dialog"], [role="menu"], [role="listbox"], [data-tabbar-ignore-scroll]'
        )
      ) {
        return;
      }

      const isRoot =
        target === window ||
        target === document ||
        target === document.documentElement ||
        target === document.body;

      const keyTarget: EventTarget = isRoot ? window : target;

      let currentY = 0;
      let maxScrollY = 0;
      if (isRoot) {
        currentY = window.scrollY || document.documentElement.scrollTop || 0;
        maxScrollY = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
      } else if (target instanceof HTMLElement) {
        currentY = target.scrollTop;
        maxScrollY = Math.max(0, target.scrollHeight - target.clientHeight);
      }

      if (maxScrollY < 32) return;

      const prevY = scrollPositionsRef.current.get(keyTarget) ?? currentY;
      const delta = currentY - prevY;
      scrollPositionsRef.current.set(keyTarget, currentY);

      if (currentY <= 12) {
        setIsScrolledCompact(false);
        return;
      }

      // Ignore tiny elastic bounce right at the bottom edge
      const nearBottom = maxScrollY > 40 && currentY >= maxScrollY - 4;
      if (delta > 6 && currentY > 28) {
        setIsScrolledCompact(true);
      } else if (delta < (nearBottom ? -18 : -8)) {
        setIsScrolledCompact(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  const computeTrackMetrics = (clientX: number) => {
    const trackEl = trackRef.current ?? navRef.current;
    if (!trackEl || items.length === 0) {
      return { pct: 50, continuousIdx: activeIndex, snappedIdx: activeIndex };
    }
    const rect = trackEl.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const rel = Math.min(1, Math.max(0, (clientX - rect.left) / width));
    const rawIdx = ((clientX - rect.left) / width) * items.length - 0.5;
    // Soft rubber-band clamp past edges
    const clampedIdx =
      rawIdx < 0
        ? Math.max(-0.18, rawIdx * 0.28)
        : rawIdx > items.length - 1
          ? Math.min(items.length - 1 + 0.18, items.length - 1 + (rawIdx - (items.length - 1)) * 0.28)
          : rawIdx;
    const snappedIdx = Math.min(items.length - 1, Math.max(0, Math.floor(rel * items.length)));
    return {
      pct: rel * 100,
      continuousIdx: clampedIdx,
      snappedIdx,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const { pct } = computeTrackMetrics(e.clientX);
    setPointerPct(pct);
    setLiquidIntensity((prev) => Math.max(prev, 0.45));
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      swiped: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const metrics = computeTrackMetrics(e.clientX);
    const state = dragRef.current;

    if (state && state.pointerId === e.pointerId) {
      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;

      if (!state.swiped && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
        state.swiped = true;
        setIsSwiping(true);
        setHoverIndex(null);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }

      if (state.swiped) {
        const now = performance.now();
        const dt = Math.max(8, now - state.lastTime);
        const velocity = Math.abs(e.clientX - state.lastX) / dt;
        state.lastX = e.clientX;
        state.lastTime = now;

        setPointerPct(metrics.pct);
        setSwipeIndex(metrics.continuousIdx);
        setLiquidIntensity(Math.min(1, 0.58 + velocity * 0.42));
        return;
      }
    }

    // Hover feedback (desktop / trackpad / stylus / mouse)
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      const now = performance.now();
      const lastX = state?.lastX ?? e.clientX;
      const dt = Math.max(12, now - (state?.lastTime ?? now - 16));
      const speed = Math.abs(e.clientX - lastX) / dt;
      setPointerPct(metrics.pct);
      setHoverIndex(metrics.snappedIdx);
      setLiquidIntensity(Math.min(0.85, 0.42 + speed * 0.35));
    }
  };

  const finishPointer = (e: React.PointerEvent<HTMLElement>, cancelled = false) => {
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
        e.currentTarget.releasePointerCapture(e.pointerId);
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

  const handleTabClick = (idx: number, path: string) => {
    if (suppressClickRef.current) return;
    triggerBounce();
    setIsScrolledCompact(false);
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

  const slotCount = Math.max(1, items.length);
  const pillWidthExpr = `calc((100% - ${(slotCount - 1) * 4}px) / ${slotCount})`;
  const pillLeftExpr = `calc(${visualIndex} * ((100% + 4px) / ${slotCount}))`;
  const hoverLeftExpr =
    hoverIndex !== null ? `calc(${hoverIndex} * ((100% + 4px) / ${slotCount}))` : '0px';

  // Progressive liquid blur on dock backdrop (rest uses tripmate-theme --blur = blur(36px) saturate(180%))
  const dynamicBlurPx = (36 + liquidIntensity * 14).toFixed(1);
  const dynamicSaturatePct = Math.round(180 + liquidIntensity * 45);
  const dynamicBackdrop =
    liquidIntensity > 0.02
      ? `blur(${dynamicBlurPx}px) saturate(${dynamicSaturatePct}%)`
      : undefined;

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onPointerLeave={handlePointerLeave}
      style={{
        left: '20px',
        right: '20px',
        marginInline: 'auto',
        width: isScrolledCompact ? 'min(248px, calc(100vw - 96px))' : 'calc(100vw - 40px)',
        height: isScrolledCompact ? '52px' : '68px',
        padding: isScrolledCompact ? '6px' : '8px',
        borderRadius: isScrolledCompact ? '26px' : '34px',
        bottom: isScrolledCompact
          ? 'calc(16px + env(safe-area-inset-bottom))'
          : 'calc(24px + env(safe-area-inset-bottom))',
        touchAction: 'pan-y',
        overflow: 'hidden',
        ...(dynamicBackdrop
          ? {
              backdropFilter: dynamicBackdrop,
              WebkitBackdropFilter: dynamicBackdrop,
            }
          : {}),
        transition: [
          'width 360ms cubic-bezier(0.32, 1.24, 0.45, 1)',
          'height 340ms cubic-bezier(0.32, 1.24, 0.45, 1)',
          'padding 320ms cubic-bezier(0.32, 1.24, 0.45, 1)',
          'border-radius 320ms cubic-bezier(0.32, 1.24, 0.45, 1)',
          'bottom 340ms cubic-bezier(0.32, 1.24, 0.45, 1)',
          'backdrop-filter 200ms ease-out',
        ].join(', '),
      }}
      className={[
        'tabbar glass z-40 select-none',
        isBouncing ? 'tm-tabbar-dock-bounce' : '',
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
          flex: 'none',
          borderRadius: 'inherit',
          pointerEvents: 'none',
          background: `radial-gradient(128px 66px at ${pointerPct}% 50%, color-mix(in srgb, var(--a) ${Math.round(
            16 + liquidIntensity * 18
          )}%, var(--glass-b)) 0%, var(--tint) 42%, transparent 78%)`,
          filter: `blur(${Math.round(10 + liquidIntensity * 10)}px)`,
          opacity: isInteracting ? 0.55 + liquidIntensity * 0.45 : 0,
          transition: isSwiping ? 'opacity 120ms ease-out' : 'opacity 260ms ease-out, filter 220ms ease-out',
        }}
      />

      {/* Inner equal-width pill track */}
      <div
        ref={trackRef}
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'stretch',
          justifyContent: 'stretch',
          flex: 1,
          minWidth: 0,
          height: '100%',
          gap: '4px',
          padding: 0,
          borderRadius: isScrolledCompact ? '20px' : '26px',
          background: 'transparent',
        }}
      >
        {/* Soft hover liquid droplet when hovering an inactive tab */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: hoverLeftExpr,
            width: pillWidthExpr,
            borderRadius: isScrolledCompact ? '20px' : '26px',
            background: 'var(--tint)',
            boxShadow: 'var(--hi)',
            backdropFilter: `blur(${Math.round(10 + liquidIntensity * 8)}px) saturate(165%)`,
            WebkitBackdropFilter: `blur(${Math.round(10 + liquidIntensity * 8)}px) saturate(165%)`,
            opacity:
              !isSwiping && hoverIndex !== null && hoverIndex !== activeIndex
                ? 0.55
                : 0,
            transform:
              !isSwiping && hoverIndex !== null && hoverIndex !== activeIndex
                ? 'scale(1.02)'
                : 'scale(0.94)',
            pointerEvents: 'none',
            transition:
              'left 280ms cubic-bezier(0.34, 1.4, 0.64, 1), opacity 180ms ease, transform 240ms cubic-bezier(0.34, 1.4, 0.64, 1), border-radius 320ms cubic-bezier(0.32, 1.24, 0.45, 1)',
          }}
        />

        {/* Active / Swiping liquid glass pill */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: pillLeftExpr,
            width: pillWidthExpr,
            borderRadius: isScrolledCompact ? '20px' : '26px',
            pointerEvents: 'none',
            transition: isSwiping
              ? 'none'
              : [
                  'left 420ms cubic-bezier(0.34, 1.42, 0.64, 1)',
                  'border-radius 320ms cubic-bezier(0.32, 1.24, 0.45, 1)',
                ].join(', '),
          }}
        >
          <div
            className={isBouncing ? 'tm-tabbar-pill-bounce' : ''}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 'inherit',
              background: 'var(--tint)',
              boxShadow: isSwiping
                ? 'var(--hi), 0 6px 20px color-mix(in srgb, var(--a) 22%, transparent)'
                : 'var(--hi)',
              border: isInteracting
                ? '1px solid color-mix(in srgb, var(--glass-b) 72%, transparent)'
                : '1px solid transparent',
              backdropFilter: isInteracting
                ? `blur(${Math.round(10 + liquidIntensity * 12)}px) saturate(185%)`
                : undefined,
              WebkitBackdropFilter: isInteracting
                ? `blur(${Math.round(10 + liquidIntensity * 12)}px) saturate(185%)`
                : undefined,
              transform: isSwiping
                ? `scale(${(1.04 + liquidIntensity * 0.05).toFixed(3)}, ${(
                    1.05 +
                    liquidIntensity * 0.04
                  ).toFixed(3)})`
                : hoverIndex !== null && hoverIndex !== activeIndex
                  ? 'scale(1.02, 0.98)'
                  : undefined,
              transition: isSwiping
                ? 'transform 120ms ease-out, box-shadow 140ms ease-out, border-color 140ms ease-out'
                : 'transform 280ms cubic-bezier(0.34, 1.44, 0.64, 1), box-shadow 220ms ease-out, border-color 220ms ease-out',
            }}
          />
        </div>

        {items.map((item, idx) => {
          const isCurrentRoute = idx === activeIndex;
          const isHighlighted = idx === focusedPreviewIndex;
          const isHovered = !isSwiping && hoverIndex === idx;

          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-current={isCurrentRoute ? 'page' : undefined}
              onClick={() => handleTabClick(idx, item.path)}
              style={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isScrolledCompact ? '0px' : '3px',
                borderRadius: isScrolledCompact ? '20px' : '26px',
                background: 'transparent',
                boxShadow: 'none',
                border: 'none',
                color: isHighlighted || isHovered ? 'var(--a)' : 'var(--t2)',
                font: '700 11px var(--font)',
                transition: 'color 180ms ease, gap 280ms cubic-bezier(0.32, 1.24, 0.45, 1)',
              }}
              className={['cursor-pointer min-w-0', isCurrentRoute ? 'on' : '']
                .filter(Boolean)
                .join(' ')}
            >
              <span
                className={[
                  'inline-flex items-center justify-center',
                  isCurrentRoute && isBouncing ? 'tm-tabbar-icon-bounce' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{
                  transform:
                    isSwiping && isHighlighted
                      ? 'translateY(-1px) scale(1.12)'
                      : isHovered && !isCurrentRoute
                        ? 'translateY(-2px) scale(1.08)'
                        : isScrolledCompact
                          ? 'scale(0.98)'
                          : 'scale(1)',
                  transition: 'transform 260ms cubic-bezier(0.34, 1.48, 0.64, 1)',
                }}
              >
                {item.icon}
              </span>
              <span
                aria-hidden={isScrolledCompact}
                className="leading-none whitespace-nowrap overflow-hidden"
                style={{
                  opacity: isScrolledCompact ? 0 : 1,
                  maxHeight: isScrolledCompact ? '0px' : '14px',
                  transform: isScrolledCompact
                    ? 'translateY(4px) scale(0.82)'
                    : 'translateY(0) scale(1)',
                  transition:
                    'opacity 200ms ease, max-height 260ms cubic-bezier(0.32, 1.24, 0.45, 1), transform 240ms cubic-bezier(0.32, 1.24, 0.45, 1)',
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const EL09TabBar = GlassTabBar;
