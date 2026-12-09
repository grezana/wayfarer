import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * EL-01 Button
 * Uses tripmate-theme.css `.btn`, `.btn--primary`, `.btn--sm`.
 */
export type GlassButtonVariant = 'primary' | 'glass' | 'tinted' | 'ghost' | 'danger';
export type GlassButtonSize = 'sm' | 'md' | 'lg';

export interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      startIcon,
      endIcon,
      loading = false,
      fullWidth = false,
      disabled,
      className = '',
      children,
      type = 'button',
      style,
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const variantClass = variant === 'primary' ? 'btn--primary' : '';
    const sizeClass = size === 'sm' ? 'btn--sm' : '';

    const extraStyle: React.CSSProperties | undefined =
      variant === 'tinted'
        ? {
            background: 'var(--tint)',
            color: 'var(--a)',
            borderColor: 'transparent',
            boxShadow: 'var(--hi)',
          }
        : variant === 'danger'
          ? {
              background: 'var(--danger)',
              color: '#FFFFFF',
              borderColor: 'transparent',
            }
          : variant === 'ghost'
            ? {
                background: 'transparent',
                borderColor: 'transparent',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
                boxShadow: 'none',
              }
            : undefined;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        style={{ ...extraStyle, ...style }}
        className={[
          'btn whitespace-nowrap shrink-0 select-none',
          variantClass,
          sizeClass,
          fullWidth ? 'w-full' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" strokeWidth={2} aria-hidden="true" />
        ) : startIcon ? (
          <span className="inline-flex items-center shrink-0">{startIcon}</span>
        ) : null}
        <span>{children}</span>
        {!loading && endIcon ? (
          <span className="inline-flex items-center shrink-0">{endIcon}</span>
        ) : null}
      </button>
    );
  }
);

GlassButton.displayName = 'EL01Button';
export const EL01Button = GlassButton;
