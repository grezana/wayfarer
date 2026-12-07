import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import CloudOutlinedIcon from '@mui/icons-material/CloudOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import LogoutIcon from '@mui/icons-material/Logout';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import SettingsBackupRestoreIcon from '@mui/icons-material/SettingsBackupRestore';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { useTrips } from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import { DARK_THEME_STYLES, FONT_STYLES } from '../../theme/theme';
import { useThemePreference } from '../../theme/ThemePreferenceContext';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

export const SettingsPage: React.FC = () => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const navigate = useNavigate();
  const { themeMode, darkThemeStyle, fontStyleId } = useThemePreference();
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

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeDarkStyle =
    DARK_THEME_STYLES.find((s) => s.id === darkThemeStyle) ?? DARK_THEME_STYLES[0];
  const activeFont =
    FONT_STYLES.find((f) => f.id === fontStyleId) ?? FONT_STYLES[0];
  const modeLabel =
    themeMode === 'system' ? 'Auto' : themeMode === 'light' ? 'Light' : 'Dark';

  const handleMigrateLocal = async () => {
    try {
      const count = await migrateLocalTrips();
      if (count > 0) {
        setToastMessage(
          `Uploaded ${count} local ${count === 1 ? 'trip' : 'trips'} to your cloud account`
        );
      }
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to upload local trips');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setToastMessage('Signed out. Using local device storage.');
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to sign out');
    }
  };

  const menuItems = [
    {
      id: 'appearance',
      title: 'Appearance',
      subtitle: `${modeLabel} · ${activeDarkStyle.name} · ${activeFont.name}`,
      icon: <PaletteOutlinedIcon fontSize="small" />,
      path: '/settings/appearance',
    },
    {
      id: 'backup',
      title: 'Backup & Restore',
      subtitle: 'JSON full backup & CSV expense export',
      icon: <SettingsBackupRestoreIcon fontSize="small" />,
      path: '/settings/backup',
    },
    {
      id: 'about',
      title: 'About',
      subtitle: `Tripmate v${APP_VERSION} · App info & updates`,
      icon: <InfoOutlinedIcon fontSize="small" />,
      path: '/settings/about',
    },
  ];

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
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 5fr) minmax(0, 7fr)' },
          gap: 2,
          alignItems: 'start',
        }}
      >
        {/* Account & Sync Card */}
        <Card sx={{ borderRadius: '26px' }}>
          <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
            {user ? (
              <Stack spacing={2}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar
                    src={user.photoURL ?? undefined}
                    alt={user.displayName ?? 'User'}
                    sx={{
                      width: 52,
                      height: 52,
                      fontWeight: 800,
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                    }}
                  >
                    {(user.displayName || user.email || 'T')[0].toUpperCase()}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ lineHeight: 1.25 }}>
                      {user.displayName || 'Google Account'}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      noWrap
                      sx={{ display: 'block', mt: 0.25 }}
                    >
                      {user.email}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        mt: 0.6,
                        color: 'success.main',
                      }}
                    >
                      <CheckCircleOutlineRoundedIcon sx={{ fontSize: 14 }} />
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        sx={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        Cloud Sync Active · {trips.length} {trips.length === 1 ? 'trip' : 'trips'}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>

                <Divider />

                <Stack spacing={1.1}>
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
                      sx={{ py: 1.2 }}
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
                    onClick={handleSignOut}
                    sx={{ py: 1.15 }}
                  >
                    Sign out
                  </Button>
                </Stack>
              </Stack>
            ) : (
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '16px',
                      bgcolor: alpha(theme.palette.primary.main, isLight ? 0.12 : 0.18),
                      border: `1px solid ${alpha(theme.palette.primary.main, isLight ? 0.24 : 0.34)}`,
                      boxShadow: theme.glass.subtleShadow,
                      color: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <CloudOutlinedIcon />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem', lineHeight: 1.25 }}>
                      Account &amp; Sync
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                      Device-only · {trips.length} {trips.length === 1 ? 'trip' : 'trips'} saved locally
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                  Sign in with Google to sync your trips, itineraries, checklists, and multi-currency budgets across devices.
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
                    py: 1.3,
                    borderRadius: 999,
                    fontWeight: 700,
                    fontSize: '0.94rem',
                  }}
                >
                  Sign in with Google
                </Button>
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Grouped Menu List Card */}
        <Card sx={{ borderRadius: '26px', overflow: 'hidden' }}>
          <List disablePadding aria-label="Settings menu">
            {menuItems.map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 && <Divider sx={{ ml: 8.5, mr: 2.25 }} />}
                <ListItemButton
                  onClick={() => navigate(item.path)}
                  sx={{
                    minHeight: 72,
                    px: { xs: 2, sm: 2.5 },
                    py: 1.5,
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 52 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '13px',
                        bgcolor: alpha(theme.palette.primary.main, isLight ? 0.11 : 0.18),
                        border: `1px solid ${alpha(theme.palette.primary.main, isLight ? 0.2 : 0.3)}`,
                        boxShadow: theme.glass.subtleShadow,
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item.icon}
                    </Box>
                  </ListItemIcon>

                  <ListItemText
                    primary={item.title}
                    secondary={item.subtitle}
                    primaryTypographyProps={{
                      fontWeight: 700,
                      fontSize: '0.98rem',
                      color: 'text.primary',
                    }}
                    secondaryTypographyProps={{
                      variant: 'caption',
                      color: 'text.secondary',
                      noWrap: true,
                      sx: { display: 'block', mt: 0.2, fontVariantNumeric: 'tabular-nums' },
                    }}
                  />

                  <ChevronRightRoundedIcon
                    sx={{ color: 'text.secondary', ml: 1, flexShrink: 0 }}
                  />
                </ListItemButton>
              </React.Fragment>
            ))}
          </List>
        </Card>
      </Box>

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
