import React from 'react';

export interface GlassFabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  icon: React.ReactNode;
  label?: string;
  variant?: 'accent' | 'glass';
}

export const GlassFab = React.forwardRef<HTMLButtonElement, GlassFabProps>(
  ({ icon, label, variant = 'accent', className = '', style, type = 'button', ...rest }, ref) => {
    const variantStyle: React.CSSProperties =
      variant === 'accent'
        ? {
            backgroundColor: 'var(--tm-accent)',
            color: 'var(--tm-on-accent)',
            border: '1px solid rgba(255, 255, 255, 0.28)',
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.30), 0 14px 36px rgba(10, 15, 30, 0.22)',
          }
        : {
            background: 'var(--tm-glass-fill)',
            color: 'var(--tm-accent)',
            border: '1px solid var(--tm-glass-border)',
            backdropFilter: 'var(--tm-glass-blur)',
            WebkitBackdropFilter: 'var(--tm-glass-blur)',
            boxShadow: 'var(--tm-glass-highlight), var(--tm-glass-shadow)',
          };

    return (
      <button
        ref={ref}
        type={type}
        style={{ ...variantStyle, ...style }}
        className={[
          'inline-flex items-center justify-center rounded-full font-bold whitespace-nowrap shrink-0 cursor-pointer select-none',
          label ? 'min-h-[56px] px-6 gap-2.5 text-[14px]' : 'w-[56px] h-[56px] min-w-[56px] min-h-[56px]',
          'transition-[transform,box-shadow,filter] duration-150 ease-out hover:scale-[1.04] active:scale-[0.94]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]',
          'disabled:opacity-50 disabled:pointer-events-none',
          className,
        ].join(' ')}
        {...rest}
      >
        <span className="inline-flex items-center shrink-0">{icon}</span>
        {label && <span>{label}</span>}
      </button>
    );
  }
);

GlassFab.displayName = 'GlassFab';
