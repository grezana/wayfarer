import React from 'react';

/**
 * EL-14 IconTile
 * Uses tripmate-iris-theme.css `.icon-tile` (`--tile`, `--r-small`, `--accent`, `--on-accent`).
 */
export interface GlassIconTileProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  bgColor?: string;
  fgColor?: string;
}

export const GlassIconTile: React.FC<GlassIconTileProps> = ({
  children,
  bgColor,
  fgColor,
  className = '',
  style,
  ...rest
}) => (
  <span
    style={{
      ...(bgColor ? { background: bgColor } : {}),
      ...(fgColor ? { color: fgColor } : {}),
      ...style,
    }}
    className={['icon-tile shrink-0', className].filter(Boolean).join(' ')}
    {...rest}
  >
    {children}
  </span>
);

export const EL14IconTile = GlassIconTile;
