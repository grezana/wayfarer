import React from 'react';

export type GlassProgressTone = 'accent' | 'success' | 'warning' | 'danger';

export interface GlassProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  valueText?: string;
  tone?: GlassProgressTone;
  height?: 'sm' | 'md';
  className?: string;
}

const FILL_COLORS: Record<GlassProgressTone, string> = {
  accent: 'var(--tm-accent)',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export const GlassProgressBar: React.FC<GlassProgressBarProps> = ({
  value,
  max = 100,
  label,
  valueText,
  tone = 'accent',
  height = 'md',
  className = '',
}) => {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, (value / safeMax) * 100));

  return (
    <div className={['flex flex-col gap-1.5 w-full', className].filter(Boolean).join(' ')}>
      {(label || valueText) && (
        <div className="flex items-center justify-between gap-2">
          {label && <span className="tm-label text-[var(--tm-text-secondary)]">{label}</span>}
          {valueText && (
            <span className="tm-numeral text-[13px] text-[var(--tm-text)]">{valueText}</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={Math.round(safeMax)}
        aria-label={label}
        style={{
          background: 'var(--tm-glass-fill)',
          border: '1px solid var(--tm-glass-border)',
          boxShadow: 'inset 0 1px 2px rgba(10, 15, 30, 0.08)',
        }}
        className={[
          'w-full overflow-hidden rounded-full',
          height === 'sm' ? 'h-2' : 'h-3',
        ].join(' ')}
      >
        <div
          className="h-full rounded-full transition-[width] duration-300 ease-out"
          style={{
            width: `${pct}%`,
            backgroundColor: FILL_COLORS[tone],
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.35)',
          }}
        />
      </div>
    </div>
  );
};
