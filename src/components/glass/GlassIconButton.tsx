import React from 'react';

export type GlassIconButtonVariant = 'glass' | 'accent' | 'tinted' | 'ghost';

export interface GlassIconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  variant?: GlassIconButtonVariant;
  badge?: boolean;
}

export const GlassIconButton = React.forwardRef<HTMLButtonElement, GlassIconButtonProps>(
  (
    { variant = 'glass', badge = false, className = '', style, children, type = 'button', ...rest },
    ref
  ) => {
    const variantStyle: React.CSSProperties =
      variant === 'accent'
        ? {
            backgroundColor: 'var(--tm-accent)',
            color: 'var(--tm-on-accent)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 10px 24px rgba(10, 15, 30, 0.16)',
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
            : {
                backgroundColor: 'transparent',
                color: 'var(--tm-text)',
                border: '1px solid transparent',
              };

    return (
      <button
        ref={ref}
        type={type}
        style={{ ...variantStyle, ...style }}
        className={[
          'relative inline-flex items-center justify-center w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-full shrink-0 cursor-pointer',
          'transition-[transform,opacity,background-color] duration-150 ease-out active:scale-[0.94]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]',
          'disabled:opacity-50 disabled:pointer-events-none',
          variant === 'ghost' ? 'hover:bg-[var(--tm-glass-fill)]' : 'hover:brightness-[1.04]',
          className,
        ].join(' ')}
        {...rest}
      >
        {children}
        {badge && (
          <span
            aria-hidden="true"
            className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[var(--tm-accent)] ring-2 ring-[var(--tm-bg)]"
          />
        )}
      </button>
    );
  }
);

GlassIconButton.displayName = 'GlassIconButton';
