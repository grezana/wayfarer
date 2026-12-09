import React from 'react';

/**
 * EL-13 ListRow
 * Uses tripmate-theme.css `.row`.
 */
export interface GlassListRowProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const GlassListRow: React.FC<GlassListRowProps> = ({
  children,
  className = '',
  ...rest
}) => (
  <div className={['row', className].filter(Boolean).join(' ')} {...rest}>
    {children}
  </div>
);

export const EL13ListRow = GlassListRow;
