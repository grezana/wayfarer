import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { openOverlay } from '../../native/native';

/**
 * Floating popup menu anchored to trigger using Iris `.popup-menu`, `.glass`, `.g-popup`, `.soft-shadow`.
 */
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
  const menuId = useId();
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

    const maxViewportWidth = Math.max(160, vw - margin * 2);
    const resolvedWidth =
      align === 'stretch'
        ? maxWidth
          ? Math.min(Math.max(rect.width, 160), maxWidth, maxViewportWidth)
          : Math.min(rect.width, maxViewportWidth)
        : maxWidth && width
          ? Math.min(width, maxWidth, maxViewportWidth)
          : width
            ? Math.min(width, maxViewportWidth)
            : undefined;
    const targetWidth = resolvedWidth ?? Math.min(maxViewportWidth, Math.max(200, rect.width));
    const effectiveMaxHeight = Math.min(maxHeight, Math.max(140, vh - margin * 2));
    const menuHeight = menuRef.current?.offsetHeight ?? Math.min(effectiveMaxHeight, 220);

    const spaceBelow = vh - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUpward = spaceBelow < Math.min(menuHeight, effectiveMaxHeight) && spaceAbove > spaceBelow;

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

    const releaseHistoryOverlay = openOverlay(`menu-${menuId}`, () => {
      onCloseRef.current();
    });

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('orientationchange', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      releaseHistoryOverlay();
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('orientationchange', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, menuId]);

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
        maxHeight: `min(${maxHeight}px, calc(100dvh - var(--sat, 0px) - var(--sab, 0px) - var(--kb, 0px) - 24px))`,
        maxWidth: 'calc(100vw - max(24px, var(--sal, 0px) + var(--sar, 0px) + 12px))',
        zIndex,
        transformOrigin: `${align === 'right' ? '100%' : '0%'} ${coords?.originY === 'bottom' ? '100%' : '0%'}`,
        transform: visible ? 'scale(1)' : 'scale(0.92)',
        opacity: visible && coords ? 1 : 0,
        transition:
          'transform var(--t-fade) var(--spring-press), opacity var(--t-fade) ease-out',
      }}
      className={[
        'popup-menu glass g-popup soft-shadow overflow-y-auto flex flex-col items-stretch',
        /\bgap-/.test(className) ? '' : 'gap-0.5',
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

export const GlassMenu = GlassMenuPortal;
export type GlassMenuProps = GlassMenuPortalProps;
