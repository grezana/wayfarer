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
  ListItemIcon,
  Menu,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Toolbar,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import ExploreIcon from '@mui/icons-material/Explore';
import MapIcon from '@mui/icons-material/Map';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TuneIcon from '@mui/icons-material/Tune';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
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
  { label: 'Trips', path: '/trips', icon: <ExploreIcon /> },
  { label: 'Map', path: '/map', icon: <MapIcon /> },
  { label: 'Budget', path: '/budget', icon: <AccountBalanceWalletIcon /> },
  { label: 'Settings', path: '/settings', icon: <TuneIcon /> },
];

function getPageHeader(pathname: string): { title: string; icon: React.ReactElement } {
  if (pathname.startsWith('/trips/')) {
    return { title: 'Itinerary', icon: <FormatListNumberedIcon fontSize="small" /> };
  }
  if (pathname.startsWith('/map')) {
    return { title: 'Map', icon: <MapIcon fontSize="small" /> };
  }
  if (pathname.startsWith('/budget')) {
    return { title: 'Budget', icon: <AccountBalanceWalletIcon fontSize="small" /> };
  }
  if (pathname.startsWith('/settings')) {
    return { title: 'Settings', icon: <TuneIcon fontSize="small" /> };
  }
  return { title: 'Trips', icon: <ExploreIcon fontSize="small" /> };
}

export const AppLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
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
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        bgcolor: 'background.default',
        overflowX: 'clip',
      }}
    >
      <PwaUpdatePrompt />

      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: alpha(theme.palette.background.default, 0.78),
          backdropFilter: 'blur(18px) saturate(160%)',
          WebkitBackdropFilter: 'blur(18px) saturate(160%)',
          borderBottom: `1px solid ${theme.palette.divider}`,
          color: 'text.primary',
          pt: 'env(safe-area-inset-top)',
        }}
      >
        <Toolbar
          sx={{
            minHeight: 56,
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
                width: 34,
                height: 34,
                borderRadius: '10px',
                bgcolor: alpha(theme.palette.primary.main, 0.14),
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
              variant="h6"
              noWrap
              sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}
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
                variant="outlined"
                startIcon={<InstallMobileIcon fontSize="small" />}
                onClick={handleInstallClick}
                sx={{ py: 0.4, px: 1.5, fontSize: '0.78rem' }}
              >
                Install
              </Button>
            )}

            {authReady && !user && (
              <Button
                size="small"
                variant="outlined"
                startIcon={
                  signingIn ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <AccountCircleOutlinedIcon fontSize="small" />
                  )
                }
                onClick={signInWithGoogle}
                disabled={signingIn}
                sx={{ py: 0.4, px: 1.5, fontSize: '0.78rem', fontWeight: 600 }}
              >
                Sign in
              </Button>
            )}

            {user && (
              <Button
                size="small"
                variant="outlined"
                onClick={(e) => setAccountAnchor(e.currentTarget)}
                aria-label="Account and cloud sync menu"
                sx={{
                  py: 0.35,
                  px: { xs: 0.75, sm: 1.25 },
                  minWidth: 0,
                  gap: 0.75,
                  borderColor: 'divider',
                  color: 'text.primary',
                }}
              >
                <Avatar
                  src={user.photoURL ?? undefined}
                  alt={user.displayName ?? 'Account'}
                  sx={{ width: 26, height: 26, fontSize: '0.75rem', fontWeight: 700 }}
                >
                  {(user.displayName || user.email || 'W')[0].toUpperCase()}
                </Avatar>
                <Stack
                  direction="row"
                  spacing={0.5}
                  alignItems="center"
                  sx={{ display: { xs: 'none', sm: 'flex' } }}
                >
                  <CloudDoneOutlinedIcon sx={{ fontSize: 15, color: 'success.main' }} />
                  <Typography variant="caption" fontWeight={700}>
                    Synced
                  </Typography>
                </Stack>
              </Button>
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
          pt: { xs: 2, md: 3 },
          pb: 'calc(104px + env(safe-area-inset-bottom))',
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
            maxWidth: 440,
            borderRadius: 9999,
            overflow: 'hidden',
            px: 0.75,
            bgcolor:
              theme.palette.mode === 'light'
                ? alpha(theme.palette.background.paper, 0.72)
                : alpha(theme.palette.background.paper, 0.66),
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
            border: `1px solid ${
              theme.palette.mode === 'light'
                ? 'rgba(255, 255, 255, 0.75)'
                : 'rgba(255, 255, 255, 0.14)'
            }`,
            boxShadow:
              theme.palette.mode === 'light'
                ? '0 10px 32px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                : '0 14px 36px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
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
            sx: { mt: 1, minWidth: 230, borderRadius: '16px' },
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
        PaperProps={{ sx: { borderRadius: '24px', bgcolor: 'background.default' } }}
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
        sx={{ bottom: { xs: 'calc(92px + env(safe-area-inset-bottom))', md: 28 } }}
      />

      <Snackbar
        open={Boolean(authError)}
        autoHideDuration={5000}
        onClose={clearAuthError}
        sx={{ bottom: { xs: 'calc(92px + env(safe-area-inset-bottom))', md: 28 } }}
      >
        <Alert severity="error" onClose={clearAuthError} sx={{ borderRadius: '14px' }}>
          {authError}
        </Alert>
      </Snackbar>
    </Box>
  );
};
