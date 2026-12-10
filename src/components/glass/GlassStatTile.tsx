import React, { useLayoutEffect, useRef, useState } from 'react';

/**
 * EL-06 StatTile
 * Uses tripmate-theme.css `.glass`, `.tile`, `.tile b`, and `.label` (or `.num-xl`).
 * Uses container-query sizing so numbers always fit inside mobile, tablet, and desktop tiles
 * while keeping prefix currency codes (e.g. SGD) and trailing units (e.g. stops) smaller.
 */
export interface GlassStatTileProps {
  label: string;
  value: React.ReactNode;
  prefix?: React.ReactNode;
  unit?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  size?: 'default' | 'hero';
  fitToWidth?: boolean;
  className?: string;
  onClick?: () => void;
}

function getResponsiveNumberFontSize(
  value: React.ReactNode,
  prefix?: React.ReactNode,
  unit?: React.ReactNode,
  fitToWidth?: boolean
): string {
  const valueStr =
    typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  const prefixStr =
    typeof prefix === 'string' || typeof prefix === 'number' ? String(prefix) : '';
  const unitStr =
    typeof unit === 'string' || typeof unit === 'number' ? String(unit) : '';

  if (fitToWidth) {
    const emEstimate = Math.max(
      2.6,
      valueStr.length * 0.56 + (prefixStr.length + unitStr.length) * 0.34 + 0.35
    );
    const cqi = Math.min(24, Math.max(10, 94 / emEstimate)).toFixed(2);
    return `clamp(13px, ${cqi}cqi, 32px)`;
  }

  if (!valueStr) {
    return 'clamp(15px, 12cqi, 24px)';
  }

  const effectiveUnits =
    valueStr.length + (prefixStr.length + unitStr.length) * 0.55;

  if (effectiveUnits <= 5) return 'clamp(19px, 16cqi, 24px)';
  if (effectiveUnits <= 8) return 'clamp(15.5px, 13cqi, 24px)';
  if (effectiveUnits <= 10.5) return 'clamp(13.5px, 10.6cqi, 22px)';
  if (effectiveUnits <= 13) return 'clamp(12px, 9.4cqi, 20px)';
  return 'clamp(11px, 8.2cqi, 18px)';
}

