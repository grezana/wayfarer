import React from 'react';

/**
 * EL-02 Chip
 * Uses tripmate-iris-theme.css `.chip` (`--h-chip`, `--r-pill`, `--surface`, `--accent`, `--danger`).
 */
export type GlassChipTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface GlassChipProps {
  label: React.ReactNode;
  icon?: React.ReactNode;
  tone?: GlassChipTone;
  selected?: boolean;
  glass?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  size?: 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
}

function getToneStyle(
  tone: GlassChipTone,
  selected: boolean
): React.CSSProperties {
  if (selected) {
    return {
      background: 'var(--accent)',
      color: 'var(--on-accent)',
    };
  }
  switch (tone) {
    case 'accent':
    case 'success':
      return {
        background: 'var(--surface)',
        color: 'var(--accent)',
        boxShadow: 'inset 0 0 0 1px var(--field-border)',
      };
    case 'warning':
      return {
        background: '#F2A33A',
        color: '#12151F',
      };
    case 'danger':
      return {
        background: 'var(--danger)',
        color: '#FFFFFF',
      };
    default:
      return {
        background: 'var(--surface)',
        color: 'var(--ct2)',
        boxShadow: 'inset 0 0 0 1px var(--field-border)',
      };
  }
}

export const GlassChip: React.FC<GlassChipProps> = ({
  label,
  icon,
  tone = 'neutral',
  selected = false,
  glass = false,
  onClick,
  className = '',
  ariaLabel,
}) => {
  const toneStyle = getToneStyle(tone, selected);
  const style =
    glass && !selected
      ? { color: toneStyle.color }
      : toneStyle;
  const glassClass = glass && !selected ? 'glass g-sec' : '';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        aria-label={ariaLabel}
        style={style}
        className={[
          'chip gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border-0 transition-transform duration-150 active:scale-[0.96]',
          glassClass,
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
      className={['chip gap-1.5 whitespace-nowrap shrink-0', glassClass, className]
        .filter(Boolean)
        .join(' ')}
    >
      {icon && <span className="inline-flex items-center shrink-0">{icon}</span>}
      <span>{label}</span>
    </span>
  );
};

export const EL02Chip = GlassChip;
