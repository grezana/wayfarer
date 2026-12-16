import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Download,
  History,
  RefreshCw,
  RotateCcw,
  Table2,
  Upload,
  X,
} from 'lucide-react';
import { useAllExpenses, useAllPlaces, useTrips } from '../../db';
import {
  formatClockDatePreference,
  formatDatePreference,
  updateAutoBackupPreferences,
  useAutoBackupPreferences,
  useAutoBackupSnapshot,
  useDisplayPreferences,
  type AutoBackupFrequencyDays,
} from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import {
  downloadAutoBackupSnapshot,
  exportExpensesCSV,
  exportWayfarerBackupJSON,
  importWayfarerBackupJSON,
  restoreAutoBackupSnapshot,
  runAutoBackupSnapshot,
} from './dataTransfer';
import {
  EL01Button,
  EL04Segmented,
  EL05Card,
  EL08IconButton,
  EL10Switch,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
  GlassSelect,
} from '../../components/glass';
import { SettingsSplitLayout } from './SettingsMasterColumn';

const AUTO_BACKUP_FREQ_OPTIONS: Array<{
  value: '1' | '7' | '30';
  label: string;
}> = [
  { value: '1', label: 'Daily' },
  { value: '7', label: 'Weekly' },
  { value: '30', label: 'Monthly' },
];

