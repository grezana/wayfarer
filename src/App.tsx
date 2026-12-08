import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress, CssBaseline, Link, ThemeProvider } from '@mui/material';
import { getAppTheme } from './theme/theme';
import {
  ThemePreferenceProvider,
  useThemePreference,
} from './theme/ThemePreferenceContext';
import { AppLayout } from './components/AppLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './firebase/AuthContext';
import { GoogleMapsProvider } from './maps/mapsConfig';
import { OnboardingAndRemindersProvider } from './features/onboarding/OnboardingAndRemindersProvider';

const TripsPage = lazy(() =>
  import('./features/trips/TripsPage').then((m) => ({ default: m.TripsPage }))
);
const TripDetailPage = lazy(() =>
  import('./features/itinerary/TripDetailPage').then((m) => ({ default: m.TripDetailPage }))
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
const SettingsAppearancePage = lazy(() =>
  import('./features/expenses/SettingsAppearancePage').then((m) => ({
    default: m.SettingsAppearancePage,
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
  <Box
    role="status"
    aria-label="Loading view"
    sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, py: 8 }}
  >
    <CircularProgress />
  </Box>
);

const ThemedAppContent: React.FC = () => {
  const { resolvedMode, darkThemeStyle, fontStyleId, systemAccentHex, materialYouEnabled } =
    useThemePreference();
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
        fontStyleId,
        systemAccentHex,
        materialYouEnabled
      ),
    [resolvedMode, darkThemeStyle, fontStyleId, systemAccentHex, materialYouEnabled]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        {mapsQuotaExceeded && (
          <Box
            role="alert"
            sx={{
              bgcolor: '#fffbeb',
              borderBottom: '1px solid #fde68a',
              color: '#78350f',
              px: 2,
              py: 1.25,
              fontSize: { xs: '0.75rem', md: '0.875rem' },
              textAlign: 'center',
              position: 'sticky',
              top: 0,
              zIndex: 1400,
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            }}
          >
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <Link
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  fontWeight: 700,
                  color: '#451a03',
                  textDecoration: 'underline',
                  '&:hover': { color: '#92400e' },
                }}
              >
                maps developer site
              </Link>{' '}
              for instructions to update your account.
            </span>
          </Box>
        )}
        <AuthProvider>
          <GoogleMapsProvider>
            <BrowserRouter>
              <OnboardingAndRemindersProvider>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route element={<AppLayout />}>
                      <Route index element={<Navigate to="/trips" replace />} />
                      <Route path="/trips" element={<TripsPage />} />
                      <Route path="/trips/:tripId" element={<TripDetailPage />} />
                      <Route path="/map" element={<MapPage />} />
                      <Route path="/budget" element={<BudgetPage />} />
                      <Route path="/settings" element={<SettingsPage />} />
                      <Route path="/settings/appearance" element={<SettingsAppearancePage />} />
                      <Route path="/settings/reminders" element={<SettingsRemindersPage />} />
                      <Route path="/settings/backup" element={<SettingsBackupPage />} />
                      <Route path="/settings/about" element={<SettingsAboutPage />} />
                    </Route>
                  </Routes>
                </Suspense>
              </OnboardingAndRemindersProvider>
            </BrowserRouter>
          </GoogleMapsProvider>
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