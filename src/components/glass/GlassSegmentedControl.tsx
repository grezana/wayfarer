import React from 'react';

/**
 * EL-04 Segmented
 * Uses tripmate-theme.css `.seg` and `.seg > .on`.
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

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = true,
  compact = false,
  className = '',
}: GlassSegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'seg select-none',
        fullWidth ? 'w-full' : 'inline-flex',
        compact ? '!p-[3px]' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={option.ariaLabel}
            onClick={() => onChange(option.value)}
            className={[
              'inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap',
              compact ? 'min-h-[36px] !py-1.5 !text-[13px]' : 'min-h-[44px]',
              isActive ? 'on' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {option.icon && <span className="inline-flex items-center shrink-0">{option.icon}</span>}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export const EL04Segmented = GlassSegmentedControl;
