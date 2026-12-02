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
import StorageIcon from '@mui/icons-material/Storage';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness';
import CheckIcon from '@mui/icons-material/Check';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import GoogleIcon from '@mui/icons-material/Google';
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
  IosInstallHelpDialog,
  usePwaInstall,
} from '../../components/PwaPrompts';
import {
  exportExpensesCSV,
  exportWayfarerBackupJSON,
  importWayfarerBackupJSON,
} from './dataTransfer';

export const SettingsPage: React.FC = () => {
  const theme = useTheme();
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
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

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
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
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

  const handleInstallApp = async () => {
    const outcome = await promptInstall();
    if (outcome === 'ios-guide') {
      setIosGuideOpen(true);
    } else if (outcome === 'accepted') {
      setToastMessage('Wayfarer installed!');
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
        <Alert severity="error" onClose={() => setErrorMessage(null)} sx={{ borderRadius: '14px' }}>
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
        <Stack spacing={2}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <PaletteOutlinedIcon color="primary" />
                <Typography variant="subtitle1" fontWeight={700}>
                  Appearance &amp; Material You
                </Typography>
              </Box>

              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ display: 'block', mb: 1 }}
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
                  bgcolor: 'background.default',
                  p: 0.5,
                  borderRadius: 999,
                  border: 1,
                  borderColor: 'divider',
                  '& .MuiToggleButton-root': {
                    border: 'none',
                    borderRadius: '999px !important',
                    py: 0.85,
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    gap: 0.75,
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '&:hover': {
                        bgcolor: 'primary.main',
                      },
                    },
                  },
                }}
              >
                <ToggleButton value="system" aria-label="Auto by system">
                  <SettingsBrightnessIcon fontSize="small" />
                  Auto
                </ToggleButton>
                <ToggleButton value="light" aria-label="Light mode">
                  <LightModeIcon fontSize="small" />
                  Light
                </ToggleButton>
                <ToggleButton value="dark" aria-label="Dark mode">
                  <DarkModeIcon fontSize="small" />
                  Dark
                </ToggleButton>
              </ToggleButtonGroup>

              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.9, mb: 2.25 }}>
                {themeMode === 'system'
                  ? `Following device setting (currently ${resolvedMode === 'dark' ? 'Dark' : 'Light'})`
                  : `${resolvedMode === 'dark' ? 'Dark' : 'Light'} mode active`}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ display: 'block', mb: 1.25 }}
              >
                MATERIAL YOU PALETTE
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 1.25,
                  mb: 2.5,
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
                        gap: 0.9,
                        p: 1.25,
                        minHeight: 44,
                        borderRadius: '14px',
                        bgcolor: selected
                          ? alpha(theme.palette.primary.main, 0.12)
                          : 'background.default',
                        border: '1.5px solid',
                        borderColor: selected ? 'primary.main' : 'divider',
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
                          position: 'relative',
                          width: 44,
                          height: 44,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          border: `2px solid ${
                            selected ? modeTokens.primaryMain : 'rgba(128,128,128,0.2)'
                          }`,
                          boxShadow: selected
                            ? `0 0 0 2px ${alpha(modeTokens.primaryMain, 0.25)}`
                            : 'none',
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                        }}
                      >
                        <Box sx={{ bgcolor: modeTokens.primaryMain, height: '100%' }} />
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateRows: '1fr 1fr',
                            height: '100%',
                          }}
                        >
                          <Box sx={{ bgcolor: modeTokens.primaryContainer }} />
                          <Box sx={{ bgcolor: modeTokens.secondaryContainer }} />
                        </Box>

                        {selected && (
                          <Box
                            sx={{
                              position: 'absolute',
                              inset: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: alpha('#000000', 0.28),
                              color: '#FFFFFF',
                            }}
                          >
                            <CheckIcon sx={{ fontSize: 18 }} />
                          </Box>
                        )}
                      </Box>

                      <Typography
                        variant="caption"
                        fontWeight={selected ? 700 : 600}
                        color={selected ? 'primary.main' : 'text.primary'}
                        noWrap
                        sx={{ maxWidth: '100%' }}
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
                sx={{ display: 'block', mb: 1.25 }}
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
                  gap: 1.25,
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
                        p: 1.35,
                        borderRadius: '14px',
                        bgcolor: selected
                          ? alpha(theme.palette.primary.main, 0.12)
                          : 'background.default',
                        border: '1.5px solid',
                        borderColor: selected ? 'primary.main' : 'divider',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.35,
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
                            fontSize: '1.35rem',
                            fontWeight: 700,
                            lineHeight: 1.1,
                            color: selected ? 'primary.main' : 'text.primary',
                          }}
                        >
                          Aa
                        </Typography>
                        {selected && (
                          <CheckIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                        )}
                      </Box>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color={selected ? 'primary.main' : 'text.primary'}
                        noWrap
                      >
                        {font.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        noWrap
                        sx={{ fontSize: '0.68rem', fontFamily: font.bodyFamily }}
                      >
                        {font.subtitle}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <InstallMobileIcon color="primary" />
                  <Typography variant="subtitle1" fontWeight={700}>
                    App &amp; Offline Mode
                  </Typography>
                </Box>

                {isInstalled && (
                  <Chip
                    size="small"
                    color="success"
                    icon={<CheckCircleIcon sx={{ fontSize: 15 }} />}
                    label="Installed"
                    sx={{ fontWeight: 600 }}
                  />
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: canInstall ? 2 : 0 }}>
                Wayfarer caches the app shell and visited OpenStreetMap tiles automatically so your itineraries and budgets work offline.
              </Typography>

              {canInstall && (
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<InstallMobileIcon />}
                  onClick={handleInstallApp}
                >
                  Install Wayfarer App
                </Button>
              )}
            </CardContent>
          </Card>
        </Stack>

        <Stack spacing={2}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  mb: 1.5,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CloudDoneOutlinedIcon color="primary" />
                  <Typography variant="subtitle1" fontWeight={700}>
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
                  >
                    Sign out
                  </Button>
                </Stack>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Currently saving on this device only. Sign in with Google to sync your trips, itineraries, checklists, and budgets across all your devices.
                  </Typography>
                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={
                      signingIn ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <GoogleIcon />
                      )
                    }
                    onClick={signInWithGoogle}
                    disabled={signingIn}
                  >
                    Sign in with Google
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <StorageIcon color="primary" />
                <Typography variant="subtitle1" fontWeight={700}>
                  {user ? 'Cloud Sync Storage' : 'Offline Local Storage'}
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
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
                      borderRadius: '14px',
                      bgcolor: 'background.default',
                    }}
                  >
                    <Typography variant="h6" fontWeight={700}>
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

          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                JSON Full Backup
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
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

          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <TableChartIcon color="primary" fontSize="small" />
                <Typography variant="subtitle1" fontWeight={700}>
                  CSV Expense Export
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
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
        PaperProps={{ sx: { borderRadius: '24px', bgcolor: 'background.default' } }}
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

      <IosInstallHelpDialog
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
      />

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        sx={{ bottom: { xs: 'calc(92px + env(safe-area-inset-bottom))', md: 28 } }}
      />
    </Stack>
  );
};
