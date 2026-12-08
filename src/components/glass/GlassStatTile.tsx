import React from 'react';

export interface GlassStatTileProps {
  label: string;
  value: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  size?: 'default' | 'hero';
  className?: string;
  onClick?: () => void;
}

export const GlassStatTile: React.FC<GlassStatTileProps> = ({
  label,
  value,
  subtitle,
  icon,
  size = 'default',
  className = '',
  onClick,
}) => {
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={[
        'tm-glass-surface rounded-[24px] p-5 text-left flex flex-col justify-between gap-2.5 min-w-0',
        onClick
          ? 'cursor-pointer transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="tm-label text-[var(--tm-text-secondary)] truncate">{label}</span>
        {icon && (
          <span className="inline-flex items-center text-[var(--tm-accent)] shrink-0">
            {icon}
          </span>
        )}
      </div>
      <div
        className={
          size === 'hero'
            ? 'tm-numeral-hero text-[var(--tm-text)] truncate'
            : 'tm-numeral text-[25px] leading-[1.1] text-[var(--tm-text)] truncate'
        }
      >
        {value}
      </div>
      {subtitle && (
        <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] truncate">
          {subtitle}
        </div>
      )}
    </Component>
  );
};
