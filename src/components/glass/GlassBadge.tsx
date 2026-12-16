import React from 'react';

/**
 * Badge & Dot (Part 1 Iris shared component)
 * Uses tripmate-iris-theme.css `.badge` (--badge 16px, --danger) and `.red-dot` (--dot 8px).
 */
export type GlassBadgeTone = 'danger' | 'accent' | 'presence';

export interface GlassBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  count?: number;
  max?: number;
  label?: React.ReactNode;
  tone?: GlassBadgeTone;
  showZero?: boolean;
}

export interface GlassDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: GlassBadgeTone;
}

function resolveToneColors(tone: GlassBadgeTone): React.CSSProperties {
  if (tone === 'accent') {
    return {
      background: 'var(--accent)',
      color: 'var(--on-accent)',
    };
  }
  if (tone === 'presence') {
    return {
      background: '#3DDC84',
      color: '#000000',
    };
  }
  return {};
}

export const GlassRedDot: React.FC<GlassDotProps> = ({
  tone = 'danger',
  className = '',
  style,
  ...rest
}) => (
  <span
    aria-hidden="true"
    style={{ ...resolveToneColors(tone), ...style }}
    className={['red-dot inline-block shrink-0', className].filter(Boolean).join(' ')}
    {...rest}
  />
);

export const GlassBadge: React.FC<GlassBadgeProps> = ({
  count,
  max = 99,
  label,
  tone = 'danger',
  showZero = false,
  className = '',
  style,
  ...rest
}) => {
  if (label === undefined) {
    if (count === undefined || (!showZero && count <= 0)) {
      return null;
    }
  }

  const display =
    label !== undefined
      ? label
      : count !== undefined && count > max
        ? `${max}+`
        : count;

  return (
    <span
      style={{ ...resolveToneColors(tone), ...style }}
      className={['badge inline-flex items-center justify-center px-1 tabular-nums shrink-0', className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {display}
    </span>
  );
};

export const EL17Badge = GlassBadge;
