import React from 'react';
import { MessageSquare } from 'lucide-react';

export interface CommentTriggerButtonProps {
  count: number;
  hasUnread: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  ariaLabel?: string;
  compact?: boolean;
  className?: string;
}

export const CommentTriggerButton: React.FC<CommentTriggerButtonProps> = ({
  count,
  hasUnread,
  onClick,
  ariaLabel = 'Open comments',
  compact = false,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      aria-label={
        hasUnread
          ? `${ariaLabel} (${count} comments, unread)`
          : `${ariaLabel} (${count} comments)`
      }
      title={count > 0 ? `${count} ${count === 1 ? 'comment' : 'comments'}` : 'Add comment'}
      className={[
        'touch-target-44 relative inline-flex items-center justify-center gap-1 rounded-[var(--r-pill)] transition-colors cursor-pointer shrink-0',
        compact ? 'min-h-[30px] min-w-[30px] px-2 text-[11px]' : 'min-h-[32px] min-w-[32px] px-2.5 text-[11.5px]',
        hasUnread
          ? 'bg-[var(--surface)] text-[var(--accent)] font-bold'
          : count > 0
            ? 'glass g-sec text-[var(--ct)] font-semibold hover:bg-[var(--surface)]'
            : 'text-[var(--ct2)] hover:text-[var(--ct)] hover:bg-[var(--surface)] font-semibold',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <MessageSquare size={compact ? 13 : 14} strokeWidth={2} />
      {count > 0 && <span className="tabular-nums">{count}</span>}
      {hasUnread && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full ring-2 ring-[var(--elevated)]"
          style={{ backgroundColor: 'var(--accent)' }}
        />
      )}
    </button>
  );
};
