import React, { useEffect, useRef, useState } from 'react';
import { haptic } from '../../native/native';

/**
 * EL-09 TabBar
 * Uses tripmate-iris-theme.css `.nav-pill`, `.nav-pill > .on`, `.glass`, `.g-bar` (phone < 700px).
 * Supports horizontal swipe scrubbing across tabs.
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
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

export const GlassTabBar: React.FC<GlassTabBarProps> = ({
  items,
  activePath,
  onSelect,
  scrollContainerRef,
  className = '',
}) => {
  const currentIdx = items.findIndex((item) => activePath.startsWith(item.path));
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;
  const slotCount = Math.max(1, items.length);

  const trackRef = useRef<HTMLDivElement | null>(null);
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
  const [isCompact, setIsCompact] = useState(false);

  const lastScrollYRef = useRef(0);
  const scrollRafRef = useRef<number | null>(null);

  useEffect(() => {
    setIsCompact(false);
    const scrollEl =
      scrollContainerRef?.current ??
      (typeof document !== 'undefined' ? document.getElementById('app-scroll') : null);
    lastScrollYRef.current = scrollEl ? Math.max(0, scrollEl.scrollTop) : 0;
  }, [activePath, scrollContainerRef]);

  useEffect(() => {
    const scrollEl =
      scrollContainerRef?.current ??
      (typeof document !== 'undefined' ? document.getElementById('app-scroll') : null);
    if (!scrollEl) return;

    lastScrollYRef.current = Math.max(0, scrollEl.scrollTop);

    const updateScrollState = () => {
      scrollRafRef.current = null;
      const y = Math.max(0, scrollEl.scrollTop);
      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      if (y <= 14) {
        setIsCompact(false);
      } else if (delta > 3 && y > 20) {
        setIsCompact(true);
      } else if (delta < -10) {
        setIsCompact(false);
      }
    };

    const handleScroll = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(updateScrollState);
    };

    scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      scrollEl.removeEventListener('scroll', handleScroll);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, [scrollContainerRef]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const resetGesture = () => {
      dragRef.current = null;
      setIsSwiping(false);
      setSwipeIndex(null);
    };
    window.addEventListener('orientationchange', resetGesture);
    window.addEventListener('resize', resetGesture);
    return () => {
      window.removeEventListener('orientationchange', resetGesture);
      window.removeEventListener('resize', resetGesture);
    };
  }, []);

  const computeTrackMetrics = (clientX: number) => {
    const trackEl = trackRef.current;
    if (!trackEl || items.length === 0) {
      return { continuousIdx: activeIndex };
    }
    const rect = trackEl.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const rawIdx = ((clientX - rect.left) / width) * items.length - 0.5;
    const clampedIdx =
      rawIdx < 0
        ? Math.max(-0.12, rawIdx * 0.25)
        : rawIdx > items.length - 1
          ? Math.min(
              items.length - 1 + 0.12,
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

    if (!state.swiped && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
      state.swiped = true;
      setIsSwiping(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }

    if (state.swiped) {
      const metrics = computeTrackMetrics(e.clientX);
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
        haptic(6);
        onSelect(items[targetIdx].path);
      }
    }
  };

  const visualIndex = swipeIndex !== null ? swipeIndex : activeIndex;
  const focusedPreviewIndex =
    swipeIndex !== null
      ? Math.min(items.length - 1, Math.max(0, Math.round(swipeIndex)))
      : activeIndex;

  const pillWidthPct = 100 / slotCount;
  const pillLeftPct = visualIndex * pillWidthPct;

  return (
    <nav
      aria-label="Primary navigation"
      data-compact={isCompact ? 'true' : 'false'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onLostPointerCapture={(e) => finishPointer(e, false)}
      style={{
        touchAction: 'pan-y',
        width: isCompact
          ? 'min(224px, calc(100vw - max(96px, var(--sal) + var(--sar) + 32px)))'
          : 'min(420px, calc(100vw - max(32px, var(--sal) + var(--sar) + 16px)))',
        height: isCompact ? '44px' : 'var(--nav-h)',
        padding: isCompact ? '0 6px' : '0 10px',
        bottom: 'calc(var(--sab) + 12px)',
        transition:
          'width 280ms var(--ease-decel), height 280ms var(--ease-decel), padding 280ms var(--ease-decel), bottom 280ms var(--ease-decel)',
      }}
      className={[
        'nav-pill glass g-bar fixed z-40 left-1/2 -translate-x-1/2',
        'select-none',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        ref={trackRef}
        style={{
          height: '44px',
          transition: 'height 280ms var(--ease-decel)',
        }}
        className="relative flex flex-1 min-w-0 items-center"
      >
        {/* Active Iris .nav-pill > .on accent indicator */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${pillLeftPct}%`,
            width: `${pillWidthPct}%`,
            background: 'var(--accent)',
            borderRadius: 'var(--r-pill)',
            pointerEvents: 'none',
            transition: isSwiping
              ? 'none'
              : 'left var(--t-page) var(--spring-press)',
          }}
        />

        {items.map((item, idx) => {
          const isCurrentRoute = idx === activeIndex;
          const isHighlighted = idx === focusedPreviewIndex;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-current={isCurrentRoute ? 'page' : undefined}
              onClick={() => {
                if (suppressClickRef.current) return;
                if (idx !== activeIndex) {
                  haptic(6);
                  onSelect(item.path);
                }
              }}
              style={{
                color: isHighlighted ? 'var(--on-accent)' : 'var(--ct2)',
                borderRadius: 'var(--r-pill)',
                gap: isCompact ? '0px' : '2px',
                transition: 'color var(--t-fade) ease, gap 240ms var(--ease-decel)',
              }}
              className="relative z-10 flex-1 min-w-0 h-full flex flex-col items-center justify-center bg-transparent border-0 cursor-pointer"
            >
              <span
                className="inline-flex items-center justify-center shrink-0"
                style={{
                  transform: isCompact ? 'scale(0.94)' : 'scale(1)',
                  transition: 'transform 240ms var(--ease-decel)',
                }}
              >
                {item.icon}
              </span>
              <span
                aria-hidden={isCompact}
                style={{
                  maxHeight: isCompact ? '0px' : '14px',
                  opacity: isCompact ? 0 : 1,
                  transform: isCompact
                    ? 'translateY(3px) scale(0.82)'
                    : 'translateY(0) scale(1)',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                  transition:
                    'opacity 150ms ease, max-height 220ms var(--ease-decel), transform 200ms var(--ease-decel)',
                }}
                className="text-[11px] font-bold leading-none whitespace-nowrap"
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
