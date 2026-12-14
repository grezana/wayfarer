import React from 'react';

/**
 * EL-13 ListRow
 * Uses tripmate-iris-theme.css `.list` and `.list-item`.
 */
export interface GlassListProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const GlassList: React.FC<GlassListProps> = ({
  children,
  className = '',
  ...rest
}) => (
  <div className={['list soft-shadow', className].filter(Boolean).join(' ')} {...rest}>
    {children}
  </div>
);

export interface GlassListRowProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const GlassListRow: React.FC<GlassListRowProps> = ({
  children,
  className = '',
  ...rest
}) => (
  <div className={['list-item', className].filter(Boolean).join(' ')} {...rest}>
    {children}
  </div>
);

export const EL13List = GlassList;
export const EL13ListRow = GlassListRow;
