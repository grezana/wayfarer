import React from 'react';
import { haptic } from '../../native/native';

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
  (
    { icon, label, variant = 'accent', className = '', style, type = 'button', onClick, ...rest },
    ref
  ) => {
    const extraStyle: React.CSSProperties | undefined =
      variant === 'glass'
        ? {
            background: 'var(--g-sec)',
            color: 'var(--ct)',
          }
        : undefined;

    return (
      <button
        ref={ref}
        type={type}
        onClick={(e) => {
          haptic(10);
          onClick?.(e);
        }}
        style={{ ...extraStyle, ...style }}
        className={[
          'fab pressable inline-flex items-center justify-center border-0 cursor-pointer select-none',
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
