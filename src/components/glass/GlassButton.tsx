import React from 'react';
import { Loader2 } from 'lucide-react';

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

const SIZE_CLASSES: Record<GlassButtonSize, string> = {
  sm: 'min-h-[44px] px-4 py-2 text-[13px] gap-1.5',
  md: 'min-h-[44px] px-5 py-2.5 text-[14px] gap-2',
  lg: 'min-h-[50px] px-7 py-3 text-[15px] gap-2.5',
};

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

    const variantStyle: React.CSSProperties =
      variant === 'primary'
        ? {
            backgroundColor: 'var(--tm-accent)',
            color: 'var(--tm-on-accent)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 10px 26px rgba(10, 15, 30, 0.16)',
          }
        : variant === 'tinted'
          ? {
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
              border: '1px solid var(--tm-accent-tint-border)',
              backdropFilter: 'var(--tm-glass-blur)',
              WebkitBackdropFilter: 'var(--tm-glass-blur)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
            }
          : variant === 'glass'
            ? {
                background: 'var(--tm-glass-fill)',
                color: 'var(--tm-text)',
                border: '1px solid var(--tm-glass-border)',
                backdropFilter: 'var(--tm-glass-blur)',
                WebkitBackdropFilter: 'var(--tm-glass-blur)',
                boxShadow: 'var(--tm-glass-highlight), var(--tm-glass-shadow)',
              }
            : variant === 'danger'
              ? {
                  backgroundColor: 'rgba(220, 38, 38, 0.14)',
                  color: '#EF4444',
                  border: '1px solid rgba(239, 68, 68, 0.30)',
                  backdropFilter: 'var(--tm-glass-blur)',
                  WebkitBackdropFilter: 'var(--tm-glass-blur)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18)',
                }
              : {
                  backgroundColor: 'transparent',
                  color: 'var(--tm-text)',
                  border: '1px solid transparent',
                };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        style={{ ...variantStyle, ...style }}
        className={[
          'inline-flex items-center justify-center rounded-full font-bold whitespace-nowrap shrink-0 select-none',
          'transition-[transform,opacity,background-color,box-shadow] duration-150 ease-out',
          'active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]',
          variant === 'ghost' ? 'hover:bg-[var(--tm-glass-fill)]' : 'hover:brightness-[1.04]',
          SIZE_CLASSES[size],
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

GlassButton.displayName = 'GlassButton';
