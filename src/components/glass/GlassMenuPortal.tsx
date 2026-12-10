import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface GlassMenuPortalProps {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  children: React.ReactNode;
  align?: 'left' | 'right' | 'stretch';
  width?: number;
  maxWidth?: number;
  maxHeight?: number;
  offsetY?: number;
  role?: 'menu' | 'listbox';
  ariaLabel?: string;
  zIndex?: number;
  className?: string;
}

export const GlassMenuPortal: React.FC<GlassMenuPortalProps> = ({
  open,
  anchorRef,
  onClose,
  children,
  align = 'right',
  width,
  maxWidth,
  maxHeight = 260,
  offsetY = 6,
  role = 'menu',
  ariaLabel,
  zIndex = 1450,
  className = '',
}) => {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    resolvedWidth?: number;
    originY: 'top' | 'bottom';
  } | null>(null);
  const [visible, setVisible] = useState(false);

  const updatePosition = () => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;

    const resolvedWidth =
      align === 'stretch'
        ? maxWidth
          ? Math.min(Math.max(rect.width, 160), maxWidth)
          : rect.width
        : maxWidth && width
          ? Math.min(width, maxWidth)
          : width;
    const targetWidth = resolvedWidth ?? Math.max(150, rect.width);
    const menuHeight = menuRef.current?.offsetHeight ?? Math.min(maxHeight, 220);

    const spaceBelow = vh - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUpward = spaceBelow < Math.min(menuHeight, maxHeight) && spaceAbove > spaceBelow;

    const top = openUpward
      ? Math.max(margin, rect.top - offsetY - menuHeight)
      : Math.min(vh - margin - Math.min(menuHeight, 120), rect.bottom + offsetY);

    let left =
      align === 'left' || align === 'stretch'
        ? rect.left
        : rect.right - targetWidth;
    left = Math.max(margin, Math.min(vw - targetWidth - margin, left));

    setCoords({
      top,
      left,
      resolvedWidth,
      originY: openUpward ? 'bottom' : 'top',
    });
  };

  useLayoutEffect(() => {
    if (!open) {
      setVisible(false);
      setCoords(null);
      return;
    }
    updatePosition();
    const raf = requestAnimationFrame(() => {
      updatePosition();
      setVisible(true);
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, align, width, maxWidth, maxHeight, offsetY]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent | MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (anchorRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      onCloseRef.current();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('orientationchange', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('orientationchange', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      ref={menuRef}
      role={role}
      aria-label={ariaLabel}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        position: 'fixed',
        top: coords ? `${coords.top}px` : '-9999px',
        left: coords ? `${coords.left}px` : '-9999px',
        width: coords?.resolvedWidth ? `${coords.resolvedWidth}px` : width ? `${width}px` : undefined,
        maxHeight: `${maxHeight}px`,
        zIndex,
        background: 'var(--dlg)',
        border: '1px solid var(--dlg-b)',
        WebkitBackdropFilter: 'var(--blur-dlg)',
        backdropFilter: 'var(--blur-dlg)',
        boxShadow: 'var(--hi-dlg), var(--shadow-dlg)',
        transformOrigin: `${align === 'right' ? '100%' : '0%'} ${coords?.originY === 'bottom' ? '100%' : '0%'}`,
        transform: visible ? 'scale(1)' : 'scale(0.95)',
        opacity: visible && coords ? 1 : 0,
        transition:
          'transform 180ms cubic-bezier(0.22, 1.18, 0.36, 1), opacity 140ms ease-out',
      }}
      className={[
        'overflow-y-auto rounded-[var(--r-input)] p-1 flex flex-col gap-0.5',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>,
    document.body
  );
};
