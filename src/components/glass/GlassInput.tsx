import React, { useId } from 'react';

/**
 * EL-03 Input
 * Uses tripmate-iris-theme.css `.field`, `.search`, `.message-input`, and `.caption`.
 */
export interface GlassInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  leadingIcon?: React.ReactNode;
  trailingElement?: React.ReactNode;
  helperText?: string;
  error?: boolean;
  compact?: boolean;
  variant?: 'field' | 'search' | 'message';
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
      variant = 'field',
      containerClassName = '',
      className = '',
      id,
      ...rest
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const surfaceClass =
      variant === 'search'
        ? 'search glass g-bar flex items-center gap-2 w-full transition-shadow'
        : variant === 'message'
          ? 'message-input flex items-center gap-2 w-full px-4 transition-shadow'
          : [
              'field flex items-center gap-2 w-full transition-shadow',
              compact ? '!h-[var(--h-input)]' : '',
            ]
              .filter(Boolean)
              .join(' ');

    return (
      <div className={['flex flex-col gap-1.5', containerClassName].filter(Boolean).join(' ')}>
        {label && (
          <label htmlFor={inputId} className="caption font-bold px-1">
            {label}
          </label>
        )}
        <div
          style={
            error
              ? {
                  borderColor: 'var(--danger)',
                  boxShadow: 'inset 0 0 0 1px var(--danger)',
                }
              : undefined
          }
          className={[
            surfaceClass,
            'focus-within:shadow-[inset_0_0_0_1px_var(--accent)]',
          ].join(' ')}
        >
          {leadingIcon && (
            <span className="inline-flex items-center text-[var(--ct2)] shrink-0">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={[
              'w-full min-w-0 bg-transparent text-[var(--ct)] placeholder:text-[var(--ct2)] font-medium text-[16px]', // 16px prevents iOS focus zoom
              'outline-none focus:outline-none focus-visible:outline-none disabled:opacity-40',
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
            className="caption px-1"
            style={{ color: error ? 'var(--danger)' : 'var(--ct2)' }}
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
export const GlassField = GlassInput;
