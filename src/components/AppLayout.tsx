import React, { useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  AppBar,
  Avatar,
  Box,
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
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import {
  IosInstallHelpDialog,
  PwaUpdatePrompt,
  PwaUpdateProvider,
  usePwaInstall,
} from './PwaPrompts';
import { useAuth } from '../firebase/AuthContext';

const NAV_ITEMS = [
  { label: 'Trips', path: '/trips', icon: <ExploreOutlinedIcon /> },
  { label: 'Map', path: '/map', icon: <MapOutlinedIcon /> },
  { label: 'Budget', path: '/budget', icon: <AccountBalanceWalletOutlinedIcon /> },
  { label: 'Settings', path: '/settings', icon: <SettingsOutlinedIcon /> },
];

function getFallbackBackPath(pathname: string): string | null {
  if (pathname.startsWith('/settings/')) {
    return '/settings';
  }
  if (pathname.startsWith('/trips/')) {
    return '/trips';
  }
  if (
    pathname.startsWith('/map') ||
    pathname.startsWith('/budget') ||
    pathname.startsWith('/settings')
  ) {
    return '/trips';
  }
  return null;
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

  const pillTrackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startSlot: number;
    hasDragged: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [isDraggingPill, setIsDraggingPill] = useState(false);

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
  const activeTabIndex = currentTab === -1 ? 0 : currentTab;
  const pillPosition = dragIndex ?? activeTabIndex;
  const isTripDetail = /^\/trips\/[^/]+/.test(location.pathname);

  const handlePillPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const track = pillTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const touchedSlot = Math.max(
      0,
      Math.min(
        NAV_ITEMS.length - 1,
        Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * NAV_ITEMS.length)
      )
    );
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startSlot: touchedSlot,
      hasDragged: false,
    };
  };

  const handlePillPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const track = pillTrackRef.current;
    if (!state || !track || state.pointerId !== e.pointerId) return;
    const deltaX = e.clientX - state.startX;
    if (!state.hasDragged && Math.abs(deltaX) > 6) {
      state.hasDragged = true;
      setIsDraggingPill(true);
      try {
        track.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
    if (state.hasDragged) {
      const rect = track.getBoundingClientRect();
      const colWidth = Math.max(1, rect.width / NAV_ITEMS.length);
      const nextPos = Math.max(
        0,
        Math.min(NAV_ITEMS.length - 1, state.startSlot + deltaX / colWidth)
      );
      setDragIndex(nextPos);
    }
  };

  const finishPillDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const state = dragStateRef.current;
    const track = pillTrackRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    if (state.hasDragged) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);

      if (track) {
        try {
          if (track.hasPointerCapture(e.pointerId)) {
            track.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore release failures
        }
      }

      if (!cancelled && track) {
        const rect = track.getBoundingClientRect();
        const colWidth = Math.max(1, rect.width / NAV_ITEMS.length);
        const deltaX = e.clientX - state.startX;
        const rawPos = Math.max(
          0,
          Math.min(NAV_ITEMS.length - 1, state.startSlot + deltaX / colWidth)
        );
        let targetIdx = Math.round(rawPos);
        if (targetIdx === state.startSlot && Math.abs(deltaX) > 22) {
          targetIdx = Math.max(
            0,
            Math.min(NAV_ITEMS.length - 1, state.startSlot + (deltaX > 0 ? 1 : -1))
          );
        }
        navigate(NAV_ITEMS[targetIdx].path);
      }
    }

    dragStateRef.current = null;
    setDragIndex(null);
    setIsDraggingPill(false);
  };

  const fallbackBackPath = getFallbackBackPath(location.pathname);

  const handleBack = () => {
    if (!fallbackBackPath) return;
    if (location.pathname.startsWith('/settings/')) {
      navigate('/settings');
      return;
    }
    const historyIdx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof historyIdx === 'number' && historyIdx > 0) {
      navigate(-1);
    } else {
      navigate(fallbackBackPath);
    }
  };

  return (
    <PwaUpdateProvider>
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
          position={isTripDetail ? 'fixed' : 'sticky'}
          elevation={0}
          sx={{
            top: 0,
            left: 0,
            right: 0,
            bgcolor: 'transparent',
            backgroundImage: 'none',
            borderBottom: 'none',
            boxShadow: 'none',
            color: isTripDetail && !isLight ? '#FFFFFF' : 'text.primary',
            pt: 'env(safe-area-inset-top)',
            overflow: 'visible',
          }}
        >
          {/* Multi-layer progressive blurred translucent backdrop blended with top UI & status bar */}
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: isTripDetail ? -12 : -24,
              pointerEvents: 'none',
              zIndex: 0,
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                backdropFilter: isTripDetail
                  ? 'blur(10px) saturate(140%)'
                  : 'blur(16px) saturate(175%)',
                WebkitBackdropFilter: isTripDetail
                  ? 'blur(10px) saturate(140%)'
                  : 'blur(16px) saturate(175%)',
                maskImage: isTripDetail
                  ? 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0) 100%)'
                  : 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 44%, rgba(0,0,0,0.42) 76%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage: isTripDetail
                  ? 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0) 100%)'
                  : 'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 44%, rgba(0,0,0,0.42) 76%, rgba(0,0,0,0) 100%)',
              }}
            />
            {!isTripDetail && (
              <>
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    backdropFilter: 'blur(30px) saturate(190%)',
                    WebkitBackdropFilter: 'blur(30px) saturate(190%)',
                    maskImage:
                      'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.78) 32%, rgba(0,0,0,0.16) 64%, rgba(0,0,0,0) 88%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.78) 32%, rgba(0,0,0,0.16) 64%, rgba(0,0,0,0) 88%)',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background: `linear-gradient(to bottom, ${alpha(
                      theme.palette.background.default,
                      isLight ? 0.58 : 0.62
                    )} 0%, ${alpha(
                      theme.palette.background.default,
                      isLight ? 0.24 : 0.26
                    )} 54%, ${alpha(theme.palette.background.default, 0)} 100%)`,
                  }}
                />
              </>
            )}
          </Box>

          <Toolbar
            sx={{
              position: 'relative',
              zIndex: 1,
              minHeight: 62,
              justifyContent: 'space-between',
              width: '100%',
              maxWidth: 'lg',
              mx: 'auto',
              px: { xs: 2, sm: 3 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 42 }}>
              {fallbackBackPath ? (
                <Tooltip title="Back">
                  <IconButton
                    onClick={handleBack}
                    aria-label="Back"
                    sx={{
                      width: 42,
                      height: 42,
                      minWidth: 42,
                      minHeight: 42,
                      borderRadius: '50%',
                      color: 'text.primary',
                      background: isLight
                        ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.84) 0%, rgba(255, 255, 255, 0.50) 100%)'
                        : 'linear-gradient(145deg, rgba(46, 58, 74, 0.74) 0%, rgba(22, 30, 40, 0.48) 100%)',
                      backdropFilter: 'blur(24px) saturate(190%)',
                      WebkitBackdropFilter: 'blur(24px) saturate(190%)',
                      border: isLight
                        ? '1px solid rgba(255, 255, 255, 0.90)'
                        : '1px solid rgba(255, 255, 255, 0.22)',
                      boxShadow: isLight
                        ? '0 8px 24px rgba(15, 23, 42, 0.10), inset 0 1.5px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(15, 23, 42, 0.04)'
                        : '0 10px 26px rgba(0, 0, 0, 0.48), inset 0 1.5px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(0, 0, 0, 0.24)',
                      flexShrink: 0,
                      transition:
                        'transform 0.16s ease, background 0.2s ease, box-shadow 0.2s ease',
                      '&:hover': {
                        transform: 'scale(1.04)',
                        background: isLight
                          ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.68) 100%)'
                          : 'linear-gradient(145deg, rgba(58, 72, 92, 0.84) 0%, rgba(30, 40, 52, 0.64) 100%)',
                      },
                      '&:active': {
                        transform: 'scale(0.94)',
                      },
                    }}
                  >
                    <ArrowBackIosNewRoundedIcon sx={{ fontSize: 16, ml: '-1px' }} />
                  </IconButton>
                </Tooltip>
              ) : (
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
                    <ExploreOutlinedIcon fontSize="small" />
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
                    Trips
                  </Typography>
                </Stack>
              )}
            </Box>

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
                    backdropFilter: theme.glass.menuBackdrop,
                    WebkitBackdropFilter: theme.glass.menuBackdrop,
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
                      backdropFilter: theme.glass.menuBackdrop,
                      WebkitBackdropFilter: theme.glass.menuBackdrop,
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
                      backdropFilter: theme.glass.menuBackdrop,
                      WebkitBackdropFilter: theme.glass.menuBackdrop,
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
                      {(user.displayName || user.email || 'T')[0].toUpperCase()}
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
            pt: isTripDetail ? 0 : { xs: 1.25, md: 2.5 },
            pb: 'calc(96px + env(safe-area-inset-bottom))',
            px: { xs: 2, sm: 3 },
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Outlet />
        </Container>

        {/* Bottom progressive blurred liquid glass curtain behind floating pilled nav */}
        <Box
          aria-hidden
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: 'calc(112px + env(safe-area-inset-bottom))',
            zIndex: theme.zIndex.appBar - 1,
            pointerEvents: 'none',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backdropFilter: 'blur(16px) saturate(175%)',
              WebkitBackdropFilter: 'blur(16px) saturate(175%)',
              maskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.4) 74%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 42%, rgba(0,0,0,0.4) 74%, rgba(0,0,0,0) 100%)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backdropFilter: 'blur(30px) saturate(195%)',
              WebkitBackdropFilter: 'blur(30px) saturate(195%)',
              maskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.78) 30%, rgba(0,0,0,0.16) 62%, rgba(0,0,0,0) 86%)',
              WebkitMaskImage:
                'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.78) 30%, rgba(0,0,0,0.16) 62%, rgba(0,0,0,0) 86%)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(to top, ${alpha(
                theme.palette.background.default,
                isLight ? 0.82 : 0.84
              )} 0%, ${alpha(
                theme.palette.background.default,
                isLight ? 0.42 : 0.44
              )} 52%, ${alpha(theme.palette.background.default, 0)} 100%)`,
            }}
          />
        </Box>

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
              px: 0.5,
              background: theme.glass.pillTrackBg,
              backdropFilter: theme.glass.menuBackdrop,
              WebkitBackdropFilter: theme.glass.menuBackdrop,
              border: theme.glass.border,
              boxShadow: isLight
                ? '0 16px 42px rgba(15, 23, 42, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.96), inset 0 -1px 0 rgba(15, 23, 42, 0.04)'
                : '0 18px 44px rgba(0, 0, 0, 0.62), inset 0 1.5px 0 rgba(255, 255, 255, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.3)',
            }}
          >
            <Box
              ref={pillTrackRef}
              onPointerDown={handlePillPointerDown}
              onPointerMove={handlePillPointerMove}
              onPointerUp={(e) => finishPillDrag(e, false)}
              onPointerCancel={(e) => finishPillDrag(e, true)}
              sx={{
                position: 'relative',
                display: 'grid',
                gridTemplateColumns: `repeat(${NAV_ITEMS.length}, minmax(0, 1fr))`,
                alignItems: 'center',
                height: 62,
                touchAction: 'pan-y',
                userSelect: 'none',
                WebkitUserSelect: 'none',
              }}
            >
              {/* Animated progressive liquid-glass active pill lens */}
              <Box
                aria-hidden
                sx={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: `${100 / NAV_ITEMS.length}%`,
                  pointerEvents: 'none',
                  zIndex: 1,
                  transform: `translate3d(${pillPosition * 100}%, 0, 0)`,
                  transition: isDraggingPill
                    ? 'none'
                    : 'transform 0.42s cubic-bezier(0.22, 1.24, 0.36, 1)',
                  willChange: 'transform',
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    height: 'calc(100% - 10px)',
                    mx: '3px',
                    my: '5px',
                    borderRadius: 9999,
                    overflow: 'hidden',
                    background: isLight
                      ? `linear-gradient(150deg, rgba(255, 255, 255, 0.88) 0%, ${alpha(
                          theme.palette.primary.main,
                          0.16
                        )} 52%, ${alpha(theme.palette.primary.main, 0.24)} 100%)`
                      : `linear-gradient(150deg, rgba(255, 255, 255, 0.20) 0%, ${alpha(
                          theme.palette.primary.main,
                          0.26
                        )} 48%, ${alpha(theme.palette.primary.main, 0.34)} 100%)`,
                    backdropFilter: isDraggingPill
                      ? 'blur(26px) saturate(230%) contrast(1.06)'
                      : 'blur(20px) saturate(210%)',
                    WebkitBackdropFilter: isDraggingPill
                      ? 'blur(26px) saturate(230%) contrast(1.06)'
                      : 'blur(20px) saturate(210%)',
                    border: `1px solid ${alpha(
                      theme.palette.primary.main,
                      isLight ? 0.34 : 0.46
                    )}`,
                    boxShadow: isDraggingPill
                      ? `${theme.glass.pillActiveShadow}, 0 8px 24px ${alpha(
                          theme.palette.primary.main,
                          isLight ? 0.26 : 0.38
                        )}, inset 0 1.5px 0 rgba(255, 255, 255, ${
                          isLight ? 0.96 : 0.42
                        }), inset 0 -1.5px 0 rgba(0, 0, 0, ${isLight ? 0.06 : 0.32})`
                      : `${theme.glass.pillActiveShadow}, inset 0 1.5px 0 rgba(255, 255, 255, ${
                          isLight ? 0.92 : 0.34
                        }), inset 0 -1px 0 rgba(0, 0, 0, ${isLight ? 0.04 : 0.28})`,
                    transform: isDraggingPill ? 'scale(1.06, 0.94)' : 'scale(1, 1)',
                    transition:
                      'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, backdrop-filter 0.22s ease',
                  }}
                >
                  {/* Progressive inner liquid refraction sheen */}
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 'inherit',
                      background: isLight
                        ? 'radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.90) 0%, rgba(255, 255, 255, 0.22) 48%, rgba(255, 255, 255, 0) 76%)'
                        : 'radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.30) 0%, rgba(255, 255, 255, 0.07) 48%, rgba(255, 255, 255, 0) 76%)',
                      pointerEvents: 'none',
                    }}
                  />
                </Box>
              </Box>

              {NAV_ITEMS.map((item, idx) => {
                const proximity = Math.max(0, 1 - Math.abs(pillPosition - idx));
                const isSelected = proximity > 0.5;
                const isCurrentRoute = idx === activeTabIndex;
                return (
                  <Box
                    key={item.path}
                    component="button"
                    type="button"
                    aria-label={item.label}
                    aria-current={isCurrentRoute ? 'page' : undefined}
                    onClick={() => {
                      if (suppressClickRef.current) return;
                      navigate(item.path);
                    }}
                    sx={{
                      position: 'relative',
                      zIndex: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '2px',
                      height: '100%',
                      minHeight: 48,
                      minWidth: 0,
                      p: 0,
                      border: 'none',
                      bgcolor: 'transparent',
                      cursor: 'pointer',
                      outline: 'none',
                      borderRadius: 9999,
                      WebkitTapHighlightColor: 'transparent',
                      color: isSelected
                        ? theme.glass.pillActiveColor
                        : theme.palette.text.secondary,
                      transition: 'color 0.2s ease',
                      '&:focus-visible': {
                        boxShadow: `inset 0 0 0 2px ${alpha(theme.palette.primary.main, 0.7)}`,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: `scale(${(1 + proximity * 0.09).toFixed(3)})`,
                        transition: isDraggingPill
                          ? 'none'
                          : 'transform 0.28s cubic-bezier(0.22, 1.24, 0.36, 1)',
                        '& svg': {
                          fontSize: 21,
                        },
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Typography
                      component="span"
                      sx={{
                        fontSize: '0.665rem',
                        lineHeight: 1.15,
                        letterSpacing: '0.01em',
                        fontWeight: isSelected ? 700 : 500,
                        color: 'inherit',
                        userSelect: 'none',
                      }}
                    >
                      {item.label}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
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
                {user.displayName || 'Tripmate Account'}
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
    </PwaUpdateProvider>
  );
};
