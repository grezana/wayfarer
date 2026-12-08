import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { GlassIconButton } from './GlassIconButton';

export interface GlassDialogProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number;
  phoneCentered?: boolean;
  showCloseButton?: boolean;
  closeOnScrimClick?: boolean;
  triggerOrigin?: { x: number; y: number } | null;
  ariaLabel?: string;
}

export const GlassDialog: React.FC<GlassDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 480,
  phoneCentered = false,
  showCloseButton = true,
  closeOnScrimClick = true,
  triggerOrigin = null,
  ariaLabel,
}) => {
  const titleId = useId();
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ pointerId: number; startY: number; startTime: number; captured: boolean } | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const clampedWidth = Math.max(440, Math.min(520, maxWidth));

  useEffect(() => {
    if (open) {
      setRendered(true);
      setDragY(0);
      setIsDragging(false);
      dragRef.current = null;
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      setIsDragging(false);
      dragRef.current = null;
      const timer = window.setTimeout(() => {
        setRendered(false);
        setDragY(0);
      }, 240);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!rendered || typeof document === 'undefined') {
    return null;
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 700) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea, [role="button"]')) {
      return;
    }
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startTime: Date.now(),
      captured: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    const delta = Math.max(0, e.clientY - state.startY);
    if (!state.captured && delta > 6) {
      state.captured = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    if (state.captured) {
      setDragY(delta);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    const delta = Math.max(0, e.clientY - state.startY);
    const elapsed = Math.max(1, Date.now() - state.startTime);
    const velocity = delta / elapsed;
    const wasCaptured = state.captured;

    dragRef.current = null;
    setIsDragging(false);

    if (wasCaptured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (delta > 84 || velocity > 0.55) {
        onCloseRef.current();
      } else {
        setDragY(0);
      }
    }
  };

  const transformOrigin = triggerOrigin
    ? `${triggerOrigin.x}px ${triggerOrigin.y}px`
    : '50% 65%';

  return createPortal(
    <div
      className={[
        'fixed inset-0 z-[1300] flex justify-center',
        phoneCentered ? 'items-center' : 'items-end min-[700px]:items-center',
      ].join(' ')}
      role="presentation"
    >
      {/* Blurred Scrim */}
      <div
        aria-hidden="true"
        onClick={() => {
          if (closeOnScrimClick) onClose();
        }}
        style={{
          backgroundColor: 'var(--tm-dialog-scrim)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          opacity: visible ? 1 : 0,
          transition: 'opacity 220ms ease-out',
        }}
        className="fixed inset-0"
      />

      {/* Contained Floating Glass Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? ariaLabel : undefined}
        style={
          {
            '--tm-dialog-w': `${clampedWidth}px`,
            transformOrigin,
            transform: visible
              ? `translate3d(0, ${dragY}px, 0) scale(1)`
              : 'translate3d(0, 22px, 0) scale(0.92)',
            opacity: visible ? Math.max(0.2, 1 - dragY / 260) : 0,
            transition: isDragging
              ? 'none'
              : 'transform 300ms cubic-bezier(0.22, 1.18, 0.36, 1), opacity 200ms ease-out',
          } as React.CSSProperties
        }
        className={[
          'tm-glass-dialog relative z-10 flex flex-col overflow-hidden rounded-[44px]',
          // Phone (< 700px): inset 14px from sides; 28px from bottom unless phoneCentered
          phoneCentered
            ? 'w-[calc(100vw-28px)] mx-[14px] my-4 max-h-[calc(100dvh-48px)]'
            : 'w-[calc(100vw-28px)] mx-[14px] mb-[calc(28px+env(safe-area-inset-bottom))] max-h-[calc(100dvh-56px-env(safe-area-inset-bottom))]',
          // Tablet/Desktop (>= 700px): centered, 440-520px wide
          'min-[700px]:w-[min(var(--tm-dialog-w),calc(100vw-48px))] min-[700px]:mx-6 min-[700px]:my-0 min-[700px]:mb-0 min-[700px]:max-h-[calc(100dvh-48px)]',
        ].join(' ')}
      >
        {/* Phone swipe-down handle */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={[
            'flex flex-col px-6 shrink-0 touch-none min-[700px]:pt-6',
            phoneCentered ? 'pt-5' : 'pt-3',
          ].join(' ')}
        >
          {!phoneCentered && (
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-[var(--tm-text-secondary)]/35 min-[700px]:hidden"
            />
          )}

          {(title || showCloseButton) && (
            <div className="flex items-start justify-between gap-4 pb-3">
              <div className="min-w-0 flex-1 pt-1">
                {title && (
                  <h2
                    id={titleId}
                    className="text-[20px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)] leading-snug"
                    style={{ fontFamily: 'var(--tm-font-heading)' }}
                  >
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="mt-1 text-[13px] font-medium text-[var(--tm-text-secondary)] leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
              {showCloseButton && (
                <GlassIconButton
                  variant="glass"
                  aria-label="Close dialog"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  className="-mr-1 relative z-10"
                >
                  <X size={20} strokeWidth={2} />
                </GlassIconButton>
              )}
            </div>
          )}
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-2 text-[var(--tm-text)]">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-2.5 px-6 pt-3 pb-6 shrink-0">
            {footer}
          </div>
        )}
        {!footer && <div className="h-5 shrink-0" />}
      </div>
    </div>,
    document.body
  );
};
