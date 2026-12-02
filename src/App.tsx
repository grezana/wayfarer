import React, { Suspense, lazy, useMemo } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress, CssBaseline, ThemeProvider } from '@mui/material';
import { getAppTheme } from './theme/theme';
import {
  ThemePreferenceProvider,
  useThemePreference,
} from './theme/ThemePreferenceContext';
import { AppLayout } from './components/AppLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './firebase/AuthContext';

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
  const { resolvedMode, materialThemeId, fontStyleId } = useThemePreference();

  const theme = useMemo(
    () => getAppTheme(resolvedMode, materialThemeId, fontStyleId),
    [resolvedMode, materialThemeId, fontStyleId]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route element={<AppLayout />}>
                  <Route index element={<Navigate to="/trips" replace />} />
                  <Route path="/trips" element={<TripsPage />} />
                  <Route path="/trips/:tripId" element={<TripDetailPage />} />
                  <Route path="/map" element={<MapPage />} />
                  <Route path="/budget" element={<BudgetPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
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