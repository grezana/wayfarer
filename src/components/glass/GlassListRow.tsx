import React from 'react';
import { ChevronRight } from 'lucide-react';

/**
 * EL-13 ListRow / GroupedList
 * Uses tripmate-iris-theme.css `.list`, `.list-item`, `.section-header`, `.soft-shadow`.
 */
export interface GlassListProps extends React.HTMLAttributes<HTMLDivElement> {
  header?: React.ReactNode;
  children: React.ReactNode;
}

export const GlassList: React.FC<GlassListProps> = ({
  header,
  children,
  className = '',
  ...rest
}) => {
  if (header !== undefined && header !== null && header !== '') {
    return (
      <div className="flex flex-col min-w-0">
        <div className="section-header uppercase tracking-wide">{header}</div>
        <div className={['list soft-shadow', className].filter(Boolean).join(' ')} {...rest}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className={['list soft-shadow', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </div>
  );
};

export interface GlassListRowProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  children?: React.ReactNode;
  leading?: React.ReactNode;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
  danger?: boolean;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}

export const GlassListRow: React.FC<GlassListRowProps> = ({
  children,
  leading,
  title,
  subtitle,
  trailing,
  chevron,
  danger = false,
  disabled = false,
  onClick,
  className = '',
  ...rest
}) => {
  const showChevron = chevron ?? Boolean(onClick);
  const content =
    children !== undefined ? (
      children
    ) : (
      <>
        {leading && <span className="inline-flex items-center shrink-0">{leading}</span>}
        <span className="min-w-0 flex-1 py-2.5 text-left">
          {title !== undefined && (
            <span
              className="block text-[15px] font-bold leading-snug truncate"
              style={{ color: danger ? 'var(--danger)' : 'var(--ct)' }}
            >
              {title}
            </span>
          )}
          {subtitle !== undefined && (
            <span className="block caption leading-snug truncate mt-0.5">{subtitle}</span>
          )}
        </span>
        {trailing && <span className="inline-flex items-center shrink-0">{trailing}</span>}
        {showChevron && (
          <ChevronRight
            size={18}
            strokeWidth={2}
            className="text-[var(--ct3)] shrink-0 -mr-1"
            aria-hidden="true"
          />
        )}
      </>
    );

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={[
          'list-item pressable w-full bg-transparent border-0 text-left cursor-pointer transition-colors hover:bg-[var(--surface)] active:bg-[var(--press)] disabled:opacity-40 disabled:pointer-events-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={['list-item', className].filter(Boolean).join(' ')}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    >
      {content}
    </div>
  );
};

export const EL13List = GlassList;
export const EL13ListRow = GlassListRow;
export const GroupedList = GlassList;
export const GroupedListRow = GlassListRow;
