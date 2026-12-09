import React from 'react';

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
  className?: string;
  onClick?: () => void;
}

function getResponsiveNumberFontSize(
  value: React.ReactNode,
  prefix?: React.ReactNode,
  unit?: React.ReactNode
): string {
  const valueStr =
    typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  const prefixStr =
    typeof prefix === 'string' || typeof prefix === 'number' ? String(prefix) : '';
  const unitStr =
    typeof unit === 'string' || typeof unit === 'number' ? String(unit) : '';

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
  className = '',
  onClick,
}) => {
  const Component = onClick ? 'button' : 'div';
  const responsiveValueFontSize = getResponsiveNumberFontSize(value, prefix, unit);
  const hasPrefix = prefix !== undefined && prefix !== null && prefix !== '';
  const hasUnit = unit !== undefined && unit !== null && unit !== '';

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
