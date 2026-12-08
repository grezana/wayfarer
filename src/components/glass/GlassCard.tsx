import React from 'react';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-7',
};

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ padding = 'md', interactive = false, className = '', style, children, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        style={style}
        className={[
          'tm-glass-surface rounded-[32px]',
          PADDING_CLASSES[padding],
          interactive
            ? 'cursor-pointer transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.985]'
            : '',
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

GlassCard.displayName = 'GlassCard';
