import React from 'react';

/**
 * EL-07 ProgressBar
 * Uses tripmate-iris-theme.css `.progress`, `.progress--warn`, `.progress--over`.
 */
export type GlassProgressTone = 'accent' | 'success' | 'warning' | 'danger';

export interface GlassProgressBarProps {
  value: number;
  max?: number;
  warnAt?: number;
  label?: string;
  valueText?: string;
  tone?: GlassProgressTone;
  height?: 'sm' | 'md';
  className?: string;
}

export const GlassProgressBar: React.FC<GlassProgressBarProps> = ({
  value,
  max = 100,
  warnAt = 80,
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
      : tone === 'warning' || rawPct >= warnAt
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

export interface GlassProgressRingProps {
  value: number;
  max?: number;
  warnAt?: number;
  size?: number;
  strokeWidth?: number;
  tone?: GlassProgressTone;
  label?: string;
  children?: React.ReactNode;
  className?: string;
}

export const GlassProgressRing: React.FC<GlassProgressRingProps> = ({
  value,
  max = 100,
  warnAt = 80,
  size = 48,
  strokeWidth = 5,
  tone = 'accent',
  label,
  children,
  className = '',
}) => {
  const safeMax = max > 0 ? max : 100;
  const rawPct = (value / safeMax) * 100;
  const clamped = Math.max(0, Math.min(100, rawPct));
  const radius = Math.max(4, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    tone === 'danger' || rawPct > 100
      ? 'var(--danger)'
      : tone === 'warning' || rawPct >= warnAt
        ? '#F2A33A'
        : 'var(--accent)';

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
      aria-label={label}
      style={{ width: size, height: size }}
      className={['relative inline-flex items-center justify-center shrink-0', className]
        .filter(Boolean)
        .join(' ')}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--divider)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset var(--t-page) var(--ease-decel)' }}
        />
      </svg>
      {children !== undefined && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
};

export const EL07ProgressRing = GlassProgressRing;