export const SettingsBackupContent: React.FC = () => {
  const { trips } = useTrips();
  const { places } = useAllPlaces(trips);
  const { expenses } = useAllExpenses(trips);
  const { user } = useAuth();
  const { prefs: autoPrefs } = useAutoBackupPreferences();
  const autoSnapshot = useAutoBackupSnapshot();
  useDisplayPreferences();

  const counts = {
    tripCount: trips.length,
    placeCount: places.length,
    expenseCount: expenses.length,
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingAutoRestore, setPendingAutoRestore] = useState(false);
  const [selectedCsvTripId, setSelectedCsvTripId] = useState<string>('all');
  const [backingUpAuto, setBackingUpAuto] = useState(false);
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
      setPendingAutoRestore(false);
      setPendingFile(file);
    }
    e.target.value = '';
  };

  const handleConfirmImport = async (mode: 'merge' | 'replace') => {
    const file = pendingFile;
    const isAuto = pendingAutoRestore;
    if (!file && !isAuto) return;
    setPendingFile(null);
    setPendingAutoRestore(false);
    setErrorMessage(null);

    try {
      const result = isAuto
        ? await restoreAutoBackupSnapshot(mode, user?.uid)
        : await importWayfarerBackupJSON(file!, mode, user?.uid);
      setToastMessage(
        `Restored ${result.tripsCount} trips, ${result.placesCount} stops & ${result.expensesCount} expenses`
      );
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to restore JSON backup');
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

  const handleToggleAutoBackup = async (enabled: boolean) => {
    await updateAutoBackupPreferences({ enabled });
    if (enabled && trips.length > 0 && !autoSnapshot) {
      setBackingUpAuto(true);
      try {
        await runAutoBackupSnapshot({ force: true });
      } finally {
        setBackingUpAuto(false);
      }
    }
    setToastMessage(
      enabled ? 'Automatic local backups enabled' : 'Automatic backups paused'
    );
  };

  const handleRunAutoSnapshotNow = async () => {
    setBackingUpAuto(true);
    setErrorMessage(null);
    try {
      const snap = await runAutoBackupSnapshot({ force: true });
      if (snap) {
        setToastMessage(
          `Saved local snapshot (${snap.tripCount} ${
            snap.tripCount === 1 ? 'trip' : 'trips'
          })`
        );
      }
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to save auto-backup snapshot');
    } finally {
      setBackingUpAuto(false);
    }
  };

  const handleDownloadAutoSnapshot = async () => {
    try {
      const ok = await downloadAutoBackupSnapshot();
      if (ok) {
        setToastMessage('Downloaded latest automatic snapshot');
      } else {
        setErrorMessage('No automatic backup snapshot found yet.');
      }
    } catch (err) {
      setErrorMessage((err as Error).message || 'Failed to download snapshot');
    }
  };

  const restoreDialogOpen = Boolean(pendingFile) || pendingAutoRestore;
  const freqLabel =
    autoPrefs.frequencyDays === 1
      ? 'Daily'
      : autoPrefs.frequencyDays === 30
        ? 'Monthly'
        : 'Weekly';

  return (
    <div className="flex flex-col gap-4 min-w-0">
      {errorMessage && (
        <div
          role="alert"
          className="glass g-sec soft-shadow rounded-[var(--r-card)] p-3.5 flex items-center gap-3"
        >
          <EL14IconTile
            style={{ background: 'var(--danger)', color: '#FFFFFF' }}
          >
            <AlertCircle size={18} strokeWidth={2} />
          </EL14IconTile>
          <p className="min-w-0 flex-1 text-[13px] font-medium text-[var(--ct)] leading-snug">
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
        {/* Auto-Backup Schedule & Snapshot Card (EL-05) */}
        <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0 min-[900px]:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <EL14IconTile
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent) 18%, transparent)',
                  color: 'var(--accent)',
                }}
              >
                <Clock size={18} strokeWidth={2} />
              </EL14IconTile>
              <div className="min-w-0">
                <h2 className="label text-[var(--ct)] leading-tight">Auto-Backup</h2>
                <p className="caption mt-0.5 truncate">
                  {autoPrefs.enabled
                    ? `Enabled · ${freqLabel} local device snapshots`
                    : 'Off · Manual backups only'}
                </p>
              </div>
            </div>

            <EL10Switch
              checked={autoPrefs.enabled}
              onChange={(checked) => void handleToggleAutoBackup(checked)}
              aria-label="Enable automatic local backups"
            />
          </div>

          <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-4 items-center">
            <div className="flex flex-col gap-2">
              <span className="caption font-bold uppercase tracking-wide">
                Backup Frequency
              </span>
              <EL04Segmented
                options={AUTO_BACKUP_FREQ_OPTIONS}
                value={String(autoPrefs.frequencyDays) as '1' | '7' | '30'}
                onChange={(daysStr) => {
                  const days = Number(daysStr) as AutoBackupFrequencyDays;
                  void updateAutoBackupPreferences({ frequencyDays: days });
                  setToastMessage(
                    `Auto-backup schedule set to ${
                      days === 1 ? 'Daily' : days === 30 ? 'Monthly' : 'Weekly'
                    }`
                  );
                }}
                fullWidth
                ariaLabel="Auto-backup frequency"
              />
            </div>

            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 flex flex-col gap-1 min-w-0">
              <span className="caption font-bold uppercase tracking-wide">
                Latest Local Snapshot
              </span>
              {autoSnapshot ? (
                <>
                  <span className="text-[13px] font-bold text-[var(--ct)] tabular-nums truncate">
                    {formatDatePreference(autoSnapshot.createdAt)} ·{' '}
                    {formatClockDatePreference(new Date(autoSnapshot.createdAt))}
                  </span>
                  <span className="caption tabular-nums truncate">
                    {autoSnapshot.tripCount} {autoSnapshot.tripCount === 1 ? 'trip' : 'trips'} ·{' '}
                    {autoSnapshot.placeCount} {autoSnapshot.placeCount === 1 ? 'stop' : 'stops'} ·{' '}
                    {autoSnapshot.expenseCount} {autoSnapshot.expenseCount === 1 ? 'expense' : 'expenses'}
                  </span>
                </>
              ) : (
                <span className="text-[13px] text-[var(--ct2)]">
                  No local snapshot captured yet.
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <EL01Button
              variant="tinted"
              loading={backingUpAuto}
              startIcon={<RefreshCw size={15} strokeWidth={2} />}
              onClick={() => void handleRunAutoSnapshotNow()}
            >
              Back Up Now
            </EL01Button>

            <EL01Button
              variant="glass"
              disabled={!autoSnapshot}
              startIcon={<Download size={15} strokeWidth={2} />}
              onClick={() => void handleDownloadAutoSnapshot()}
            >
              Download Snapshot
            </EL01Button>

            <EL01Button
              variant="glass"
              disabled={!autoSnapshot}
              startIcon={<RotateCcw size={15} strokeWidth={2} />}
              onClick={() => {
                setPendingFile(null);
                setPendingAutoRestore(true);
              }}
            >
              Restore Snapshot
            </EL01Button>
          </div>
        </EL05Card>

        {/* JSON Full Backup Card (EL-05) */}
        <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
          <div className="flex items-center gap-3">
            <EL14IconTile
              style={{
                backgroundColor: 'color-mix(in srgb, var(--thm-1, #00796B) 18%, transparent)',
                color: 'var(--thm-1, #00796B)',
              }}
            >
              <History size={18} strokeWidth={2} />
            </EL14IconTile>
            <h2 className="label text-[var(--ct)]">JSON Full Backup</h2>
          </div>

          <p className="text-[13px] text-[var(--ct2)] leading-relaxed">
            Download a complete snapshot of your trips, places, notes, documents, checklists, and expenses, or restore from a previous backup.
          </p>

          {counts && (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 text-[13px] font-bold text-[var(--ct)] tabular-nums">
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
            <EL14IconTile
              style={{
                backgroundColor: 'color-mix(in srgb, var(--cat-transit, #14A39A) 18%, transparent)',
                color: 'var(--cat-transit, #14A39A)',
              }}
            >
              <Table2 size={18} strokeWidth={2} />
            </EL14IconTile>
            <h2 className="label text-[var(--ct)]">CSV Expense Export</h2>
          </div>

          <p className="text-[13px] text-[var(--ct2)] leading-relaxed">
            Export expenses with original, locked home FX, and converted currencies plus payer and split details for Excel or Google Sheets.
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
        open={restoreDialogOpen}
        onClose={() => {
          setPendingFile(null);
          setPendingAutoRestore(false);
        }}
        title="Restore JSON Backup"
        subtitle={
          pendingFile
            ? `Selected file: ${pendingFile.name}`
            : autoSnapshot
              ? `Local auto-snapshot from ${formatDatePreference(autoSnapshot.createdAt)}`
              : undefined
        }
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2 w-full">
            <EL01Button
              variant="glass"
              onClick={() => {
                setPendingFile(null);
                setPendingAutoRestore(false);
              }}
            >
              Cancel
            </EL01Button>
            <EL01Button
              variant="danger"
              onClick={() => void handleConfirmImport('replace')}
            >
              Replace All
            </EL01Button>
            <EL01Button
              variant="primary"
              onClick={() => void handleConfirmImport('merge')}
            >
              Merge Data
            </EL01Button>
          </div>
        }
      >
        <p className="text-[14px] text-[var(--ct2)] leading-relaxed py-2">
          Choose whether to <strong className="text-[var(--ct)]">Merge</strong> matching records into your existing trips or{' '}
          <strong className="text-[var(--ct)]">Replace All</strong> data with this backup.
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
