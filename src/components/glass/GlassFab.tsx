import React from 'react';

/**
 * EL-08 FAB
 * Uses tripmate-iris-theme.css `.fab`.
 */
export interface GlassFabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  icon: React.ReactNode;
  label?: string;
  variant?: 'glass' | 'accent';
}

export const GlassFab = React.forwardRef<HTMLButtonElement, GlassFabProps>(
  ({ icon, label, variant = 'accent', className = '', style, type = 'button', ...rest }, ref) => {
    const extraStyle: React.CSSProperties | undefined =
      variant === 'glass'
        ? {
            background: 'var(--g-sec)',
            color: 'var(--ct)',
            transition: 'transform .2s var(--spring-press)',
          }
        : {
            transition: 'transform .2s var(--spring-press)',
          };

    return (
      <button
        ref={ref}
        type={type}
        style={{ ...extraStyle, ...style }}
        className={[
          'fab inline-flex items-center justify-center border-0 cursor-pointer select-none active:scale-[0.96]',
          variant === 'glass' ? 'glass' : '',
          label ? '!w-auto !rounded-[var(--r-pill)] px-5 gap-2 font-bold text-[15px]' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        <span className="inline-flex items-center shrink-0">{icon}</span>
        {label && <span>{label}</span>}
      </button>
    );
  }
);

GlassFab.displayName = 'EL08Fab';
export const EL08Fab = GlassFab;
