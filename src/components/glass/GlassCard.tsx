import React from 'react';

/**
 * EL-05 Card
 * Uses tripmate-iris-theme.css `.card`, `.soft-shadow`, `.glass`, `.g-sec`.
 */
export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  variant?: 'elevated' | 'glass';
  themeColor?: string;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      padding = 'md',
      interactive = false,
      variant = 'elevated',
      themeColor,
      className = '',
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const mergedStyle: React.CSSProperties = {
      ...(themeColor ? ({ '--theme': themeColor } as React.CSSProperties) : {}),
      ...(padding === 'none' ? { padding: 0 } : {}),
      ...(interactive
        ? { transition: 'transform .2s var(--spring-press)' }
        : {}),
      ...style,
    };

    return (
      <div
        ref={ref}
        style={mergedStyle}
        className={[
          variant === 'glass'
            ? 'glass g-sec rounded-[var(--r-card)] p-4'
            : 'card soft-shadow',
          interactive ? 'cursor-pointer active:scale-[0.985]' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = 'EL05Card';
export const EL05Card = GlassCard;
