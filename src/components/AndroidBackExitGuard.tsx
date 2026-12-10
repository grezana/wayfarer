import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { EL01Button, EL15GlassDialog, EL16Toast } from './glass';

const ROOT_TAB_PATHS = new Set(['/trips', '/map', '/budget', '/settings']);
const DOUBLE_BACK_WINDOW_MS = 2200;

function checkIsAndroidOrCompactViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const isAndroid =
    typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
  const isCompactViewport = window.matchMedia('(max-width: 1100px)').matches;
  return isAndroid || isCompactViewport;
}

/**
 * Intercepts Android hardware/gesture back navigation at the root navigation boundary
 * on mobile and tablet viewports: first back shows a brief toast hint, and a second back
 * press/swipe within the window opens an EL-15 confirmation dialog before exiting.
 */
export const AndroidBackExitGuard: React.FC = () => {
  const location = useLocation();
  const [isActive, setIsActive] = useState(checkIsAndroidOrCompactViewport);
  const [hintToastOpen, setHintToastOpen] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);

  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  const exitDialogOpenRef = useRef(exitDialogOpen);
  exitDialogOpenRef.current = exitDialogOpen;

  const guardInstalledRef = useRef(false);
  const exitingRef = useRef(false);
  const lastBackAtRef = useRef(0);
  const currentHrefRef = useRef(
    typeof window !== 'undefined' ? window.location.href : '/'
  );

  currentHrefRef.current =
    typeof window !== 'undefined' ? window.location.href : currentHrefRef.current;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 1100px)');
    const sync = () => setIsActive(checkIsAndroidOrCompactViewport());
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

  // Ensure the sentinel base + guard history entries exist cleanly on root screens
  useEffect(() => {
    if (!isActive || typeof window === 'undefined') return;
    const isRootRoute = ROOT_TAB_PATHS.has(location.pathname);
    if (!isRootRoute) return;

    const st = (window.history.state as Record<string, unknown> | null) ?? {};
    const idx = typeof st.idx === 'number' ? st.idx : 0;
    if (idx !== 0) return;

    if (st.__tripmateGuard === true) {
      guardInstalledRef.current = true;
      return;
    }

    if (st.__tripmateGuardBase === true) {
      guardInstalledRef.current = true;
      window.history.pushState(
        { ...st, __tripmateGuardBase: false, __tripmateGuard: true },
        '',
        window.location.href
      );
      return;
    }

    if (guardInstalledRef.current) {
      // Tab switched via replace:true on existing [1] slot — keep guard flag intact without pushing
      window.history.replaceState(
        { ...st, __tripmateGuard: true },
        '',
        window.location.href
      );
      return;
    }

    guardInstalledRef.current = true;
    window.history.replaceState(
      { ...st, __tripmateGuardBase: true },
      '',
      window.location.href
    );
    window.history.pushState(
      { ...st, __tripmateGuardBase: false, __tripmateGuard: true },
      '',
      window.location.href
    );
  }, [isActive, location.pathname, location.search]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = (event: PopStateEvent) => {
      if (!isActiveRef.current || exitingRef.current) return;

      const poppedState = event.state as Record<string, unknown> | null;
      if (poppedState?.__tripmateGuardBase !== true) {
        return;
      }

      // Prevent React Router from processing the sentinel popstate
      event.stopImmediatePropagation();

      // Restore the guard entry at the current root route URL
      window.history.pushState(
        {
          usr: poppedState.usr ?? null,
          key: poppedState.key ?? 'tripmate-guard',
          idx: typeof poppedState.idx === 'number' ? poppedState.idx : 0,
          __tripmateGuardBase: false,
          __tripmateGuard: true,
        },
        '',
        currentHrefRef.current
      );

      // If exit dialog is already open, treat another Back as "Stay" / dismiss
      if (exitDialogOpenRef.current) {
        setExitDialogOpen(false);
        return;
      }

      // If another dialog (e.g., New Trip, Add Place, Flight Details) is open, close it first
      if (document.querySelector('[role="dialog"]')) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return;
      }

      const now = Date.now();
      if (now - lastBackAtRef.current <= DOUBLE_BACK_WINDOW_MS) {
        lastBackAtRef.current = 0;
        setHintToastOpen(false);
        setExitDialogOpen(true);
      } else {
        lastBackAtRef.current = now;
        setHintToastOpen(true);
      }
    };

    window.addEventListener('popstate', handlePopState, true);
    return () => window.removeEventListener('popstate', handlePopState, true);
  }, []);

  const handleStay = useCallback(() => {
    setExitDialogOpen(false);
    lastBackAtRef.current = 0;
  }, []);

  const handleConfirmExit = useCallback(() => {
    exitingRef.current = true;
    setExitDialogOpen(false);
    setHintToastOpen(false);

    // Jump past both [1] guard and [0] base sentinel to exit PWA / return to prior launcher
    window.history.go(-2);

    // Fallback for standalone PWAs launched with an empty history stack
    window.setTimeout(() => {
      if (!document.hidden) {
        try {
          window.close();
        } catch {
          // ignore browser close restrictions in regular tabs
        }
      }
      exitingRef.current = false;
    }, 180);
  }, []);

  return (
    <>
      <EL16Toast
        open={hintToastOpen}
        onClose={() => setHintToastOpen(false)}
        autoHideDuration={DOUBLE_BACK_WINDOW_MS}
        icon={<LogOut size={17} strokeWidth={2} />}
        message="Press or swipe back again to exit"
      />

      <EL15GlassDialog
        open={exitDialogOpen}
        onClose={handleStay}
        phoneCentered
        compact
        headerIcon={
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--tint)',
              color: 'var(--a)',
            }}
          >
            <LogOut size={17} strokeWidth={2} />
          </span>
        }
        title="Exit Tripmate?"
        subtitle="Confirm before leaving the app"
        footer={
          <div className="grid grid-cols-2 gap-2.5 w-full">
            <EL01Button variant="glass" fullWidth onClick={handleStay}>
              Stay
            </EL01Button>
            <EL01Button variant="primary" fullWidth onClick={handleConfirmExit}>
              Exit App
            </EL01Button>
          </div>
        }
      >
        <p className="text-[13.5px] text-[var(--t2)] leading-relaxed py-0.5">
          Your trips, itinerary stops, and expenses are safely saved. Are you sure you
          want to exit?
        </p>
      </EL15GlassDialog>
    </>
  );
};
