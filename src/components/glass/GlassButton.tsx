import React from 'react';
import { Loader2 } from 'lucide-react';
import { haptic } from '../../native/native';

/**
 * EL-01 Button
 * Uses tripmate-iris-theme.css `.btn`, `.btn--primary`, `.btn--danger`, `.glass`, `.g-sec`.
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
      onClick,
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const variantClass =
      variant === 'primary'
        ? 'btn--primary'
        : variant === 'danger'
          ? 'btn--danger'
          : variant === 'glass'
            ? 'glass g-sec'
            : '';

    const sizeClass =
      size === 'sm' ? '!h-[var(--h-chip)] !px-4 !text-[13px]' : '';

    const extraStyle: React.CSSProperties | undefined =
      variant === 'tinted'
        ? {
            background: 'var(--surface)',
            color: 'var(--accent)',
          }
        : variant === 'ghost'
          ? {
              background: 'transparent',
              color: 'var(--ct)',
            }
          : undefined;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        onClick={(e) => {
          if (variant === 'primary' || variant === 'danger') {
            haptic(8);
          }
          onClick?.(e);
        }}
        style={{ ...extraStyle, ...style }}
        className={[
          'btn pressable whitespace-nowrap shrink-0 select-none',
          variantClass,
          sizeClass,
          fullWidth ? 'w-full' : '',
          variant === 'ghost' ? 'hover:bg-[var(--surface)] active:bg-[var(--press)]' : '',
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
