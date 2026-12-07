import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import TableChartIcon from '@mui/icons-material/TableChart';
import SettingsBackupRestoreIcon from '@mui/icons-material/SettingsBackupRestore';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, useTrips } from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import { fetchAllCloudData } from '../../firebase/syncService';
import {
  exportExpensesCSV,
  exportWayfarerBackupJSON,
  importWayfarerBackupJSON,
} from './dataTransfer';

export const SettingsBackupPage: React.FC = () => {
  const { trips } = useTrips();
  const { user } = useAuth();

  const localCounts = useLiveQuery(async () => {
    const [tripCount, placeCount, expenseCount] = await Promise.all([
      db.trips.count(),
      db.places.count(),
      db.expenses.count(),
    ]);
    return { tripCount, placeCount, expenseCount };
  }, []);

  const [cloudCounts, setCloudCounts] = useState<{
    tripCount: number;
    placeCount: number;
    expenseCount: number;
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
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
        {/* JSON Full Backup Card */}
        <Card sx={{ borderRadius: '26px' }}>
          <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.1, mb: 0.75 }}>
              <SettingsBackupRestoreIcon color="primary" fontSize="small" />
              <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem' }}>
                JSON Full Backup
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25, lineHeight: 1.5 }}>
              Download a complete snapshot of your trips, places, notes, documents, checklists, and expenses, or restore from a previous backup.
            </Typography>

            {counts && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  display: 'block',
                  mb: 2,
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {counts.tripCount} {counts.tripCount === 1 ? 'trip' : 'trips'} ·{' '}
                {counts.placeCount} {counts.placeCount === 1 ? 'stop' : 'stops'} ·{' '}
                {counts.expenseCount} {counts.expenseCount === 1 ? 'expense' : 'expenses'}
              </Typography>
            )}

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

        {/* CSV Expense Export Card */}
        <Card sx={{ borderRadius: '26px' }}>
          <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.1, mb: 0.75 }}>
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
            Choose whether to <strong>Merge</strong> matching records into your existing trips or{' '}
            <strong>Replace All</strong> data with this backup.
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
