import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { GlassIconButton } from './GlassIconButton';

/**
 * EL-15 GlassDialog
 * Uses tripmate-theme.css `.backdrop`, `.behind`, and `.dialog`.
 * Never exceeds viewport height/width; blurs shell behind `.backdrop`.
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
  compact?: boolean;
  headerIcon?: React.ReactNode;
  showCloseButton?: boolean;
  closeOnScrimClick?: boolean;
  triggerOrigin?: { x: number; y: number } | null;
  ariaLabel?: string;
}

let activeBackdropBlurCount = 0;
let activeBodyScrollLockCount = 0;
let savedBodyOverflow: string | null = null;

function acquireDialogOverlayLock(): () => void {
  if (typeof document === 'undefined') return () => {};

  const shell = document.getElementById('tripmate-shell');
  activeBackdropBlurCount += 1;
  shell?.classList.add('behind');

  if (activeBodyScrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeBodyScrollLockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;

    activeBackdropBlurCount = Math.max(0, activeBackdropBlurCount - 1);
    if (activeBackdropBlurCount === 0) {
      document.getElementById('tripmate-shell')?.classList.remove('behind');
    }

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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      releaseOverlayLock();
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

  const isPhoneCentered = !isWideViewport && phoneCentered;

  const desktopWidthStyle =
    maxWidth && isWideViewport
      ? { width: `min(${Math.min(520, maxWidth)}px, calc(100vw - 28px))` }
      : undefined;

  const positioningStyle: React.CSSProperties = isPhoneCentered
    ? {
        top: '50%',
        bottom: 'auto',
        transform:
          dragY > 0
            ? `translate3d(0, calc(-50% + ${dragY}px), 0)`
            : 'translate3d(0, -50%, 0)',
      }
    : dragY > 0
      ? { transform: `translate3d(0, ${dragY}px, 0)` }
      : {};

  const maxHeightValue =
    isWideViewport || phoneCentered
      ? 'calc(100dvh - 28px - env(safe-area-inset-bottom))'
      : 'calc(100dvh - 42px - env(safe-area-inset-bottom))';

  return createPortal(
    <>
      {/* Scrim Backdrop (.backdrop from tripmate-theme.css) */}
      <div
        aria-hidden="true"
        onClick={() => {
          if (closeOnScrimClick) onClose();
        }}
        style={{
          zIndex: 1300,
          opacity: visible ? 1 : 0,
          transition: 'opacity 180ms ease-out',
        }}
        className="backdrop"
      />

      {/* Dialog Surface (.dialog from tripmate-theme.css) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? ariaLabel : undefined}
        style={{
          zIndex: 1301,
          maxHeight: maxHeightValue,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          ...positioningStyle,
          ...desktopWidthStyle,
          opacity: visible ? Math.max(0.25, 1 - dragY / 260) : 0,
          transition: isDragging ? 'none' : 'opacity 180ms ease-out',
        }}
        className={[
          'dialog',
          compact ? 'max-[699px]:!px-[18px] max-[699px]:!pt-3.5 max-[699px]:!pb-[18px]' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {/* Header / Phone swipe-down handle */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="flex flex-col shrink-0 touch-none"
        >
          {!phoneCentered && (
            <div
              aria-hidden="true"
              className={[
                'mx-auto h-1 w-10 rounded-full bg-[var(--t2)]/40 min-[700px]:hidden',
                compact ? 'mb-2' : 'mb-3',
              ].join(' ')}
            />
          )}

          {(title || showCloseButton) && (
            <div
              className={[
                'flex items-start justify-between gap-3',
                compact ? 'pb-2' : 'pb-3',
              ].join(' ')}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pt-0.5">
                {headerIcon && <div className="shrink-0">{headerIcon}</div>}
                <div className="min-w-0 flex-1">
                  {title && (
                    <h2
                      id={titleId}
                      className={[
                        'section text-[var(--t)] leading-snug truncate',
                        compact ? 'max-[699px]:!text-[18px]' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="mt-0.5 text-[12.5px] text-[var(--t2)] leading-snug truncate">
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
                  className={[
                    '-mr-1 relative z-10',
                    compact ? 'max-[699px]:!w-9 max-[699px]:!h-9' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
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
            'flex-1 min-h-0 overflow-y-auto text-[var(--t)]',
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
    </>,
    document.body
  );
};

export const EL15GlassDialog = GlassDialog;
