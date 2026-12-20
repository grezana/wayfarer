import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { GlassIconButton } from './GlassIconButton';
import { openOverlay } from '../../native/native';

/**
 * EL-15 GlassDialog
 * Uses tripmate-iris-theme.css `.scrim`, `.bottom-sheet`, `.dialog`, `.glass`, `.g-sheet`, `.g-dialog`, `.soft-shadow`.
 * Phone (<700px) uses bottom-sheet (`.bottom-sheet.glass.g-sheet`), tablet/desktop uses centered `.dialog.glass.g-dialog`.
 */
export interface GlassDialogProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number;
  phoneCentered?: boolean;
  alwaysSheet?: boolean;
  compact?: boolean;
  headerIcon?: React.ReactNode;
  showCloseButton?: boolean;
  closeOnScrimClick?: boolean;
  triggerOrigin?: { x: number; y: number } | null;
  ariaLabel?: string;
}

let activeBodyScrollLockCount = 0;
let savedBodyOverflow: string | null = null;

function acquireDialogOverlayLock(): () => void {
  if (typeof document === 'undefined') return () => {};

  if (activeBodyScrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeBodyScrollLockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;

    activeBodyScrollLockCount = Math.max(0, activeBodyScrollLockCount - 1);
    if (activeBodyScrollLockCount === 0) {
      document.body.style.overflow = savedBodyOverflow ?? '';
      savedBodyOverflow = null;
    }
  };
}

