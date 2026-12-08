import React from 'react';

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

const TONE_CLASSES: Record<GlassChipTone, string> = {
  neutral:
    'bg-[var(--tm-glass-fill)] text-[var(--tm-text)] border-[var(--tm-glass-border)]',
  accent:
    'bg-[var(--tm-accent-tint)] text-[var(--tm-accent)] border-[var(--tm-accent-tint-border)]',
  success:
    'bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 border-emerald-500/25',
  warning:
    'bg-amber-500/14 text-amber-900 dark:text-amber-300 border-amber-500/28',
  danger:
    'bg-rose-500/14 text-rose-800 dark:text-rose-300 border-rose-500/28',
};

export const GlassChip: React.FC<GlassChipProps> = ({
  label,
  icon,
  tone = 'neutral',
  selected = false,
  onClick,
  size = 'sm',
  className = '',
  ariaLabel,
}) => {
  const effectiveTone = selected ? 'accent' : tone;
  const baseStyle: React.CSSProperties = {
    backdropFilter: 'blur(24px) saturate(180%)',
    WebkitBackdropFilter: 'blur(24px) saturate(180%)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
  };

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        aria-label={ariaLabel}
        style={baseStyle}
        className={[
          'inline-flex items-center justify-center gap-1.5 rounded-full border font-bold whitespace-nowrap shrink-0 cursor-pointer',
          'min-h-[44px] px-4 text-[13px]',
          'transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.97]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]',
          TONE_CLASSES[effectiveTone],
          className,
        ].join(' ')}
      >
        {icon && <span className="inline-flex items-center shrink-0">{icon}</span>}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <span
      aria-label={ariaLabel}
      style={baseStyle}
      className={[
        'inline-flex items-center gap-1.5 rounded-full border font-bold whitespace-nowrap shrink-0',
        size === 'md' ? 'min-h-[34px] px-3.5 text-[12px]' : 'min-h-[28px] px-3 text-[11px]',
        TONE_CLASSES[effectiveTone],
        className,
      ].join(' ')}
    >
      {icon && <span className="inline-flex items-center shrink-0">{icon}</span>}
      <span>{label}</span>
    </span>
  );
};
