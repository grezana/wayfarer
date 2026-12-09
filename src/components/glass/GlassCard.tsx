import React from 'react';

/**
 * EL-05 Card
 * Uses tripmate-theme.css `.card` and `.card--theme` (with `--theme`).
 */
export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  themeColor?: string;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      padding = 'md',
      interactive = false,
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
      ...style,
    };

    return (
      <div
        ref={ref}
        style={mergedStyle}
        className={[
          'card',
          themeColor ? 'card--theme' : '',
          interactive ? 'cursor-pointer transition-transform duration-150 active:scale-[0.985]' : '',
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