export const GlassDialog: React.FC<GlassDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth,
  phoneCentered = false,
  alwaysSheet = false,
  compact = false,
  headerIcon,
  showCloseButton = true,
  closeOnScrimClick = true,
  ariaLabel,
}) => {
  const titleId = useId();
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isWideViewport, setIsWideViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 700px)').matches : false
  );
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    startTime: number;
    captured: boolean;
  } | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 700px)');
    const sync = () => setIsWideViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    window.addEventListener('orientationchange', sync);
    window.addEventListener('resize', sync);
    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('orientationchange', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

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
      }, 200);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const releaseOverlayLock = acquireDialogOverlayLock();
    const releaseHistoryOverlay = openOverlay(`dialog-${titleId}`, () => {
      onCloseRef.current();
    });
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      releaseHistoryOverlay();
      releaseOverlayLock();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, titleId]);

  if (!rendered || typeof document === 'undefined') {
    return null;
  }

  const useSheetLayout = alwaysSheet || (!isWideViewport && !phoneCentered);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!useSheetLayout) return;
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

  const centeredMaxWidthStyle = !useSheetLayout
    ? isWideViewport
      ? {
          width: '100%',
          maxWidth: `min(${maxWidth ?? 480}px, calc(100vw - max(32px, env(safe-area-inset-left) + env(safe-area-inset-right) + 16px)))`,
        }
      : {
          width: '100%',
          maxWidth: `min(${Math.min(maxWidth ?? 420, 420)}px, calc(100vw - max(32px, env(safe-area-inset-left) + env(safe-area-inset-right) + 16px)))`,
        }
    : isWideViewport
      ? {
          maxWidth: `min(${maxWidth ?? 520}px, calc(100vw - max(32px, env(safe-area-inset-left) + env(safe-area-inset-right) + 16px)))`,
          marginLeft: 'auto',
          marginRight: 'auto',
        }
      : undefined;

  const maxHeightValue = useSheetLayout
    ? 'calc(100dvh - var(--sat, 0px) - var(--sab, 0px) - var(--kb, 0px) - 24px)'
    : 'calc(100dvh - var(--sat, 0px) - var(--sab, 0px) - var(--kb, 0px) - 32px)';

  const transformStyle = useSheetLayout
    ? dragY > 0
      ? `translate3d(0, ${dragY}px, 0)`
      : visible
        ? 'translate3d(0, 0, 0)'
        : 'translate3d(0, 32px, 0)'
    : visible
      ? 'scale(1)'
      : 'scale(0.94)';

  const dialogCard = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel : undefined}
      style={{
        ...(useSheetLayout
          ? {
              zIndex: 1301,
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 'var(--kb, 0px)',
              paddingBottom: 'calc(22px + max(0px, var(--sab, 0px) - var(--kb, 0px)))',
              paddingLeft: 'max(22px, calc(14px + var(--sal, 0px)))',
              paddingRight: 'max(22px, calc(14px + var(--sar, 0px)))',
            }
          : {
              position: 'relative',
              pointerEvents: 'auto',
            }),
        maxHeight: maxHeightValue,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transform: transformStyle,
        ...centeredMaxWidthStyle,
        opacity: visible ? Math.max(0.25, 1 - dragY / 260) : 0,
        transition: isDragging
          ? 'none'
          : 'opacity var(--t-fade) ease-out, transform var(--t-page) var(--spring-press)',
      }}
      className={[
        useSheetLayout ? 'bottom-sheet glass g-sheet soft-shadow' : 'dialog glass g-dialog soft-shadow',
        compact && useSheetLayout ? '!pt-3' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
        {/* Header / Phone swipe-down handle (::before pill provided by .bottom-sheet) */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="flex flex-col shrink-0 touch-none"
        >
          {(title || showCloseButton) && (
            <div
              className={[
                'flex items-start justify-between gap-3',
                compact ? 'pb-2.5' : 'pb-3.5',
              ].join(' ')}
            >
              <div
                className={[
                  'flex gap-3 min-w-0 flex-1 min-h-[40px]',
                  subtitle ? 'items-start' : 'items-center',
                ].join(' ')}
              >
                {headerIcon && (
                  <div className={subtitle ? 'shrink-0 mt-0.5' : 'shrink-0'}>
                    {headerIcon}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  {title && (
                    <h2
                      id={titleId}
                      className="label text-[var(--ct)] leading-tight break-words"
                    >
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="mt-1 caption leading-snug break-words">
                      {subtitle}
                    </p>
                  )}
                </div>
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
                  className="relative z-10"
                >
                  <X size={17} strokeWidth={2} />
                </GlassIconButton>
              )}
            </div>
          )}
        </div>

        {/* Scrollable body bounded to viewport */}
        <div
          className={[
            'flex-1 min-h-0 overflow-y-auto text-[var(--ct)]',
            compact ? 'py-0.5' : 'py-1',
          ].join(' ')}
        >
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div
            className={[
              'flex flex-wrap items-center justify-end gap-2.5 shrink-0',
              compact ? 'pt-3' : 'pt-4',
            ].join(' ')}
          >
            {footer}
          </div>
        )}
      </div>
  );

  return createPortal(
    <>
      {/* Iris Scrim Backdrop (.scrim + 14px blur) */}
      <div
        aria-hidden="true"
        onClick={() => {
          if (closeOnScrimClick) onClose();
        }}
        style={{
          zIndex: 1300,
          opacity: visible ? 1 : 0,
          backdropFilter: visible ? 'blur(14px)' : 'blur(0px)',
          WebkitBackdropFilter: visible ? 'blur(14px)' : 'blur(0px)',
          transition:
            'opacity var(--t-fade) ease-out, backdrop-filter var(--t-fade) ease-out, -webkit-backdrop-filter var(--t-fade) ease-out',
        }}
        className="scrim"
      />

      {useSheetLayout ? (
        dialogCard
      ) : (
        <div
          className="fixed inset-0 flex items-center justify-center pointer-events-none"
          style={{
            zIndex: 1301,
            paddingTop: 'max(16px, var(--sat, 0px))',
            paddingBottom: 'calc(max(16px, var(--sab, 0px)) + var(--kb, 0px))',
            paddingLeft: 'max(16px, var(--sal, 0px))',
            paddingRight: 'max(16px, var(--sar, 0px))',
          }}
        >
          {dialogCard}
        </div>
      )}
    </>,
    document.body
  );
};

export const EL15GlassDialog = GlassDialog;