export const GlassStatTile: React.FC<GlassStatTileProps> = ({
  label,
  value,
  prefix,
  unit,
  subtitle,
  icon,
  size = 'default',
  fitToWidth = false,
  className = '',
  onClick,
}) => {
  const Component = onClick ? 'button' : 'div';
  const responsiveValueFontSize = getResponsiveNumberFontSize(
    value,
    prefix,
    unit,
    fitToWidth
  );
  const hasPrefix = prefix !== undefined && prefix !== null && prefix !== '';
  const hasUnit = unit !== undefined && unit !== null && unit !== '';

  const fitWrapRef = useRef<HTMLElement | null>(null);
  const fitContentRef = useRef<HTMLSpanElement | null>(null);
  const [fittedPx, setFittedPx] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!fitToWidth || size === 'hero') {
      setFittedPx(null);
      return;
    }

    const wrapEl = fitWrapRef.current;
    const contentEl = fitContentRef.current;
    if (!wrapEl || !contentEl) return;

    let cancelled = false;
    const recalc = () => {
      if (cancelled) return;
      const available = wrapEl.clientWidth;
      const contentW = contentEl.scrollWidth;
      if (available <= 0 || contentW <= 0) return;

      const currentPx = parseFloat(window.getComputedStyle(wrapEl).fontSize) || 20;
      const targetPx = Math.min(
        32,
        Math.max(12, Math.floor(currentPx * ((available - 3) / contentW) * 10) / 10)
      );

      setFittedPx((prev) => {
        if (prev !== null && Math.abs(prev - targetPx) < 0.35) {
          return prev;
        }
        return targetPx;
      });
    };

    recalc();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(recalc);
      ro.observe(wrapEl);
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
  }, [fitToWidth, size, value, prefix, unit]);

  useLayoutEffect(() => {
    if (!fitToWidth || size === 'hero' || fittedPx === null || fittedPx <= 12) return;
    const wrapEl = fitWrapRef.current;
    const contentEl = fitContentRef.current;
    if (!wrapEl || !contentEl) return;
    const available = wrapEl.clientWidth;
    const contentW = contentEl.scrollWidth;
    if (available > 0 && contentW > available) {
      const corrected = Math.max(
        12,
        Math.floor(fittedPx * ((available - 2) / contentW) * 10) / 10
      );
      if (corrected < fittedPx - 0.1) {
        setFittedPx(corrected);
      }
    }
  }, [fitToWidth, size, fittedPx]);

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      style={{ containerType: 'inline-size' }}
      className={[
        'glass tile max-[1100px]:!px-3.5 max-[1100px]:!py-3.5 text-left flex flex-col justify-between gap-2 min-w-0',
        onClick ? 'cursor-pointer transition-transform duration-150 active:scale-[0.98]' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="label truncate">{label}</span>
        {icon && (
          <span className="inline-flex items-center text-[var(--a)] shrink-0">
            {icon}
          </span>
        )}
      </div>

      {size === 'hero' ? (
        <div
          style={{ fontSize: 'clamp(28px, 14cqi, 44px)' }}
          className="num-xl flex items-baseline gap-1.5 min-w-0 max-w-full whitespace-nowrap leading-none text-[var(--t)]"
        >
          {hasPrefix && (
            <span
              style={{ fontSize: 'clamp(12px, 6.2cqi, 16px)' }}
              className="font-bold text-[var(--t2)] shrink-0 tracking-[0.02em]"
            >
              {prefix}
            </span>
          )}
          <span className="tabular-nums truncate min-w-0">{value}</span>
          {hasUnit && (
            <span
              style={{ fontSize: 'clamp(12px, 6.2cqi, 16px)' }}
              className="font-semibold text-[var(--t2)] shrink-0"
            >
              {unit}
            </span>
          )}
        </div>
      ) : fitToWidth ? (
        <b
          ref={fitWrapRef}
          style={{
            fontSize: fittedPx !== null ? `${fittedPx}px` : responsiveValueFontSize,
          }}
          className="block w-full min-w-0 max-w-full overflow-hidden whitespace-nowrap leading-tight text-[var(--t)]"
        >
          <span
            ref={fitContentRef}
            className="inline-flex items-baseline gap-1.5 whitespace-nowrap"
          >
            {hasPrefix && (
              <span className="text-[0.58em] font-bold text-[var(--t2)] shrink-0 tracking-[0.02em]">
                {prefix}
              </span>
            )}
            <span className="tabular-nums">{value}</span>
            {hasUnit && (
              <span className="text-[0.58em] font-semibold text-[var(--t2)] shrink-0">
                {unit}
              </span>
            )}
          </span>
        </b>
      ) : (
        <b
          style={{ fontSize: responsiveValueFontSize }}
          className="flex items-baseline gap-1 min-w-0 max-w-full whitespace-nowrap leading-tight text-[var(--t)]"
        >
          {hasPrefix && (
            <span
              style={{ fontSize: 'clamp(10px, 7cqi, 12.5px)' }}
              className="font-bold text-[var(--t2)] shrink-0 tracking-[0.02em]"
            >
              {prefix}
            </span>
          )}
          <span className="tabular-nums truncate min-w-0">{value}</span>
          {hasUnit && (
            <span
              style={{ fontSize: 'clamp(10.5px, 7.4cqi, 12.5px)' }}
              className="font-semibold text-[var(--t2)] shrink-0"
            >
              {unit}
            </span>
          )}
        </b>
      )}

      {subtitle && (
        <div className="text-[12px] text-[var(--t2)] truncate">{subtitle}</div>
      )}
    </Component>
  );
};

export const EL06StatTile = GlassStatTile;
