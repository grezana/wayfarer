import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  BottomNavigation,
  BottomNavigationAction,
  Button,
  Chip,
  Container,
  Paper,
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
import {
  IosInstallHelpDialog,
  PwaUpdatePrompt,
  usePwaInstall,
} from './PwaPrompts';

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

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide') {
      setIosGuideOpen(true);
    }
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

      <IosInstallHelpDialog
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
      />
    </Box>
  );
};
