import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  History,
  Table2,
  Upload,
  X,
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
import {
  EL01Button,
  EL05Card,
  EL08IconButton,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
  GlassSelect,
} from '../../components/glass';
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

  useEffect(() => {
    if (
      selectedCsvTripId !== 'all' &&
      !trips.some((t) => String(t.id) === selectedCsvTripId)
    ) {
      setSelectedCsvTripId('all');
    }
  }, [selectedCsvTripId, trips]);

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
        <div
          role="alert"
          className="glass rounded-[var(--r-tile)] p-3.5 flex items-center gap-3"
        >
          <EL14IconTile
            style={{ background: 'var(--danger)', color: '#FFFFFF' }}
          >
            <AlertCircle size={18} strokeWidth={2} />
          </EL14IconTile>
          <p className="min-w-0 flex-1 text-[13px] font-medium text-[var(--t)] leading-snug">
            {errorMessage}
          </p>
          <EL08IconButton
            variant="ghost"
            aria-label="Dismiss error"
            onClick={() => setErrorMessage(null)}
          >
            <X size={16} strokeWidth={2} />
          </EL08IconButton>
        </div>
      )}

      <div className="grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0">
        {/* JSON Full Backup Card (EL-05) */}
        <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
          <div className="flex items-center gap-3">
            <EL14IconTile>
              <History size={18} strokeWidth={2} />
            </EL14IconTile>
            <h2 className="section text-[var(--t)]">
              JSON Full Backup
            </h2>
          </div>

          <p className="text-[13px] text-[var(--t2)] leading-relaxed">
            Download a complete snapshot of your trips, places, notes, documents, checklists, and expenses, or restore from a previous backup.
          </p>

          {counts && (
            <div className="glass rounded-[var(--r-tile)] px-4 py-3 text-[13px] font-bold text-[var(--t)] tabular-nums">
              {counts.tripCount} {counts.tripCount === 1 ? 'trip' : 'trips'} ·{' '}
              {counts.placeCount} {counts.placeCount === 1 ? 'stop' : 'stops'} ·{' '}
              {counts.expenseCount} {counts.expenseCount === 1 ? 'expense' : 'expenses'}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <EL01Button
              variant="primary"
              fullWidth
              startIcon={<Download size={16} strokeWidth={2} />}
              onClick={handleExportJSON}
            >
              Export JSON
            </EL01Button>

            <EL01Button
              variant="glass"
              fullWidth
              startIcon={<Upload size={16} strokeWidth={2} />}
              onClick={() => fileInputRef.current?.click()}
            >
              Import JSON
            </EL01Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChosen}
            className="hidden"
          />
        </EL05Card>

        {/* CSV Expense Export Card (EL-05) */}
        <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
          <div className="flex items-center gap-3">
            <EL14IconTile>
              <Table2 size={18} strokeWidth={2} />
            </EL14IconTile>
            <h2 className="section text-[var(--t)]">
              CSV Expense Export
            </h2>
          </div>

          <p className="text-[13px] text-[var(--t2)] leading-relaxed">
            Export expenses with original and converted currencies for Excel or Google Sheets.
          </p>

          <GlassSelect
            variant="field"
            id="csv-trip-scope-select"
            label="Trip Scope"
            value={selectedCsvTripId}
            onChange={setSelectedCsvTripId}
            options={[
              { value: 'all', label: 'All Trips' },
              ...trips.map((trip) => ({
                value: String(trip.id),
                label: `${trip.name} (${trip.currency})`,
              })),
            ]}
            menuMaxWidth={280}
          />

          <EL01Button
            variant="glass"
            fullWidth
            startIcon={<Download size={16} strokeWidth={2} />}
            onClick={handleExportCSV}
            disabled={(counts?.expenseCount ?? 0) === 0}
          >
            Download Expenses CSV
          </EL01Button>
        </EL05Card>
      </div>

      {/* Restore JSON Backup (EL-15 GlassDialog) */}
      <EL15GlassDialog
        open={Boolean(pendingFile)}
        onClose={() => setPendingFile(null)}
        title="Restore JSON Backup"
        subtitle={pendingFile ? `Selected file: ${pendingFile.name}` : undefined}
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2 w-full">
            <EL01Button variant="glass" onClick={() => setPendingFile(null)}>
              Cancel
            </EL01Button>
            <EL01Button
              variant="danger"
              onClick={() => handleConfirmImport('replace')}
            >
              Replace All
            </EL01Button>
            <EL01Button
              variant="primary"
              onClick={() => handleConfirmImport('merge')}
            >
              Merge Data
            </EL01Button>
          </div>
        }
      >
        <p className="text-[14px] text-[var(--t2)] leading-relaxed py-2">
          Choose whether to <strong className="text-[var(--t)]">Merge</strong> matching records into your existing trips or{' '}
          <strong className="text-[var(--t)]">Replace All</strong> data with this backup.
        </p>
      </EL15GlassDialog>

      <EL16Toast
        open={Boolean(toastMessage)}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        autoHideDuration={3500}
      />
    </div>
  );
};

export const SettingsBackupPage: React.FC = () => (
  <SettingsSplitLayout activeSection="backup">
    <SettingsBackupContent />
  </SettingsSplitLayout>
);
