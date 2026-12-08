import React from 'react';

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
  className?: string;
}

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = true,
  className = '',
}: GlassSegmentedControlProps<T>) {
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      style={{
        background: 'var(--tm-glass-fill)',
        border: '1px solid var(--tm-glass-border)',
        backdropFilter: 'var(--tm-glass-blur)',
        WebkitBackdropFilter: 'var(--tm-glass-blur)',
        boxShadow: 'var(--tm-glass-highlight), var(--tm-glass-shadow)',
      }}
      className={[
        'relative rounded-full p-1 select-none',
        fullWidth ? 'grid w-full' : 'inline-grid',
        className,
      ].join(' ')}
    >
      <div
        className="relative grid items-center"
        style={{
          gridTemplateColumns: `repeat(${Math.max(1, options.length)}, minmax(0, 1fr))`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 rounded-full transition-transform duration-300"
          style={{
            width: `${100 / Math.max(1, options.length)}%`,
            transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
            transitionTimingFunction: 'var(--tm-spring)',
            background: 'var(--tm-accent-tint)',
            border: '1px solid var(--tm-accent-tint-border)',
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 12px rgba(10, 15, 30, 0.08)',
          }}
        />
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
                'relative z-10 flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full',
                'text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150',
                'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--tm-accent)]',
                isActive
                  ? 'font-bold text-[var(--tm-accent)]'
                  : 'font-semibold text-[var(--tm-text-secondary)] hover:text-[var(--tm-text)]',
              ].join(' ')}
            >
              {option.icon && <span className="inline-flex items-center shrink-0">{option.icon}</span>}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
