import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { GlassIconButton } from './GlassIconButton';

/**
 * EL-16 Toast
 * Uses tripmate-iris-theme.css `.glass`, `.g-popup`, `.soft-shadow`, `--r-pill`.
 */
export interface GlassToastProps {
  open: boolean;
  onClose: () => void;
  message: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  autoHideDuration?: number;
  position?: 'bottom' | 'top-right';
}

export const GlassToast: React.FC<GlassToastProps> = ({
  open,
  onClose,
  message,
  icon,
  action,
  autoHideDuration = 4500,
  position = 'bottom',
}) => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open || !autoHideDuration) return;
    const timer = window.setTimeout(() => {
      onCloseRef.current();
    }, autoHideDuration);
    return () => window.clearTimeout(timer);
  }, [open, autoHideDuration]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

  const posClass =
    position === 'top-right'
      ? 'top-[calc(16px+env(safe-area-inset-top))] min-[700px]:top-[max(28px,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 min-[700px]:left-auto min-[700px]:right-[max(28px,env(safe-area-inset-right))] min-[700px]:translate-x-0'
      : 'bottom-[calc(88px+env(safe-area-inset-bottom))] min-[700px]:bottom-[max(28px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 min-[700px]:left-auto min-[700px]:right-[max(28px,env(safe-area-inset-right))] min-[700px]:translate-x-0';

  const hasAction = Boolean(action);

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      style={{ zIndex: 1400 }}
      className={`fixed ${posClass} ${
        hasAction
          ? 'w-[min(420px,calc(100vw-24px))]'
          : 'w-[min(360px,calc(100vw-24px))]'
      }`}
    >
      <div
        className={[
          'glass g-popup soft-shadow px-4 py-2.5 flex items-center justify-between gap-3 w-full',
          hasAction ? 'rounded-[24px]' : 'rounded-[var(--r-pill)]',
        ].join(' ')}
      >
        {icon && (
          <span className="shrink-0 inline-flex items-center justify-center text-[var(--accent)]">
            {icon}
          </span>
        )}
        <span className="min-w-0 flex-1 text-[14px] font-medium leading-snug text-[var(--ct)]">
          {message}
        </span>
        {action && <span className="shrink-0 inline-flex items-center">{action}</span>}
        {!action && (
          <GlassIconButton
            variant="ghost"
            aria-label="Dismiss notification"
            onClick={onClose}
            className="-mr-2 shrink-0"
          >
            <X size={16} strokeWidth={2} />
          </GlassIconButton>
        )}
      </div>
    </div>,
    document.body
  );
};

export const EL16Toast = GlassToast;
