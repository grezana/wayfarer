import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import TableChartIcon from '@mui/icons-material/TableChart';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import CheckIcon from '@mui/icons-material/Check';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloudOutlinedIcon from '@mui/icons-material/CloudOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, useTrips } from '../../db';
import { seedSampleTrips, seedSampleTripsCloud } from '../../db/demoData';
import { useAuth } from '../../firebase/AuthContext';
import { fetchAllCloudData } from '../../firebase/syncService';
import {
  FONT_STYLES,
  MATERIAL_YOU_THEMES,
  type ThemeModePreference,
} from '../../theme/theme';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import {
  exportExpensesCSV,
  exportWayfarerBackupJSON,
  importWayfarerBackupJSON,
} from './dataTransfer';

export const SettingsPage: React.FC = () => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const {
    themeMode,
    setThemeMode,
    materialThemeId,
    setMaterialThemeId,
    fontStyleId,
    setFontStyleId,
    resolvedMode,
  } = useThemePreference();
  const { trips } = useTrips();
  const {
    user,
    signingIn,
    syncing,
    unmigratedLocalCount,
    signInWithGoogle,
    signOutUser,
    migrateLocalTrips,
  } = useAuth();

  const localCounts = useLiveQuery(async () => {
    const [tripCount, placeCount, expenseCount, checklistCount] = await Promise.all([
      db.trips.count(),
      db.places.count(),
      db.expenses.count(),
      db.checklistItems.count(),
    ]);
    return { tripCount, placeCount, expenseCount, checklistCount };
  }, []);

  const [cloudCounts, setCloudCounts] = useState<{
    tripCount: number;
    placeCount: number;
    expenseCount: number;
    checklistCount: number;
  } | null>(null);
  const [cloudRefreshNonce, setCloudRefreshNonce] = useState(0);

  useEffect(() => {
    if (!user) {
      setCloudCounts(null);
      return;
    }
    let active = true;
    void fetchAllCloudData(user.uid)
      .then((cloud) => {
        if (!active) return;
        setCloudCounts({
          tripCount: cloud.trips.length,
          placeCount: cloud.places.length,
          expenseCount: cloud.expenses.length,
          checklistCount: cloud.checklistItems.length,
        });
      })
      .catch(() => {
        // handled via auth/sync error boundary
      });
    return () => {
      active = false;
    };
  }, [user, trips.length, cloudRefreshNonce]);

  const counts = user ? cloudCounts : localCounts;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [selectedCsvTripId, setSelectedCsvTripId] = useState<string>('all');
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLoadSampleTrips = async () => {
    if (seedingDemo) return;
    setSeedingDemo(true);
    try {
      const addedCount = user
        ? await seedSampleTripsCloud(user.uid)
        : await seedSampleTrips();
      if (user) setCloudRefreshNonce((n) => n + 1);
      setToastMessage(`Loaded ${addedCount} sample trips with flights, lodging & FX rates`);
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to load sample trips');
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleMigrateLocal = async () => {
    const count = await migrateLocalTrips();
    if (count > 0) {
      setCloudRefreshNonce((n) => n + 1);
      setToastMessage(`Uploaded ${count} local ${count === 1 ? 'trip' : 'trips'} to your cloud account`);
    }
  };

  const handleExportJSON = async () => {
    try {
      const payload = await exportWayfarerBackupJSON(user?.uid);
      setToastMessage(
        `Exported ${payload.data.trips.length} ${
          payload.data.trips.length === 1 ? 'trip' : 'trips'
        } to JSON`
      );
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to export backup');
    }
  };

  const handleFileChosen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPendingFile(file);
    }
    e.target.value = '';
  };

  const handleConfirmImport = async (mode: 'merge' | 'replace') => {
    if (!pendingFile) return;
    const file = pendingFile;
    setPendingFile(null);
    setErrorMessage(null);

    try {
      const result = await importWayfarerBackupJSON(file, mode, user?.uid);
      if (user) setCloudRefreshNonce((n) => n + 1);
      setToastMessage(
        `Restored ${result.tripsCount} trips, ${result.placesCount} stops & ${result.expensesCount} expenses`
      );
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to import JSON backup');
    }
  };

  const handleExportCSV = async () => {
    try {
      const tripId = selectedCsvTripId === 'all' ? undefined : Number(selectedCsvTripId);
      const count = await exportExpensesCSV(tripId, user?.uid);
      setToastMessage(`Exported ${count} ${count === 1 ? 'expense' : 'expenses'} to CSV`);
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to export CSV');
    }
  };

  return (
    <Stack spacing={2}>
      {errorMessage && (
        <Alert severity="error" onClose={() => setErrorMessage(null)} sx={{ borderRadius: '18px' }}>
          {errorMessage}
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
          gap: 2,
          alignItems: 'start',
        }}
      >
        {/* Left Column (Appears first on mobile to match ColorOS 17 Settings order) */}
        <Stack spacing={2}>
          {/* Account & Cloud Sync Fluid Glass Card */}
          <Card sx={{ borderRadius: '26px' }}>
            <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  mb: 1.25,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15 }}>
                  <CloudOutlinedIcon color="primary" />
                  <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem' }}>
                    Account &amp; Cloud Sync
                  </Typography>
                </Box>
                {user && (
                  <Chip
                    size="small"
                    color="success"
                    icon={<CheckCircleIcon sx={{ fontSize: 15 }} />}
                    label="Synced"
                    sx={{ fontWeight: 600 }}
                  />
                )}
              </Box>

              {user ? (
                <Stack spacing={1.75}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar
                      src={user.photoURL ?? undefined}
                      alt={user.displayName ?? 'User'}
                      sx={{ width: 44, height: 44, fontWeight: 700 }}
                    >
                      {(user.displayName || user.email || 'W')[0].toUpperCase()}
                    </Avatar>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="subtitle2" fontWeight={700} noWrap>
                        {user.displayName || 'Google Account'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                        {user.email}
                      </Typography>
                    </Box>
                  </Stack>

                  {unmigratedLocalCount > 0 && (
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={
                        syncing ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : (
                          <CloudUploadOutlinedIcon />
                        )
                      }
                      onClick={handleMigrateLocal}
                      disabled={syncing}
                      sx={{ py: 1.3 }}
                    >
                      Upload {unmigratedLocalCount} Local{' '}
                      {unmigratedLocalCount === 1 ? 'Trip' : 'Trips'} to Cloud
                    </Button>
                  )}

                  <Button
                    variant="outlined"
                    color="inherit"
                    fullWidth
                    startIcon={<LogoutIcon />}
                    onClick={signOutUser}
                    sx={{ py: 1.15 }}
                  >
                    Sign out
                  </Button>
                </Stack>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.5 }}>
                    Currently saving on this device only. Sign in with Google to sync your trips, itineraries, checklists, and budgets across devices.
                  </Typography>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={signInWithGoogle}
                    disabled={signingIn}
                    startIcon={
                      signingIn ? <CircularProgress size={16} color="inherit" /> : undefined
                    }
                    sx={{
                      py: 1.35,
                      borderRadius: 999,
                      fontWeight: 700,
                      fontSize: '0.95rem',
                    }}
                  >
                    Sign in with Google
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* Appearance & Material You Fluid Glass Card */}
          <Card sx={{ borderRadius: '26px' }}>
            <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15, mb: 1.75 }}>
                <PaletteOutlinedIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem' }}>
                  Appearance &amp; Material You
                </Typography>
              </Box>

              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ display: 'block', mb: 0.9, fontSize: '0.68rem', letterSpacing: '0.07em' }}
              >
                COLOR MODE
              </Typography>

              <ToggleButtonGroup
                value={themeMode}
                exclusive
                fullWidth
                onChange={(_, next: ThemeModePreference | null) => {
                  if (next) setThemeMode(next);
                }}
                aria-label="Color mode"
                sx={{
                  bgcolor: theme.glass.pillTrackBg,
                  p: 0.5,
                  borderRadius: 999,
                  border: theme.glass.subtleBorder,
                  '& .MuiToggleButton-root': {
                    border: 'none',
                    borderRadius: '999px !important',
                    py: 0.8,
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.84rem',
                    color: 'text.primary',
                    '&.Mui-selected': {
                      bgcolor: theme.glass.pillActiveBg,
                      color: theme.glass.pillActiveColor,
                      fontWeight: 700,
                      boxShadow: isLight
                        ? 'inset 0 1px 0 rgba(255, 255, 255, 0.7)'
                        : 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                      '&:hover': {
                        bgcolor: theme.glass.pillActiveBg,
                      },
                    },
                  },
                }}
              >
                <ToggleButton value="system" aria-label="Auto by system">
                  Auto
                </ToggleButton>
                <ToggleButton value="light" aria-label="Light mode">
                  Light
                </ToggleButton>
                <ToggleButton value="dark" aria-label="Dark mode">
                  Dark
                </ToggleButton>
              </ToggleButtonGroup>

              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ display: 'block', mt: 2, mb: 1, fontSize: '0.68rem', letterSpacing: '0.07em' }}
              >
                MATERIAL YOU PALETTE
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 1,
                  mb: 2,
                }}
              >
                {MATERIAL_YOU_THEMES.map((preset) => {
                  const selected = materialThemeId === preset.id;
                  const modeTokens = resolvedMode === 'dark' ? preset.dark : preset.light;
                  return (
                    <Box
                      key={preset.id}
                      component="button"
                      type="button"
                      onClick={() => setMaterialThemeId(preset.id)}
                      aria-pressed={selected}
                      sx={{
                        appearance: 'none',
                        font: 'inherit',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 0.8,
                        px: 0.75,
                        py: 1.25,
                        borderRadius: '18px',
                        bgcolor: selected
                          ? alpha(theme.palette.primary.main, isLight ? 0.08 : 0.14)
                          : theme.glass.wellBg,
                        border: '1.5px solid',
                        borderColor: selected ? 'primary.main' : 'transparent',
                        boxShadow: selected
                          ? `0 0 0 1px ${alpha(theme.palette.primary.main, 0.18)}`
                          : 'none',
                        transition: 'transform 0.14s ease, border-color 0.15s ease, background-color 0.15s ease',
                        '&:active': { transform: 'scale(0.97)' },
                        '&:focus-visible': {
                          outline: `2px solid ${theme.palette.primary.main}`,
                          outlineOffset: 2,
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          boxShadow: isLight
                            ? '0 2px 8px rgba(15, 23, 42, 0.12)'
                            : '0 2px 10px rgba(0, 0, 0, 0.4)',
                        }}
                      >
                        <Box sx={{ bgcolor: modeTokens.primaryContrastText === '#FFFFFF' ? modeTokens.primaryAccentHover : modeTokens.primaryContainer, height: '100%' }} />
                        <Box sx={{ bgcolor: modeTokens.primaryMain, height: '100%' }} />
                      </Box>

                      <Typography
                        variant="caption"
                        fontWeight={selected ? 700 : 600}
                        color={selected ? 'primary.main' : 'text.primary'}
                        noWrap
                        sx={{ maxWidth: '100%', fontSize: '0.73rem' }}
                      >
                        {preset.name}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>

              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ display: 'block', mb: 0.9, fontSize: '0.68rem', letterSpacing: '0.07em' }}
              >
                FONT STYLE
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(2, minmax(0, 1fr))',
                    sm: 'repeat(3, minmax(0, 1fr))',
                  },
                  gap: 0.85,
                }}
              >
                {FONT_STYLES.map((font) => {
                  const selected = fontStyleId === font.id;
                  return (
                    <Box
                      key={font.id}
                      component="button"
                      type="button"
                      onClick={() => setFontStyleId(font.id)}
                      aria-pressed={selected}
                      sx={{
                        appearance: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        p: 1,
                        borderRadius: '14px',
                        bgcolor: selected
                          ? alpha(theme.palette.primary.main, isLight ? 0.08 : 0.14)
                          : theme.glass.wellBg,
                        border: '1.5px solid',
                        borderColor: selected ? 'primary.main' : 'transparent',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.2,
                        minWidth: 0,
                        transition: 'transform 0.14s ease, border-color 0.15s ease, background-color 0.15s ease',
                        '&:active': { transform: 'scale(0.97)' },
                        '&:focus-visible': {
                          outline: `2px solid ${theme.palette.primary.main}`,
                          outlineOffset: 2,
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <Typography
                          sx={{
                            fontFamily: font.headingFamily,
                            fontSize: '1.08rem',
                            fontWeight: 700,
                            lineHeight: 1.1,
                            color: selected ? 'primary.main' : 'text.primary',
                          }}
                        >
                          Aa
                        </Typography>
                        {selected && (
                          <CheckIcon sx={{ fontSize: 14, color: 'primary.main' }} />
                        )}
                      </Box>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color={selected ? 'primary.main' : 'text.primary'}
                        noWrap
                        sx={{ fontSize: '0.72rem' }}
                      >
                        {font.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        noWrap
                        sx={{ fontSize: '0.64rem', fontFamily: font.bodyFamily }}
                      >
                        {font.subtitle}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </CardContent>
          </Card>
        </Stack>

        {/* Right Column */}
        <Stack spacing={2}>
          <Card sx={{ borderRadius: '26px' }}>
            <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15, mb: 1.25 }}>
                <StorageOutlinedIcon color="primary" />
                <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem' }}>
                  {user ? 'Cloud Sync Storage' : 'Offline Local Storage'}
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.5 }}>
                {user
                  ? 'Your trips, itineraries, checklists, and expenses sync live to your Google account in Cloud Firestore.'
                  : 'All trips, itineraries, maps, and expenses are stored locally on this device in IndexedDB.'}
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(2, minmax(0, 1fr))',
                    sm: 'repeat(4, minmax(0, 1fr))',
                  },
                  gap: 1,
                  textAlign: 'center',
                }}
              >
                {[
                  { label: 'Trips', value: counts?.tripCount ?? 0 },
                  { label: 'Stops', value: counts?.placeCount ?? 0 },
                  { label: 'Expenses', value: counts?.expenseCount ?? 0 },
                  { label: 'Checklist', value: counts?.checklistCount ?? 0 },
                ].map((stat) => (
                  <Box
                    key={stat.label}
                    sx={{
                      p: 1.5,
                      borderRadius: '16px',
                      bgcolor: theme.glass.wellBg,
                      border: theme.glass.subtleBorder,
                    }}
                  >
                    <Typography
                      variant="h6"
                      fontWeight={800}
                      sx={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {stat.label}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Button
                variant="outlined"
                fullWidth
                startIcon={<AutoAwesomeIcon />}
                onClick={handleLoadSampleTrips}
                disabled={seedingDemo}
                sx={{ mt: 2 }}
              >
                Load Sample Trips (Demo Data)
              </Button>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: '26px' }}>
            <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom sx={{ fontSize: '1.05rem' }}>
                JSON Full Backup
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.5 }}>
                Download a complete snapshot of your trips, places, notes, documents, checklists, and expenses, or restore from a previous backup.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<DownloadIcon />}
                  onClick={handleExportJSON}
                >
                  Export JSON
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<UploadFileIcon />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Import JSON
                </Button>
              </Stack>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChosen}
                style={{ display: 'none' }}
              />
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: '26px' }}>
            <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                <TableChartIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem' }}>
                  CSV Expense Export
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.5 }}>
                Export expenses with original and converted currencies for Excel or Google Sheets.
              </Typography>

              <Stack spacing={1.5}>
                <TextField
                  select
                  size="small"
                  label="Trip Scope"
                  value={selectedCsvTripId}
                  onChange={(e) => setSelectedCsvTripId(e.target.value)}
                  fullWidth
                >
                  <MenuItem value="all">All Trips</MenuItem>
                  {trips.map((trip) => (
                    <MenuItem key={trip.id} value={String(trip.id)}>
                      {trip.name} ({trip.currency})
                    </MenuItem>
                  ))}
                </TextField>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<DownloadIcon />}
                  onClick={handleExportCSV}
                  disabled={(counts?.expenseCount ?? 0) === 0}
                >
                  Download Expenses CSV
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      <Dialog
        open={Boolean(pendingFile)}
        onClose={() => setPendingFile(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: '26px' } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Restore JSON Backup</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Selected file: <strong>{pendingFile?.name}</strong>
          </Typography>
          <Divider sx={{ my: 1.5 }} />
          <Typography variant="body2" color="text.secondary">
            Choose whether to <strong>Merge</strong> matching records into your existing trips or <strong>Replace All</strong> local data with this backup.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, flexWrap: 'wrap', gap: 1 }}>
          <Button onClick={() => setPendingFile(null)} color="inherit">
            Cancel
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => handleConfirmImport('replace')}
          >
            Replace All
          </Button>
          <Button variant="contained" onClick={() => handleConfirmImport('merge')}>
            Merge Data
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        sx={{ bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 28 } }}
      />
    </Stack>
  );
};
