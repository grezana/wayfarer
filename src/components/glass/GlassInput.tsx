import React, { useId } from 'react';

/**
 * EL-03 Input
 * Uses tripmate-theme.css `.input` and `.label`.
 */
export interface GlassInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  leadingIcon?: React.ReactNode;
  trailingElement?: React.ReactNode;
  helperText?: string;
  error?: boolean;
  compact?: boolean;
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
      compact = false,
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
          <label htmlFor={inputId} className="label px-1">
            {label}
          </label>
        )}
        <div
          style={error ? { outline: '2px solid var(--danger)' } : undefined}
          className={[
            'input flex items-center gap-2 w-full focus-within:outline-2 focus-within:outline-[var(--a)]',
            compact ? '!h-[46px] !px-3.5 text-[14px]' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {leadingIcon && (
            <span className="inline-flex items-center text-[var(--t2)] shrink-0">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={[
              'w-full min-w-0 bg-transparent text-[var(--t)] placeholder:text-[var(--t2)]',
              'focus:outline-none disabled:opacity-60',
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
            className="px-1 text-[12px]"
            style={{ color: error ? 'var(--danger)' : 'var(--t2)' }}
          >
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

GlassInput.displayName = 'EL03Input';
export const EL03Input = GlassInput;
