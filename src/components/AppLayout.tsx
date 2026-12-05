import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  BottomNavigation,
  BottomNavigationAction,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import TuneIcon from '@mui/icons-material/Tune';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import {
  IosInstallHelpDialog,
  PwaUpdatePrompt,
  usePwaInstall,
} from './PwaPrompts';
import { useAuth } from '../firebase/AuthContext';

const NAV_ITEMS = [
  { label: 'Trips', path: '/trips', icon: <ExploreOutlinedIcon /> },
  { label: 'Map', path: '/map', icon: <MapOutlinedIcon /> },
  { label: 'Budget', path: '/budget', icon: <AccountBalanceWalletOutlinedIcon /> },
  { label: 'Settings', path: '/settings', icon: <TuneIcon /> },
];

function getPageHeader(pathname: string): { title: string; icon: React.ReactElement } {
  if (pathname.startsWith('/trips/')) {
    return { title: 'Itinerary', icon: <FormatListNumberedIcon fontSize="small" /> };
  }
  if (pathname.startsWith('/map')) {
    return { title: 'Map', icon: <MapOutlinedIcon fontSize="small" /> };
  }
  if (pathname.startsWith('/budget')) {
    return { title: 'Budget', icon: <AccountBalanceWalletOutlinedIcon fontSize="small" /> };
  }
  if (pathname.startsWith('/settings')) {
    return { title: 'Settings', icon: <TuneIcon fontSize="small" /> };
  }
  return { title: 'Trips', icon: <ExploreOutlinedIcon fontSize="small" /> };
}

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const { canInstall, promptInstall } = usePwaInstall();
  const {
    user,
    authReady,
    signingIn,
    syncing,
    authError,
    unmigratedLocalCount,
    migrationPromptOpen,
    isOnline,
    signInWithGoogle,
    signOutUser,
    migrateLocalTrips,
    dismissMigrationPrompt,
    clearAuthError,
  } = useAuth();

  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide') {
      setIosGuideOpen(true);
    }
  };

  const handleMigrateClick = async () => {
    setAccountAnchor(null);
    const count = await migrateLocalTrips();
    if (count > 0) {
      setSyncToast(`Uploaded ${count} local ${count === 1 ? 'trip' : 'trips'} to your cloud account`);
    }
  };

  const handleSignOutClick = async () => {
    setAccountAnchor(null);
    await signOutUser();
    setSyncToast('Signed out. Using local device storage.');
  };

  const currentTab = NAV_ITEMS.findIndex((item) =>
    location.pathname.startsWith(item.path)
  );

  const pageHeader = getPageHeader(location.pathname);

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        bgcolor: 'background.default',
        overflowX: 'clip',
      }}
    >
      {/* Fixed ColorOS 17 ambient mesh backdrop */}
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          background: theme.glass.ambientMesh,
          transition: 'background 0.35s ease',
        }}
      />

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minWidth: 0,
        }}
      >
        <PwaUpdatePrompt />

        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: isLight
              ? alpha('#EFF6F6', 0.28)
              : alpha('#090F12', 0.32),
            backdropFilter: 'blur(16px) saturate(140%)',
            WebkitBackdropFilter: 'blur(16px) saturate(140%)',
            borderBottom: 'none',
            color: 'text.primary',
            pt: 'env(safe-area-inset-top)',
          }}
        >
          <Toolbar
            sx={{
              minHeight: 62,
              justifyContent: 'space-between',
              width: '100%',
              maxWidth: 'lg',
              mx: 'auto',
              px: { xs: 2, sm: 3 },
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '12px',
                  bgcolor: alpha(theme.palette.primary.main, isLight ? 0.12 : 0.18),
                  border: `1px solid ${alpha(theme.palette.primary.main, isLight ? 0.26 : 0.36)}`,
                  boxShadow: isLight
                    ? 'inset 0 1px 0 rgba(255, 255, 255, 0.7)'
                    : 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {pageHeader.icon}
              </Box>
              <Typography
                variant="h5"
                noWrap
                sx={{
                  fontWeight: 800,
                  letterSpacing: '-0.028em',
                  fontSize: { xs: '1.375rem', sm: '1.5rem' },
                }}
              >
                {pageHeader.title}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
              {!isOnline && (
                <Chip
                  size="small"
                  color="warning"
                  icon={<CloudOffIcon sx={{ fontSize: 15 }} />}
                  label="Offline"
                  sx={{ fontWeight: 600 }}
                />
              )}

              {canInstall && (
                <Button
                  size="small"
                  startIcon={<DownloadRoundedIcon sx={{ fontSize: 17 }} />}
                  onClick={handleInstallClick}
                  sx={{
                    height: 40,
                    px: 1.75,
                    borderRadius: 999,
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'text.primary',
                    background: theme.glass.controlBg,
                    backdropFilter: theme.glass.backdrop,
                    WebkitBackdropFilter: theme.glass.backdrop,
                    border: theme.glass.border,
                    boxShadow: theme.glass.shadow,
                    '&:hover': {
                      background: isLight
                        ? 'rgba(255, 255, 255, 0.92)'
                        : 'rgba(38, 48, 62, 0.8)',
                    },
                  }}
                >
                  Install
                </Button>
              )}

              {authReady && !user && (
                <Tooltip title="Sign in with Google">
                  <IconButton
                    onClick={signInWithGoogle}
                    disabled={signingIn}
                    aria-label="Sign in with Google"
                    sx={{
                      width: 40,
                      height: 40,
                      minWidth: 40,
                      minHeight: 40,
                      borderRadius: '50%',
                      color: 'text.primary',
                      background: theme.glass.controlBg,
                      backdropFilter: theme.glass.backdrop,
                      WebkitBackdropFilter: theme.glass.backdrop,
                      border: theme.glass.border,
                      boxShadow: theme.glass.shadow,
                      '&:hover': {
                        background: isLight
                          ? 'rgba(255, 255, 255, 0.92)'
                          : 'rgba(38, 48, 62, 0.8)',
                      },
                    }}
                  >
                    {signingIn ? (
                      <CircularProgress size={17} color="inherit" />
                    ) : (
                      <PersonOutlineRoundedIcon sx={{ fontSize: 20 }} />
                    )}
                  </IconButton>
                </Tooltip>
              )}

              {user && (
                <Tooltip title="Account & Cloud Sync">
                  <IconButton
                    onClick={(e) => setAccountAnchor(e.currentTarget)}
                    aria-label="Account and cloud sync menu"
                    sx={{
                      position: 'relative',
                      width: 40,
                      height: 40,
                      minWidth: 40,
                      minHeight: 40,
                      p: 0.35,
                      borderRadius: '50%',
                      background: theme.glass.controlBg,
                      backdropFilter: theme.glass.backdrop,
                      WebkitBackdropFilter: theme.glass.backdrop,
                      border: theme.glass.border,
                      boxShadow: theme.glass.shadow,
                    }}
                  >
                    <Avatar
                      src={user.photoURL ?? undefined}
                      alt={user.displayName ?? 'Account'}
                      sx={{
                        width: 30,
                        height: 30,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                      }}
                    >
                      {(user.displayName || user.email || 'W')[0].toUpperCase()}
                    </Avatar>
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 2,
                        right: 2,
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        bgcolor: isOnline ? 'success.main' : 'warning.main',
                        border: `1.5px solid ${theme.palette.background.default}`,
                      }}
                    />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          </Toolbar>
        </AppBar>

        <Container
          component="main"
          maxWidth="lg"
          sx={{
            flex: 1,
            minWidth: 0,
            pt: { xs: 1.25, md: 2.5 },
            pb: 'calc(96px + env(safe-area-inset-bottom))',
            px: { xs: 2, sm: 3 },
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Outlet />
        </Container>

        <Box
          component="nav"
          aria-label="Primary navigation"
          sx={{
            position: 'fixed',
            bottom: 'calc(14px + env(safe-area-inset-bottom))',
            left: 16,
            right: 16,
            zIndex: theme.zIndex.appBar,
            pointerEvents: 'none',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              pointerEvents: 'auto',
              width: '100%',
              maxWidth: 356,
              borderRadius: 9999,
              overflow: 'hidden',
              px: 0.75,
              background: theme.glass.cardBg,
              backdropFilter: 'blur(26px) saturate(180%)',
              WebkitBackdropFilter: 'blur(26px) saturate(180%)',
              border: theme.glass.border,
              boxShadow: isLight
                ? '0 14px 36px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.92)'
                : '0 16px 40px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
            }}
          >
            <BottomNavigation
              showLabels
              value={currentTab === -1 ? 0 : currentTab}
              onChange={(_, newValue: number) => {
                navigate(NAV_ITEMS[newValue].path);
              }}
            >
              {NAV_ITEMS.map((item) => (
                <BottomNavigationAction
                  key={item.path}
                  label={item.label}
                  icon={item.icon}
                />
              ))}
            </BottomNavigation>
          </Paper>
        </Box>

        <Menu
          anchorEl={accountAnchor}
          open={Boolean(accountAnchor)}
          onClose={() => setAccountAnchor(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{
            paper: {
              sx: { mt: 1, minWidth: 236, borderRadius: '20px' },
            },
          }}
        >
          {user && (
            <Box sx={{ px: 2, py: 1.25 }}>
              <Typography variant="subtitle2" fontWeight={700} noWrap>
                {user.displayName || 'Wayfarer Account'}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                {user.email}
              </Typography>
              <Chip
                size="small"
                color="success"
                variant="outlined"
                icon={<CloudDoneOutlinedIcon sx={{ fontSize: 14 }} />}
                label="Cloud Sync Active"
                sx={{ mt: 1, fontWeight: 600 }}
              />
            </Box>
          )}
          <Divider />
          {unmigratedLocalCount > 0 && (
            <MenuItem onClick={handleMigrateClick} disabled={syncing}>
              <ListItemIcon>
                <CloudUploadOutlinedIcon fontSize="small" color="primary" />
              </ListItemIcon>
              Upload {unmigratedLocalCount} Local {unmigratedLocalCount === 1 ? 'Trip' : 'Trips'}
            </MenuItem>
          )}
          <MenuItem onClick={handleSignOutClick}>
            <ListItemIcon>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            Sign out
          </MenuItem>
        </Menu>

        <Dialog
          open={migrationPromptOpen}
          onClose={dismissMigrationPrompt}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle sx={{ fontWeight: 700 }}>Sync Local Trips to Cloud?</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              You have <strong>{unmigratedLocalCount}</strong>{' '}
              {unmigratedLocalCount === 1 ? 'trip' : 'trips'} saved locally on this device. Would you
              like to upload {unmigratedLocalCount === 1 ? 'it' : 'them'} to{' '}
              <strong>{user?.email}</strong> so your trips sync across devices?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
            <Button onClick={dismissMigrationPrompt} color="inherit" disabled={syncing}>
              Skip
            </Button>
            <Button
              variant="contained"
              startIcon={
                syncing ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <CloudUploadOutlinedIcon />
                )
              }
              onClick={handleMigrateClick}
              disabled={syncing}
            >
              Upload &amp; Sync
            </Button>
          </DialogActions>
        </Dialog>

        <IosInstallHelpDialog
          open={iosGuideOpen}
          onClose={() => setIosGuideOpen(false)}
        />

        <Snackbar
          open={Boolean(syncToast)}
          autoHideDuration={4000}
          onClose={() => setSyncToast(null)}
          message={syncToast ?? ''}
          sx={{ bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 28 } }}
        />

        <Snackbar
          open={Boolean(authError)}
          autoHideDuration={5000}
          onClose={clearAuthError}
          sx={{ bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 28 } }}
        >
          <Alert severity="error" onClose={clearAuthError} sx={{ borderRadius: '16px' }}>
            {authError}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
};
