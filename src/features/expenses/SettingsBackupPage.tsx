import React, { useEffect, useRef, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import {
  ChevronDown,
  Download,
  History,
  Table2,
  Upload,
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, useTrips } from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import { fetchAllCloudData } from '../../firebase/syncService';
import {
  exportExpensesCSV,
  exportWayfarerBackupJSON,
  importWayfarerBackupJSON,
} from './dataTransfer';
import { GlassButton, GlassCard, GlassDialog } from '../../components/glass';
import { SettingsSplitLayout } from './SettingsMasterColumn';

export const SettingsBackupContent: React.FC = () => {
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
    <div className="flex flex-col gap-4 min-w-0">
      {errorMessage && (
        <Alert
          severity="error"
          onClose={() => setErrorMessage(null)}
          sx={{ borderRadius: '20px' }}
        >
          {errorMessage}
        </Alert>
      )}

      <div className="grid grid-cols-1 min-[1101px]:grid-cols-2 gap-4 items-start min-w-0">
        {/* JSON Full Backup Card */}
        <GlassCard padding="lg" className="flex flex-col gap-4 min-w-0">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent-tint)',
                color: 'var(--tm-accent)',
              }}
            >
              <History size={18} strokeWidth={2} />
            </span>
            <h2
              className="text-[17px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
              style={{ fontFamily: 'var(--tm-font-heading)' }}
            >
              JSON Full Backup
            </h2>
          </div>

          <p className="text-[13px] text-[var(--tm-text-secondary)] leading-relaxed">
            Download a complete snapshot of your trips, places, notes, documents, checklists, and expenses, or restore from a previous backup.
          </p>

          {counts && (
            <div className="tm-glass-surface rounded-[16px] px-3.5 py-2.5 text-[12px] font-bold text-[var(--tm-text)] tabular-nums">
              {counts.tripCount} {counts.tripCount === 1 ? 'trip' : 'trips'} ·{' '}
              {counts.placeCount} {counts.placeCount === 1 ? 'stop' : 'stops'} ·{' '}
              {counts.expenseCount} {counts.expenseCount === 1 ? 'expense' : 'expenses'}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <GlassButton
              variant="primary"
              fullWidth
              startIcon={<Download size={16} strokeWidth={2} />}
              onClick={handleExportJSON}
            >
              Export JSON
            </GlassButton>

            <GlassButton
              variant="glass"
              fullWidth
              startIcon={<Upload size={16} strokeWidth={2} />}
              onClick={() => fileInputRef.current?.click()}
            >
              Import JSON
            </GlassButton>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChosen}
            className="hidden"
          />
        </GlassCard>

        {/* CSV Expense Export Card */}
        <GlassCard padding="lg" className="flex flex-col gap-4 min-w-0">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent-tint)',
                color: 'var(--tm-accent)',
              }}
            >
              <Table2 size={18} strokeWidth={2} />
            </span>
            <h2
              className="text-[17px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
              style={{ fontFamily: 'var(--tm-font-heading)' }}
            >
              CSV Expense Export
            </h2>
          </div>

          <p className="text-[13px] text-[var(--tm-text-secondary)] leading-relaxed">
            Export expenses with original and converted currencies for Excel or Google Sheets.
          </p>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="csv-trip-scope-select"
              className="tm-label text-[var(--tm-text-secondary)] px-1"
            >
              Trip Scope
            </label>
            <div className="tm-glass-surface rounded-[18px] px-3.5 min-h-[48px] flex items-center relative">
              <select
                id="csv-trip-scope-select"
                value={selectedCsvTripId}
                onChange={(e) => setSelectedCsvTripId(e.target.value)}
                className="w-full appearance-none bg-transparent text-[14px] font-semibold text-[var(--tm-text)] pr-7 outline-none cursor-pointer truncate"
              >
                <option value="all" className="bg-[var(--tm-surface)] text-[var(--tm-text)]">
                  All Trips
                </option>
                {trips.map((trip) => (
                  <option
                    key={trip.id}
                    value={String(trip.id)}
                    className="bg-[var(--tm-surface)] text-[var(--tm-text)]"
                  >
                    {trip.name} ({trip.currency})
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                strokeWidth={2}
                className="pointer-events-none absolute right-3.5 text-[var(--tm-text-secondary)]"
              />
            </div>
          </div>

          <GlassButton
            variant="glass"
            fullWidth
            startIcon={<Download size={16} strokeWidth={2} />}
            onClick={handleExportCSV}
            disabled={(counts?.expenseCount ?? 0) === 0}
          >
            Download Expenses CSV
          </GlassButton>
        </GlassCard>
      </div>

      {/* Restore JSON Backup GlassDialog */}
      <GlassDialog
        open={Boolean(pendingFile)}
        onClose={() => setPendingFile(null)}
        title="Restore JSON Backup"
        subtitle={pendingFile ? `Selected file: ${pendingFile.name}` : undefined}
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2 w-full">
            <GlassButton variant="glass" onClick={() => setPendingFile(null)}>
              Cancel
            </GlassButton>
            <GlassButton
              variant="danger"
              onClick={() => handleConfirmImport('replace')}
            >
              Replace All
            </GlassButton>
            <GlassButton
              variant="primary"
              onClick={() => handleConfirmImport('merge')}
            >
              Merge Data
            </GlassButton>
          </div>
        }
      >
        <p className="text-[14px] text-[var(--tm-text-secondary)] leading-relaxed py-2">
          Choose whether to <strong className="text-[var(--tm-text)]">Merge</strong> matching records into your existing trips or{' '}
          <strong className="text-[var(--tm-text)]">Replace All</strong> data with this backup.
        </p>
      </GlassDialog>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        sx={{ bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 28 } }}
      />
    </div>
  );
};

export const SettingsBackupPage: React.FC = () => (
  <SettingsSplitLayout activeSection="backup">
    <SettingsBackupContent />
  </SettingsSplitLayout>
);
