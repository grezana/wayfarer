import React from 'react';

/**
 * EL-02 Chip
 * Uses tripmate-theme.css `.chip`, `.chip--status`, `.chip--price`, `.chip--on`.
 */
export type GlassChipTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface GlassChipProps {
  label: React.ReactNode;
  icon?: React.ReactNode;
  tone?: GlassChipTone;
  selected?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  size?: 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
}

function getToneClassesAndStyle(
  tone: GlassChipTone,
  selected: boolean
): { toneClass: string; style?: React.CSSProperties } {
  if (selected) {
    return { toneClass: 'chip--on' };
  }
  switch (tone) {
    case 'accent':
      return { toneClass: 'chip--price' };
    case 'success':
      return {
        toneClass: 'chip--status',
        style: { background: 'var(--cat-transit)' },
      };
    case 'warning':
      return {
        toneClass: 'chip--status',
        style: { background: 'var(--warn)' },
      };
    case 'danger':
      return {
        toneClass: 'chip--status',
        style: { background: 'var(--danger)' },
      };
    default:
      return { toneClass: '' };
  }
}

export const GlassChip: React.FC<GlassChipProps> = ({
  label,
  icon,
  tone = 'neutral',
  selected = false,
  onClick,
  className = '',
  ariaLabel,
}) => {
  const { toneClass, style } = getToneClassesAndStyle(tone, selected);

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        aria-label={ariaLabel}
        style={style}
        className={[
          'chip whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]',
          toneClass,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {icon && <span className="inline-flex items-center shrink-0">{icon}</span>}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <span
      aria-label={ariaLabel}
      style={style}
      className={['chip whitespace-nowrap shrink-0', toneClass, className]
        .filter(Boolean)
        .join(' ')}
    >
      {icon && <span className="inline-flex items-center shrink-0">{icon}</span>}
      <span>{label}</span>
    </span>
  );
};

export const EL02Chip = GlassChip;
