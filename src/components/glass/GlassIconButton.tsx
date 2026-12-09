import React from 'react';

/**
 * EL-08 IconButton
 * Uses tripmate-theme.css `.icon-btn` and `.glass`.
 */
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
    const extraStyle: React.CSSProperties | undefined =
      variant === 'accent'
        ? {
            background: 'var(--a)',
            color: 'var(--on-a)',
            borderColor: 'transparent',
          }
        : variant === 'tinted'
          ? {
              background: 'var(--tint)',
              color: 'var(--a)',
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
        style={{ ...extraStyle, ...style }}
        className={[
          'icon-btn glass relative inline-flex items-center justify-center shrink-0 cursor-pointer text-[var(--t)]',
          'transition-transform duration-150 active:scale-[0.95] disabled:opacity-50 disabled:pointer-events-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {children}
        {badge && (
          <span
            aria-hidden="true"
            className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[var(--a)]"
          />
        )}
      </button>
    );
  }
);

GlassIconButton.displayName = 'EL08IconButton';
export const EL08IconButton = GlassIconButton;
