import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * EL-04 Segmented
 * Uses tripmate-theme.css `.seg` and theme tokens across mobile, tablet, and desktop.
 * Supports progressive liquid glass blur, hover droplet, horizontal swipe scrubbing,
 * and spring overshoot bounce matching the floating tab bar (EL-09).
 */
export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  ariaLabel?: string;
}

export interface GlassSegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  fullWidth?: boolean;
  compact?: boolean;
  className?: string;
}

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = true,
  compact = false,
  className = '',
}: GlassSegmentedControlProps<T>) {
  const currentIdx = options.findIndex((opt) => opt.value === value);
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;
  const slotCount = Math.max(1, options.length);
  const gapPx = compact ? 3 : 4;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const suppressClickRef = useRef(false);
  const bounceTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    swiped: boolean;
    latestSwipeIdx: number | null;
  } | null>(null);

  const baseFontPx = compact ? 13 : 14;
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [swipeIndex, setSwipeIndex] = useState<number | null>(null);
  const [isSwiping, setIsSwiping] = useState(false);
  const [pointerPct, setPointerPct] = useState<number>(
    ((activeIndex + 0.5) / slotCount) * 100
  );
  const [liquidIntensity, setLiquidIntensity] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);
  const [responsiveFontPx, setResponsiveFontPx] = useState<number>(baseFontPx);
  const [tightPadding, setTightPadding] = useState(false);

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
      setPointerPct(((activeIndex + 0.5) / slotCount) * 100);
    }
  }, [activeIndex, hoverIndex, isSwiping, slotCount]);

  // Fit all segment labels uniformly within available slot width without ellipsis truncation
  const optionsSignature = options
    .map((o) => `${o.value}:${typeof o.label === 'string' || typeof o.label === 'number' ? o.label : ''}`)
    .join('|');

  useLayoutEffect(() => {
    if (!fullWidth) {
      setResponsiveFontPx(baseFontPx);
      setTightPadding(false);
      return;
    }

    const trackEl = trackRef.current;
    if (!trackEl) return;

    let cancelled = false;
    const recalc = () => {
      if (cancelled) return;
      const trackWidth = trackEl.clientWidth;
      if (trackWidth <= 0) return;

      const slotWidth = (trackWidth - (slotCount - 1) * gapPx) / slotCount;
      const useTight = compact ? slotWidth < 96 : slotWidth < 114;
      setTightPadding(useTight);

      const hPad = compact ? (useTight ? 5 : 10) : (useTight ? 5 : 12);
      const availableInner = Math.max(24, slotWidth - hPad * 2 - 2);

      const buttons = trackEl.querySelectorAll<HTMLButtonElement>('button[role="tab"]');
      if (buttons.length === 0) return;

      const firstComputed = parseFloat(window.getComputedStyle(buttons[0]).fontSize);
      const currentPx = Number.isFinite(firstComputed) && firstComputed > 0 ? firstComputed : baseFontPx;

      let minRatio = Infinity;
      buttons.forEach((btn) => {
        const labelEl = btn.querySelector<HTMLElement>('[data-seg-label]');
        if (!labelEl) return;
        const iconEl = btn.querySelector<HTMLElement>('[data-seg-icon]');
        const iconWidth = iconEl ? iconEl.getBoundingClientRect().width + 6 : 0;
        const needed = labelEl.scrollWidth + iconWidth;
        if (needed > 0) {
          minRatio = Math.min(minRatio, availableInner / needed);
        }
      });

      if (!Number.isFinite(minRatio)) return;
      const nextFontPx = Math.min(
        baseFontPx,
        Math.max(10, Math.floor(currentPx * minRatio * 10) / 10)
      );

      setResponsiveFontPx((prev) =>
        Math.abs(prev - nextFontPx) < 0.25 ? prev : nextFontPx
      );
    };

    recalc();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(recalc);
      ro.observe(trackEl);
    }
    window.addEventListener('orientationchange', recalc);
    window.addEventListener('resize', recalc);
    document.fonts?.ready?.then(recalc).catch(() => {});

    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('orientationchange', recalc);
      window.removeEventListener('resize', recalc);
    };
  }, [fullWidth, baseFontPx, slotCount, gapPx, compact, optionsSignature]);

  const computeTrackMetrics = (clientX: number) => {
    const trackEl = trackRef.current ?? rootRef.current;
    if (!trackEl || options.length === 0) {
      return { pct: 50, continuousIdx: activeIndex, snappedIdx: activeIndex };
    }
    const rect = trackEl.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const rel = Math.min(1, Math.max(0, (clientX - rect.left) / width));
    const rawIdx = ((clientX - rect.left) / width) * options.length - 0.5;
    // Soft rubber-band clamp past left/right edges
    const clampedIdx =
      rawIdx < 0
        ? Math.max(-0.16, rawIdx * 0.28)
        : rawIdx > options.length - 1
          ? Math.min(
              options.length - 1 + 0.16,
              options.length - 1 + (rawIdx - (options.length - 1)) * 0.28
            )
          : rawIdx;
    const snappedIdx = Math.min(
      options.length - 1,
      Math.max(0, Math.floor(rel * options.length))
    );
    return {
      pct: rel * 100,
      continuousIdx: clampedIdx,
      snappedIdx,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (options.length <= 1) return;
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
      latestSwipeIdx: null,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const metrics = computeTrackMetrics(e.clientX);
    const state = dragRef.current;

    if (state && state.pointerId === e.pointerId) {
      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;

      if (!state.swiped && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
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
        const velocity = Math.abs(e.clientX - state.lastX) / dt;
        state.lastX = e.clientX;
        state.lastTime = now;

        state.latestSwipeIdx = metrics.continuousIdx;
        setPointerPct(metrics.pct);
        setSwipeIndex(metrics.continuousIdx);
        setLiquidIntensity(Math.min(1, 0.58 + velocity * 0.42));
        return;
      }
    }

    // Hover feedback for mouse / trackpad / stylus across desktop & tablet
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

  const finishPointer = (
    e: React.PointerEvent<HTMLDivElement>,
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
        options.length - 1,
        Math.max(0, Math.round(latestSwipeIdx ?? swipeIndex ?? activeIndex))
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

      if (!cancelled && options[targetIdx] && targetIdx !== activeIndex) {
        onChange(options[targetIdx].value);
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

  const handleSegmentClick = (idx: number, optionValue: T) => {
    if (suppressClickRef.current) return;
    triggerBounce();
    if (idx !== activeIndex) {
      onChange(optionValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (options.length <= 1) return;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (activeIndex + 1) % options.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (activeIndex - 1 + options.length) % options.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = options.length - 1;
    }
    if (nextIdx !== null && options[nextIdx]) {
      e.preventDefault();
      triggerBounce();
      onChange(options[nextIdx].value);
    }
  };

  const visualIndex = swipeIndex !== null ? swipeIndex : activeIndex;
  const focusedPreviewIndex =
    swipeIndex !== null
      ? Math.min(options.length - 1, Math.max(0, Math.round(swipeIndex)))
      : activeIndex;
  const isInteracting = isSwiping || hoverIndex !== null || liquidIntensity > 0.05;

  const pillWidthExpr = `calc((100% - ${(slotCount - 1) * gapPx}px) / ${slotCount})`;
  const pillLeftExpr = `calc(${visualIndex} * ((100% + ${gapPx}px) / ${slotCount}))`;
  const hoverLeftExpr =
    hoverIndex !== null
      ? `calc(${hoverIndex} * ((100% + ${gapPx}px) / ${slotCount}))`
      : '0px';

  // Progressive liquid blur on container backdrop (rest inherits tripmate-theme --blur)
  const dynamicBlurPx = (36 + liquidIntensity * 14).toFixed(1);
  const dynamicSaturatePct = Math.round(180 + liquidIntensity * 45);
  const dynamicBackdrop =
    liquidIntensity > 0.02
      ? `blur(${dynamicBlurPx}px) saturate(${dynamicSaturatePct}%)`
      : undefined;

  return (
    <div
      ref={rootRef}
      role="tablist"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onLostPointerCapture={(e) => finishPointer(e, false)}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      style={{
        position: 'relative',
        display: fullWidth ? 'flex' : 'inline-flex',
        padding: compact ? '3px' : '5px',
        overflow: 'hidden',
        touchAction: 'pan-y',
        ...(dynamicBackdrop
          ? {
              backdropFilter: dynamicBackdrop,
              WebkitBackdropFilter: dynamicBackdrop,
            }
          : {}),
        boxShadow: isSwiping
          ? 'var(--shadow), 0 4px 16px color-mix(in srgb, var(--a) 14%, transparent)'
          : undefined,
        transition: 'backdrop-filter 200ms ease-out, box-shadow 220ms ease-out',
      }}
      className={[
        'seg select-none',
        fullWidth ? 'w-full' : '',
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
          padding: 0,
          borderRadius: 'inherit',
          pointerEvents: 'none',
          background: `radial-gradient(116px 56px at ${pointerPct}% 50%, color-mix(in srgb, var(--a) ${Math.round(
            16 + liquidIntensity * 18
          )}%, var(--glass-b)) 0%, var(--tint) 42%, transparent 78%)`,
          filter: `blur(${Math.round(10 + liquidIntensity * 10)}px)`,
          opacity: isInteracting ? 0.55 + liquidIntensity * 0.45 : 0,
          transition: isSwiping
            ? 'opacity 120ms ease-out'
            : 'opacity 260ms ease-out, filter 220ms ease-out',
        }}
      />

      {/* Inner equal-width segment track */}
      <div
        ref={trackRef}
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'stretch',
          justifyContent: 'stretch',
          flex: fullWidth ? 1 : '0 1 auto',
          minWidth: fullWidth ? 0 : 'auto',
          gap: `${gapPx}px`,
          padding: 0,
          borderRadius: 'var(--r-pill)',
          background: 'transparent',
        }}
      >
        {/* Soft hover liquid droplet when hovering an inactive segment */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: hoverLeftExpr,
            width: pillWidthExpr,
            borderRadius: 'var(--r-pill)',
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
              'left 280ms cubic-bezier(0.34, 1.4, 0.64, 1), opacity 180ms ease, transform 240ms cubic-bezier(0.34, 1.4, 0.64, 1)',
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
            borderRadius: 'var(--r-pill)',
            pointerEvents: 'none',
            transition: isSwiping
              ? 'none'
              : 'left 420ms cubic-bezier(0.34, 1.42, 0.64, 1)',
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
                ? `scale(${(1.035 + liquidIntensity * 0.045).toFixed(3)}, ${(
                    1.045 +
                    liquidIntensity * 0.035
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

        {options.map((option, idx) => {
          const isActive = idx === activeIndex;
          const isHighlighted = idx === focusedPreviewIndex;
          const isHovered = !isSwiping && hoverIndex === idx;

          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={option.ariaLabel}
              onClick={() => handleSegmentClick(idx, option.value)}
              style={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                minWidth: fullWidth ? 0 : 'max-content',
                textAlign: 'center',
                padding: compact
                  ? tightPadding
                    ? '6px 5px'
                    : '6px 10px'
                  : tightPadding
                    ? '10px 5px'
                    : '10px 12px',
                borderRadius: 'var(--r-pill)',
                background: 'transparent',
                boxShadow: 'none',
                border: 'none',
                color: isHighlighted || isHovered ? 'var(--a)' : 'var(--t2)',
                fontFamily: 'var(--font)',
                fontWeight: 700,
                fontSize: `${fullWidth ? responsiveFontPx : baseFontPx}px`,
                lineHeight: 1.2,
                transition: 'color 180ms ease',
              }}
              className={[
                'inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap',
                compact ? 'min-h-[36px]' : 'min-h-[44px]',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {option.icon && (
                <span
                  data-seg-icon
                  className={[
                    'inline-flex items-center shrink-0',
                    isActive && isBouncing ? 'tm-tabbar-icon-bounce' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{
                    transform:
                      isSwiping && isHighlighted
                        ? 'translateY(-1px) scale(1.1)'
                        : isHovered && !isActive
                          ? 'translateY(-1px) scale(1.06)'
                          : 'scale(1)',
                    transition: 'transform 260ms cubic-bezier(0.34, 1.48, 0.64, 1)',
                  }}
                >
                  {option.icon}
                </span>
              )}
              <span
                data-seg-label
                className="whitespace-nowrap"
                style={{
                  transform:
                    isSwiping && isHighlighted ? 'scale(1.02)' : 'scale(1)',
                  transition: 'transform 220ms cubic-bezier(0.34, 1.4, 0.64, 1)',
                }}
              >
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const EL04Segmented = GlassSegmentedControl;
