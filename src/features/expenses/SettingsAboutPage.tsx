import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import SystemUpdateRoundedIcon from '@mui/icons-material/SystemUpdateRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { IosInstallHelpDialog, usePwaInstall, usePwaUpdate } from '../../components/PwaPrompts';
import { useAuth } from '../../firebase/AuthContext';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

export const SettingsAboutPage: React.FC = () => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const { user } = useAuth();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const {
    needRefresh,
    checkingUpdate,
    updateStatus,
    lastCheckedAt,
    checkForUpdate,
    updateServiceWorker,
  } = usePwaUpdate();

  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  const handleInstallApp = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide') {
      setIosGuideOpen(true);
    }
  };

  const infoRows = [
    { label: 'Version', value: `v${APP_VERSION}` },
    {
      label: 'App Mode',
      value: isInstalled ? 'Installed App (PWA)' : 'Web Browser',
    },
    {
      label: 'Data Sync',
      value: user ? `Cloud Sync (${user.email ?? 'Google'})` : 'Local Device (IndexedDB)',
    },
    {
      label: 'Maps Provider',
      value: 'Google Maps Platform',
    },
  ];

  const updateAvailable = needRefresh || updateStatus === 'available';

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
        gap: 2,
        alignItems: 'start',
      }}
    >
      {/* App Information Card */}
      <Card sx={{ borderRadius: '26px' }}>
        <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
          <Stack direction="row" spacing={1.75} alignItems="center" sx={{ mb: 2 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '18px',
                overflow: 'hidden',
                bgcolor: '#FFFFFF',
                border: isLight
                  ? '1px solid rgba(15, 23, 42, 0.08)'
                  : '1px solid rgba(255, 255, 255, 0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Box
                component="img"
                src="/pwa-192x192.svg"
                alt="Tripmate app icon"
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                Tripmate
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35, lineHeight: 1.4 }}>
                Personal trip planner, itinerary map &amp; multi-currency budget tracker.
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 1 }} />

          <Stack divider={<Divider />}>
            {infoRows.map((row) => (
              <Box
                key={row.label}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  py: 1.35,
                }}
              >
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  {row.label}
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={700}
                  noWrap
                  sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}
                >
                  {row.value}
                </Typography>
              </Box>
            ))}
          </Stack>

          {canInstall && (
            <Button
              variant="outlined"
              fullWidth
              startIcon={<DownloadRoundedIcon />}
              onClick={handleInstallApp}
              sx={{ mt: 1.5 }}
            >
              Install Tripmate on Device
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Version & Software Update Card */}
      <Card sx={{ borderRadius: '26px' }}>
        <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15, mb: 1.25 }}>
            <SystemUpdateRoundedIcon color="primary" fontSize="small" />
            <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem' }}>
              Software Update
            </Typography>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.5 }}>
            Current installed version is{' '}
            <Box component="strong" sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.primary' }}>
              v{APP_VERSION}
            </Box>
            . Check for the latest updates and offline cache improvements.
          </Typography>

          {updateAvailable && (
            <Alert severity="info" sx={{ mb: 2, borderRadius: '16px' }}>
              A newer version of Tripmate is ready to install.
            </Alert>
          )}

          {!updateAvailable && updateStatus === 'up-to-date' && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.85,
                mb: 2,
                color: 'success.main',
              }}
            >
              <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18 }} />
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                You&apos;re up to date (v{APP_VERSION})
              </Typography>
            </Box>
          )}

          {updateStatus === 'error' && (
            <Alert severity="warning" sx={{ mb: 2, borderRadius: '16px' }}>
              Unable to reach the server right now. Check your connection and try again.
            </Alert>
          )}

          <Stack spacing={1.25}>
            {updateAvailable ? (
              <Button
                variant="contained"
                fullWidth
                startIcon={<SystemUpdateRoundedIcon />}
                onClick={() => updateServiceWorker(true)}
                sx={{ py: 1.25 }}
              >
                Update &amp; Reload Now
              </Button>
            ) : (
              <Button
                variant="contained"
                fullWidth
                startIcon={
                  checkingUpdate ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <RefreshRoundedIcon />
                  )
                }
                onClick={checkForUpdate}
                disabled={checkingUpdate}
                sx={{ py: 1.25 }}
              >
                {checkingUpdate ? 'Checking for Updates...' : 'Check for Update'}
              </Button>
            )}

            {lastCheckedAt && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  textAlign: 'center',
                  display: 'block',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                Last checked:{' '}
                {lastCheckedAt.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>

      <IosInstallHelpDialog
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
      />
    </Box>
  );
};
