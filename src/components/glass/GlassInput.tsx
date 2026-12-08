import React, { useId } from 'react';

export interface GlassInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  leadingIcon?: React.ReactNode;
  trailingElement?: React.ReactNode;
  helperText?: string;
  error?: boolean;
  containerClassName?: string;
}

export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  (
    {
      label,
      leadingIcon,
      trailingElement,
      helperText,
      error = false,
      containerClassName = '',
      className = '',
      id,
      ...rest
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className={['flex flex-col gap-1.5', containerClassName].filter(Boolean).join(' ')}>
        {label && (
          <label
            htmlFor={inputId}
            className="tm-label px-1 text-[var(--tm-text-secondary)]"
          >
            {label}
          </label>
        )}
        <div
          style={{
            background: 'var(--tm-glass-fill)',
            backdropFilter: 'var(--tm-glass-blur)',
            WebkitBackdropFilter: 'var(--tm-glass-blur)',
            boxShadow: 'var(--tm-glass-highlight), 0 8px 24px rgba(10, 15, 30, 0.08)',
          }}
          className={[
            'flex items-center gap-2.5 min-h-[44px] rounded-[18px] px-3.5 border transition-shadow duration-150',
            error
              ? 'border-rose-500/70 focus-within:ring-2 focus-within:ring-rose-500/30'
              : 'border-[var(--tm-glass-border)] focus-within:ring-2 focus-within:ring-[var(--tm-accent)]',
          ].join(' ')}
        >
          {leadingIcon && (
            <span className="inline-flex items-center text-[var(--tm-text-secondary)] shrink-0">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={[
              'w-full min-w-0 bg-transparent py-2.5 text-[14px] font-medium text-[var(--tm-text)]',
              'placeholder:text-[var(--tm-text-secondary)] placeholder:opacity-75',
              'focus:outline-none disabled:opacity-50',
              className,
            ].join(' ')}
            {...rest}
          />
          {trailingElement && (
            <span className="inline-flex items-center shrink-0">{trailingElement}</span>
          )}
        </div>
        {helperText && (
          <span
            className={[
              'px-1 text-[12px] font-medium',
              error ? 'text-rose-700 dark:text-rose-400' : 'text-[var(--tm-text-secondary)]',
            ].join(' ')}
          >
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

GlassInput.displayName = 'GlassInput';
