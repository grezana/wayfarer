import React from 'react';

/**
 * EL-07 ProgressBar
 * Uses tripmate-iris-theme.css `.progress`, `.progress--warn`, `.progress--over`.
 */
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

export const GlassProgressBar: React.FC<GlassProgressBarProps> = ({
  value,
  max = 100,
  label,
  valueText,
  tone = 'accent',
  className = '',
}) => {
  const safeMax = max > 0 ? max : 100;
  const rawPct = (value / safeMax) * 100;
  const pct = Math.max(0, Math.min(100, rawPct));

  const stateClass =
    tone === 'danger' || rawPct > 100
      ? 'progress--over'
      : tone === 'warning' || rawPct >= 80
        ? 'progress--warn'
        : '';

  return (
    <div className={['flex flex-col gap-1.5 w-full', className].filter(Boolean).join(' ')}>
      {(label || valueText) && (
        <div className="flex items-center justify-between gap-2">
          {label && <span className="caption font-bold">{label}</span>}
          {valueText && (
            <span className="tabular-nums text-[13px] font-bold text-[var(--ct)]">
              {valueText}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={Math.round(safeMax)}
        aria-label={label}
        className={['progress w-full overflow-hidden', stateClass].filter(Boolean).join(' ')}
      >
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export const EL07ProgressBar = GlassProgressBar;
