import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { Loader2 } from 'lucide-react';
import { isCapacitorNative, tryCloseTopOverlay } from './native/native';
import { initNativePushListeners } from './native/pushNotifications';
import { getAppTheme } from './theme/theme';
import {
  ThemePreferenceProvider,
  useThemePreference,
} from './theme/ThemePreferenceContext';
import { AppLayout } from './components/AppLayout';
import { AppLockGate } from './components/AppLockGate';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './firebase/AuthContext';
import { CurrencyPreferenceProvider } from './theme/CurrencyPreferenceContext';
import { GoogleMapsProvider } from './maps/mapsConfig';
import { OnboardingAndRemindersProvider } from './features/onboarding/OnboardingAndRemindersProvider';

const TripsPage = lazy(() =>
  import('./features/trips/TripsPage').then((m) => ({ default: m.TripsPage }))
);
const TripDetailPage = lazy(() =>
  import('./features/itinerary/TripDetailPage').then((m) => ({ default: m.TripDetailPage }))
);
const TripMembersPage = lazy(() =>
  import('./features/collab/TripMembersPage').then((m) => ({ default: m.TripMembersPage }))
);
const JoinTripPage = lazy(() =>
  import('./features/collab/JoinTripPage').then((m) => ({ default: m.JoinTripPage }))
);
const MapPage = lazy(() =>
  import('./features/itinerary/MapPage').then((m) => ({ default: m.MapPage }))
);
const BudgetPage = lazy(() =>
  import('./features/budget/BudgetPage').then((m) => ({ default: m.BudgetPage }))
);
const SettingsPage = lazy(() =>
  import('./features/expenses/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const SettingsGeneralPage = lazy(() =>
  import('./features/expenses/SettingsGeneralPage').then((m) => ({
    default: m.SettingsGeneralPage,
  }))
);
const SettingsAppearancePage = lazy(() =>
  import('./features/expenses/SettingsAppearancePage').then((m) => ({
    default: m.SettingsAppearancePage,
  }))
);
const SettingsSecurityPage = lazy(() =>
  import('./features/expenses/SettingsSecurityPage').then((m) => ({
    default: m.SettingsSecurityPage,
  }))
);
const SettingsRemindersPage = lazy(() =>
  import('./features/expenses/SettingsRemindersPage').then((m) => ({
    default: m.SettingsRemindersPage,
  }))
);
const SettingsBackupPage = lazy(() =>
  import('./features/expenses/SettingsBackupPage').then((m) => ({
    default: m.SettingsBackupPage,
  }))
);
const SettingsAboutPage = lazy(() =>
  import('./features/expenses/SettingsAboutPage').then((m) => ({
    default: m.SettingsAboutPage,
  }))
);

const RouteFallback: React.FC = () => (
  <div
    role="status"
    aria-label="Loading view"
    className="flex justify-center items-center flex-1 py-16"
  >
    <Loader2
      size={28}
      strokeWidth={2}
      className="animate-spin text-[var(--accent)]"
      aria-hidden="true"
    />
  </div>
);

// Preserve ?action= and ?source= query params when redirecting from / to /trips
const IndexRedirect: React.FC = () => {
  const { search } = useLocation();
  return <Navigate to={`/trips${search}`} replace />;
};

const CapacitorBridge: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isCapacitorNative()) return;

    const backPromise = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (tryCloseTopOverlay()) return;
      if (canGoBack && window.history.length > 1) {
        navigate(-1);
      } else {
        void CapApp.exitApp();
      }
    });

    const urlPromise = CapApp.addListener('appUrlOpen', ({ url }) => {
      try {
        const parsed = new URL(url);
        const path = `${parsed.pathname}${parsed.search}${parsed.hash}`;
        if (path && path !== '/') {
          navigate(path);
        }
      } catch {
        // ignore malformed deep links
      }
    });

    const removePushListeners = initNativePushListeners((path) => {
      navigate(path);
    });

    return () => {
      removePushListeners();
      void backPromise.then((h) => h.remove()).catch(() => {});
      void urlPromise.then((h) => h.remove()).catch(() => {});
    };
  }, [navigate]);

  return null;
};

const ThemedAppContent: React.FC = () => {
  const {
    resolvedMode,
    darkThemeStyle,
    accentPaletteId,
    systemAccentHex,
    materialYouEnabled,
  } = useThemePreference();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const theme = useMemo(
    () =>
      getAppTheme(
        resolvedMode,
        darkThemeStyle,
        systemAccentHex,
        materialYouEnabled,
        accentPaletteId
      ),
    [resolvedMode, darkThemeStyle, systemAccentHex, materialYouEnabled, accentPaletteId]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        {mapsQuotaExceeded && (
          <div
            role="alert"
            style={{
              borderBottom: '1px solid #F2A33A',
              color: 'var(--ct)',
            }}
            className="glass g-popup pt-[max(12px,env(safe-area-inset-top))] pb-3 pl-[max(16px,env(safe-area-inset-left))] pr-[max(16px,env(safe-area-inset-right))] text-[12px] min-[700px]:text-[13px] text-center fixed inset-x-0 top-0 z-[1400]"
          >
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline"
                style={{ color: 'var(--accent)' }}
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <AuthProvider>
          <CurrencyPreferenceProvider>
            <GoogleMapsProvider>
              <BrowserRouter>
                <CapacitorBridge />
                <OnboardingAndRemindersProvider>
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      <Route element={<AppLayout />}>
                        <Route index element={<IndexRedirect />} />
                        <Route path="/trips" element={<TripsPage />} />
                        <Route path="/trips/:tripId" element={<TripDetailPage />} />
                        <Route path="/trips/:tripId/members" element={<TripMembersPage />} />
                        <Route path="/join" element={<JoinTripPage />} />
                        <Route path="/join/:token" element={<JoinTripPage />} />
                        <Route path="/map" element={<MapPage />} />
                        <Route path="/budget" element={<BudgetPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/settings/general" element={<SettingsGeneralPage />} />
                        <Route path="/settings/appearance" element={<SettingsAppearancePage />} />
                        <Route path="/settings/security" element={<SettingsSecurityPage />} />
                        <Route path="/settings/reminders" element={<SettingsRemindersPage />} />
                        <Route path="/settings/backup" element={<SettingsBackupPage />} />
                        <Route path="/settings/about" element={<SettingsAboutPage />} />
                      </Route>
                    </Routes>
                  </Suspense>
                  <AppLockGate />
                </OnboardingAndRemindersProvider>
              </BrowserRouter>
            </GoogleMapsProvider>
          </CurrencyPreferenceProvider>
        </AuthProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
};

export const App: React.FC = () => (
  <ThemePreferenceProvider>
    <ThemedAppContent />
  </ThemePreferenceProvider>
);

export default App;