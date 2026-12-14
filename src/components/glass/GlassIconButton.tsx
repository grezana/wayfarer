import React from 'react';

/**
 * EL-08 IconButton
 * Uses tripmate-iris-theme.css `.icon-btn`, `.glass`, `.g-sec`, and `.red-dot`.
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
    const variantClass = variant === 'glass' ? 'glass g-sec' : '';

    const extraStyle: React.CSSProperties | undefined =
      variant === 'accent'
        ? {
            background: 'var(--accent)',
            color: 'var(--on-accent)',
          }
        : variant === 'tinted'
          ? {
              background: 'var(--surface)',
              color: 'var(--accent)',
            }
          : variant === 'ghost'
            ? {
                background: 'transparent',
                color: 'var(--ct)',
              }
            : {
                color: 'var(--ct)',
              };

    return (
      <button
        ref={ref}
        type={type}
        style={{
          transition: 'transform .2s var(--spring-press)',
          ...extraStyle,
          ...style,
        }}
        className={[
          'icon-btn relative shrink-0 border-0 cursor-pointer',
          variantClass,
          'active:scale-[0.95] disabled:opacity-40 disabled:pointer-events-none',
          variant === 'ghost' ? 'hover:bg-[var(--surface)]' : '',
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
            className="red-dot absolute top-1.5 right-1.5 pointer-events-none"
          />
        )}
      </button>
    );
  }
);

GlassIconButton.displayName = 'EL08IconButton';
export const EL08IconButton = GlassIconButton;
