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
      ? 'top-[calc(16px+env(safe-area-inset-top))] min-[700px]:top-7 left-1/2 -translate-x-1/2 min-[700px]:left-auto min-[700px]:right-7 min-[700px]:translate-x-0'
      : 'bottom-[calc(88px+env(safe-area-inset-bottom))] min-[700px]:bottom-7 left-1/2 -translate-x-1/2 min-[700px]:left-auto min-[700px]:right-7 min-[700px]:translate-x-0';

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      style={{ zIndex: 1400 }}
      className={`fixed ${posClass} w-[min(340px,calc(100vw-32px))]`}
    >
      <div className="glass g-popup soft-shadow rounded-[var(--r-pill)] px-4 py-2.5 flex items-center justify-between gap-3 w-full">
        {icon && <span className="shrink-0 text-[var(--accent)]">{icon}</span>}
        <span className="min-w-0 flex-1 text-[14px] font-medium text-[var(--ct)]">{message}</span>
        {action && <span className="shrink-0">{action}</span>}
        {!action && (
          <GlassIconButton
            variant="ghost"
            aria-label="Dismiss notification"
            onClick={onClose}
            className="-mr-1.5"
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
