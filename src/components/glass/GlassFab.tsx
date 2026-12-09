import React from 'react';

/**
 * EL-08 FAB
 * Uses tripmate-theme.css `.fab` and `.glass`.
 */
export interface GlassFabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  icon: React.ReactNode;
  label?: string;
  variant?: 'glass' | 'accent';
}

export const GlassFab = React.forwardRef<HTMLButtonElement, GlassFabProps>(
  ({ icon, label, variant = 'glass', className = '', style, type = 'button', ...rest }, ref) => {
    const extraStyle: React.CSSProperties | undefined =
      variant === 'accent'
        ? {
            background: 'var(--a)',
            color: 'var(--on-a)',
            borderColor: 'transparent',
          }
        : undefined;

    return (
      <button
        ref={ref}
        type={type}
        style={{ ...extraStyle, ...style }}
        className={[
          'fab glass inline-flex items-center justify-center cursor-pointer select-none',
          label ? 'w-auto px-5 gap-2 font-bold text-[14px]' : '',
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
