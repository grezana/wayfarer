import React, { useLayoutEffect, useRef, useState } from 'react';
import { haptic } from '../../native/native';

/**
 * EL-04 Segmented
 * Uses tripmate-iris-theme.css `.segmented`, `.glass`, `.g-seg`, `--accent`, `--on-accent`.
 * Supports horizontal swipe scrubbing and keyboard navigation.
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

interface TabMetric {
  left: number;
  width: number;
}

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = true,
  className = '',
}: GlassSegmentedControlProps<T>) {
  const currentIdx = options.findIndex((opt) => opt.value === value);
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;
  const slotCount = Math.max(1, options.length);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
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
  const [tabMetrics, setTabMetrics] = useState<TabMetric[]>([]);

  const optionsKey = options.map((opt) => opt.value).join('\u0000');

  useLayoutEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const measure = () => {
      if (trackEl.offsetWidth === 0) return;
      const next = options.map((_, idx) => {
        const btn = buttonRefs.current[idx];
        return btn
          ? { left: btn.offsetLeft, width: btn.offsetWidth }
          : { left: 0, width: 0 };
      });
      setTabMetrics((prev) => {
        if (
          prev.length === next.length &&
          prev.every((m, i) => m.left === next[i].left && m.width === next[i].width)
        ) {
          return prev;
        }
        return next;
      });
    };

    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(trackEl);
      buttonRefs.current.slice(0, options.length).forEach((btn) => {
        if (btn) ro.observe(btn);
      });
      return () => ro.disconnect();
    }

    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [optionsKey, options.length]);

  const hasMeasured =
    tabMetrics.length === options.length &&
    tabMetrics.some((m) => m.width > 0);

  const computeTrackMetrics = (clientX: number) => {
    const trackEl = trackRef.current;
    if (!trackEl || options.length === 0) {
      return { continuousIdx: activeIndex, snappedIdx: activeIndex };
    }
    const rect = trackEl.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const x = clientX - rect.left;

    if (hasMeasured) {
      let snappedIdx = options.length - 1;
      for (let i = 0; i < tabMetrics.length; i += 1) {
        const m = tabMetrics[i];
        if (x < m.left + m.width) {
          snappedIdx = i;
          break;
        }
      }
      if (x < 0) snappedIdx = 0;

      const centers = tabMetrics.map((m) => m.left + m.width / 2);
      const last = centers.length - 1;
      let continuousIdx = activeIndex;

      if (last === 0) {
        continuousIdx = 0;
      } else if (x <= centers[0]) {
        continuousIdx = Math.max(
          -0.12,
          ((x - centers[0]) / Math.max(1, tabMetrics[0].width)) * 0.25
        );
      } else if (x >= centers[last]) {
        continuousIdx = Math.min(
          last + 0.12,
          last + ((x - centers[last]) / Math.max(1, tabMetrics[last].width)) * 0.25
        );
      } else {
        for (let i = 0; i < last; i += 1) {
          if (x >= centers[i] && x <= centers[i + 1]) {
            const span = Math.max(1, centers[i + 1] - centers[i]);
            continuousIdx = i + (x - centers[i]) / span;
            break;
          }
        }
      }

      return { continuousIdx, snappedIdx };
    }

    const rel = Math.min(1, Math.max(0, x / width));
    const rawIdx = (x / width) * options.length - 0.5;
    const clampedIdx =
      rawIdx < 0
        ? Math.max(-0.12, rawIdx * 0.25)
        : rawIdx > options.length - 1
          ? Math.min(
              options.length - 1 + 0.12,
              options.length - 1 + (rawIdx - (options.length - 1)) * 0.25
            )
          : rawIdx;
    const snappedIdx = Math.min(
      options.length - 1,
      Math.max(0, Math.floor(rel * options.length))
    );
    return { continuousIdx: clampedIdx, snappedIdx };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (options.length <= 1) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      swiped: false,
      latestSwipeIdx: null,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (!state.swiped && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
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

  const finishPointer = (
    e: React.PointerEvent<HTMLDivElement>,
    cancelled = false
  ) => {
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
        options.length - 1,
        Math.max(0, Math.round(latestSwipeIdx ?? swipeIndex ?? activeIndex))
      );

      suppressClickRef.current = true;
      window.requestAnimationFrame(() => {
        suppressClickRef.current = false;
      });

      setIsSwiping(false);
      setSwipeIndex(null);

      if (!cancelled && options[targetIdx] && targetIdx !== activeIndex) {
        haptic(6);
        onChange(options[targetIdx].value);
      }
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
      onChange(options[nextIdx].value);
    }
  };

  const visualIndex = swipeIndex !== null ? swipeIndex : activeIndex;
  const focusedPreviewIndex =
    swipeIndex !== null
      ? Math.min(options.length - 1, Math.max(0, Math.round(swipeIndex)))
      : activeIndex;

  let pillStyle: React.CSSProperties;
  if (hasMeasured) {
    const maxIdx = tabMetrics.length - 1;
    let leftPx = tabMetrics[0].left;
    let widthPx = tabMetrics[0].width;

    if (visualIndex <= 0) {
      leftPx = tabMetrics[0].left + visualIndex * tabMetrics[0].width * 0.5;
      widthPx = tabMetrics[0].width;
    } else if (visualIndex >= maxIdx) {
      leftPx =
        tabMetrics[maxIdx].left +
        (visualIndex - maxIdx) * tabMetrics[maxIdx].width * 0.5;
      widthPx = tabMetrics[maxIdx].width;
    } else {
      const lo = Math.floor(visualIndex);
      const hi = Math.ceil(visualIndex);
      const ratio = visualIndex - lo;
      leftPx =
        tabMetrics[lo].left + (tabMetrics[hi].left - tabMetrics[lo].left) * ratio;
      widthPx =
        tabMetrics[lo].width + (tabMetrics[hi].width - tabMetrics[lo].width) * ratio;
    }

    pillStyle = {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: `${leftPx}px`,
      width: `${widthPx}px`,
      background: 'var(--accent)',
      borderRadius: 'var(--r-pill)',
      pointerEvents: 'none',
      transition: isSwiping
        ? 'none'
        : 'left var(--t-page) var(--spring-press), width var(--t-page) var(--spring-press)',
    };
  } else {
    const pillWidthPct = 100 / slotCount;
    const pillLeftPct = visualIndex * pillWidthPct;
    pillStyle = {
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
    };
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onLostPointerCapture={(e) => finishPointer(e, false)}
      onKeyDown={handleKeyDown}
      style={{ touchAction: 'pan-y' }}
      className={[
        'segmented glass g-seg select-none relative overflow-hidden',
        fullWidth ? 'w-full' : 'inline-flex',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div ref={trackRef} className="relative flex flex-1 min-w-0 items-stretch">
        {/* Sliding active Iris accent pill (.segmented > .on semantics) */}
        <div aria-hidden="true" style={pillStyle} />

        {options.map((option, idx) => {
          const isActive = idx === activeIndex;
          const isHighlighted = idx === focusedPreviewIndex;
          return (
            <button
              key={option.value}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={option.ariaLabel}
              onClick={() => {
                if (suppressClickRef.current) return;
                if (idx !== activeIndex) {
                  haptic(6);
                  onChange(option.value);
                }
              }}
              style={{
                color: isHighlighted ? 'var(--on-accent)' : 'var(--ct2)',
                borderRadius: 'var(--r-pill)',
                transition: 'color var(--t-fade) ease',
              }}
              className="relative z-10 flex-auto min-w-0 inline-flex items-center justify-center gap-1 px-2 min-[400px]:px-3 text-[12px] min-[380px]:text-[13px] font-bold whitespace-nowrap bg-transparent border-0 cursor-pointer"
            >
              {option.icon && (
                <span className="inline-flex items-center shrink-0">{option.icon}</span>
              )}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const EL04Segmented = GlassSegmentedControl;
