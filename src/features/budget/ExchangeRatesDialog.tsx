import React, { useEffect, useRef, useState } from 'react';
import { Lock, Plus, RefreshCw, Sparkles, Trash2, Wifi } from 'lucide-react';
import type { Trip } from '../../db';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import { formatCurrency } from '../trips/tripCovers';
import {
  getEffectiveExchangeRatesForTarget,
  getQuickStarterCurrencyCodes,
  getReferenceRate,
  normalizeCurrencyCode,
} from '../expenses/expenseCategories';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import { EL01Button, EL02Chip, EL03Input, EL15GlassDialog } from '../../components/glass';
import {
  fetchLiveFxRatesWithOfflineCache,
  formatRatesAsOfLabel,
  getTripFxLockMeta,
  useFxCacheState,
  type FxRateSource,
} from './fxCache';

interface ExchangeRatesDialogProps {
  open: boolean;
  trip: Trip;
  usedCurrencies: string[];
  onClose: () => void;
  onSaveRates: (
    rates: Record<string, number>,
    baseCurrency: string,
    meta?: { asOf: number; source: FxRateSource }
  ) => Promise<void>;
}

interface RateRow {
  id: string;
  code: string;
  rate: string;
}

export const ExchangeRatesDialog: React.FC<ExchangeRatesDialogProps> = ({
  open,
  trip,
  usedCurrencies,
  onClose,
  onSaveRates,
}) => {
  const { defaultCurrency } = useCurrencyPreference();
  const fxCache = useFxCacheState();
  const [rows, setRows] = useState<RateRow[]>([]);
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [newCurrency, setNewCurrency] = useState('');
  const [newRate, setNewRate] = useState('');
  const [saving, setSaving] = useState(false);
  const [fetchingLive, setFetchingLive] = useState(false);
  const [editingCodeRowId, setEditingCodeRowId] = useState<string | null>(null);
  const [rateAsOf, setRateAsOf] = useState<number | null>(null);
  const [rateSource, setRateSource] = useState<FxRateSource>('saved');
  const [usedOfflineCache, setUsedOfflineCache] = useState(false);
  const [fetchNote, setFetchNote] = useState<string | null>(null);

  const nextRowId = useRef(1);
  const baseCurrency = normalizeCurrencyCode(defaultCurrency || trip.currency, 'SGD');
  const tripFxMeta = getTripFxLockMeta(fxCache, trip);
  const cachedBaseRates = fxCache.byBase[baseCurrency];

  useEffect(() => {
    if (!open) return;
    const seen = new Set<string>();
    const initialRows: RateRow[] = [];
    const effectiveRates = getEffectiveExchangeRatesForTarget(trip, baseCurrency);

    Object.entries(effectiveRates).forEach(([rawCode, val]) => {
      const code = normalizeCurrencyCode(rawCode, '');
      if (code && code !== baseCurrency && !seen.has(code)) {
        seen.add(code);
        initialRows.push({
          id: `row-${nextRowId.current++}`,
          code,
          rate: String(val),
        });
      }
    });

    usedCurrencies.forEach((rawCode) => {
      const code = normalizeCurrencyCode(rawCode, '');
      if (code && code !== baseCurrency && !seen.has(code)) {
        seen.add(code);
        const cachedRate = cachedBaseRates?.rates?.[code];
        const refRate = cachedRate ?? getReferenceRate(baseCurrency, code);
        initialRows.push({
          id: `row-${nextRowId.current++}`,
          code,
          rate: refRate !== null ? String(refRate) : '',
        });
      }
    });

    const initialAsOf =
      tripFxMeta?.asOf ??
      cachedBaseRates?.asOf ??
      (Object.keys(effectiveRates).length > 0 ? trip.updatedAt : null);

    setRows(initialRows);
    setAddPanelOpen(initialRows.length === 0);
    setNewCurrency('');
    setNewRate('');
    setEditingCodeRowId(null);
    setRateAsOf(initialAsOf);
    setRateSource(tripFxMeta?.source ?? cachedBaseRates?.source ?? 'saved');
    setUsedOfflineCache(false);
    setFetchNote(null);
    setFetchingLive(false);
  }, [open, trip, usedCurrencies, baseCurrency]);

  const existingCodes = rows
    .map((r) => r.code.trim().toUpperCase())
    .filter(Boolean);

  const handleNewCurrencyChange = (nextCode: string) => {
    setNewCurrency(nextCode);
    const upper = normalizeCurrencyCode(nextCode, '');
    const cachedRate = upper ? cachedBaseRates?.rates?.[upper] : undefined;
    const refRate = cachedRate ?? (upper ? getReferenceRate(baseCurrency, upper) : null);
    if (refRate !== null && !newRate) {
      setNewRate(String(refRate));
    }
  };

  const handleAddCurrency = () => {
    const code = normalizeCurrencyCode(newCurrency, '');
    if (!code || code === baseCurrency) return;
    if (rows.some((r) => r.code.trim().toUpperCase() === code)) return;

    const cachedRate = cachedBaseRates?.rates?.[code];
    const refRate = cachedRate ?? getReferenceRate(baseCurrency, code);
    const fallbackRate =
      newRate.trim() || (refRate !== null ? String(refRate) : '');

    setRows((prev) => [
      ...prev,
      {
        id: `row-${nextRowId.current++}`,
        code,
        rate: fallbackRate,
      },
    ]);
    setNewCurrency('');
    setNewRate('');
    setAddPanelOpen(false);
    setRateAsOf(Date.now());
    setRateSource('saved');
    setUsedOfflineCache(false);
  };

  const handleAutoFillDefaults = () => {
    setRows((prev) => {
      if (prev.length === 0) {
        return getQuickStarterCurrencyCodes(baseCurrency).map((code) => ({
          id: `row-${nextRowId.current++}`,
          code,
          rate: String(cachedBaseRates?.rates?.[code] ?? getReferenceRate(baseCurrency, code) ?? 1),
        }));
      }
      return prev.map((row) => {
        const upper = normalizeCurrencyCode(row.code, '');
        const refRate = upper
          ? (cachedBaseRates?.rates?.[upper] ?? getReferenceRate(baseCurrency, upper))
          : null;
        if (refRate !== null) {
          return { ...row, rate: String(refRate) };
        }
        return row;
      });
    });
    setAddPanelOpen(false);
    setRateAsOf(cachedBaseRates?.asOf ?? Date.now());
    setRateSource(cachedBaseRates?.source ?? 'reference');
    setUsedOfflineCache(Boolean(cachedBaseRates));
  };

  const handleFetchLiveRates = async () => {
    if (fetchingLive) return;
    setFetchingLive(true);
    setFetchNote(null);
    try {
      const result = await fetchLiveFxRatesWithOfflineCache(baseCurrency);
      setRows((prev) => {
        const targetCodes =
          prev.length > 0
            ? prev.map((row) => normalizeCurrencyCode(row.code, '')).filter(Boolean)
            : Array.from(
                new Set([
                  ...usedCurrencies.map((c) => normalizeCurrencyCode(c, '')),
                  ...getQuickStarterCurrencyCodes(baseCurrency),
                ])
              ).filter((c) => c && c !== baseCurrency);

        if (prev.length === 0) {
          return targetCodes.map((code) => ({
            id: `row-${nextRowId.current++}`,
            code,
            rate: String(result.rates[code] ?? getReferenceRate(baseCurrency, code) ?? 1),
          }));
        }

        return prev.map((row) => {
          const upper = normalizeCurrencyCode(row.code, '');
          const nextVal = upper ? result.rates[upper] : undefined;
          if (nextVal !== undefined && nextVal > 0) {
            return { ...row, rate: String(nextVal) };
          }
          return row;
        });
      });

      setAddPanelOpen(false);
      setRateAsOf(result.asOf);
      setRateSource(result.source);
      setUsedOfflineCache(result.fromCache);
      setFetchNote(
        result.fromCache
          ? `Offline cache applied (${formatRatesAsOfLabel(result.asOf)}). Save to lock for this trip.`
          : 'Live FX rates loaded & cached offline. Save to lock for this trip.'
      );
    } finally {
      setFetchingLive(false);
    }
  };

  const handleUpdateRow = (id: string, patch: Partial<RateRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    if ('rate' in patch) {
      setRateAsOf(Date.now());
      setRateSource('saved');
      setUsedOfflineCache(false);
    }
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (editingCodeRowId === id) {
      setEditingCodeRowId(null);
    }
  };

  const isValidPositiveRate = (raw: string) => {
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 && num <= 1_000_000_000;
  };

  const duplicateCodes = new Set<string>();
  const codeCounts = new Map<string, number>();
  rows.forEach((r) => {
    const code = normalizeCurrencyCode(r.code, '');
    if (!code) return;
    codeCounts.set(code, (codeCounts.get(code) ?? 0) + 1);
  });
  codeCounts.forEach((count, code) => {
    if (count > 1) duplicateCodes.add(code);
  });

  const hasInvalidRows = rows.some((r) => {
    const code = normalizeCurrencyCode(r.code, '');
    if (!code || code === baseCurrency) return true;
    const trimmedRate = r.rate.trim();
    if (trimmedRate !== '' && !isValidPositiveRate(trimmedRate)) return true;
    return false;
  });

  const pendingCode = normalizeCurrencyCode(newCurrency, '');
  const pendingRateTrimmed = newRate.trim();
  const pendingRateValid =
    pendingRateTrimmed === '' || isValidPositiveRate(pendingRateTrimmed);
  const pendingRowConflict =
    pendingCode.length > 0 &&
    (pendingCode === baseCurrency ||
      existingCodes.includes(pendingCode) ||
      !pendingRateValid);

  const hasInvalidForm =
    duplicateCodes.size > 0 || hasInvalidRows || pendingRowConflict;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || hasInvalidForm) return;
    setSaving(true);
    try {
      const parsed: Record<string, number> = {};
      rows.forEach((row) => {
        const code = normalizeCurrencyCode(row.code, '');
        const num = Number(row.rate);
        if (code && code !== baseCurrency && isValidPositiveRate(row.rate)) {
          parsed[code] = num;
        }
      });

      if (
        pendingCode &&
        pendingCode !== baseCurrency &&
        isValidPositiveRate(newRate)
      ) {
        parsed[pendingCode] = Number(newRate);
      }

      await onSaveRates(parsed, baseCurrency, {
        asOf: rateAsOf ?? Date.now(),
        source: rateSource,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const canAddCurrency =
    pendingCode.length > 0 &&
    pendingCode !== baseCurrency &&
    !existingCodes.includes(pendingCode) &&
    pendingRateValid;

  const formId = 'fx-rates-form';
  const hasOfflineCache = usedOfflineCache || Boolean(cachedBaseRates);

  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      maxWidth={460}
      title={
        <span className="inline-flex items-center gap-2">
          <RefreshCw size={19} strokeWidth={2} className="text-[var(--accent)]" />
          <span>FX Rates</span>
        </span>
      }
      subtitle={`Per-trip locked rates for ${trip.name}. Defined as 1 ${baseCurrency} = other currency.`}
      footer={
        <div className="grid grid-cols-2 gap-3 w-full">
          <EL01Button variant="glass" fullWidth onClick={onClose}>
            Cancel
          </EL01Button>
          <EL01Button
            variant="primary"
            type="submit"
            form={formId}
            fullWidth
            disabled={hasInvalidForm}
            loading={saving}
          >
            Save & Lock
          </EL01Button>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSave} className="flex flex-col gap-3 py-1">
        <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3 py-2.5 flex items-center justify-between gap-2.5 flex-wrap">
          <div className="min-w-0 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[var(--ct)]">
                <Lock size={12} strokeWidth={2.2} className="text-[var(--accent)] shrink-0" />
                <span>Rates as of {formatRatesAsOfLabel(rateAsOf)}</span>
              </span>
              {hasOfflineCache && (
                <EL02Chip
                  tone="neutral"
                  className="!bg-[var(--field)] !h-[22px] !px-2 !text-[10.5px]"
                  label="Offline cached"
                />
              )}
            </div>
            {fetchNote && (
              <span className="text-[11px] font-medium text-[var(--ct2)] leading-snug">
                {fetchNote}
              </span>
            )}
          </div>

          <EL01Button
            variant="tinted"
            size="sm"
            loading={fetchingLive}
            startIcon={<Wifi size={13} strokeWidth={2} />}
            onClick={() => void handleFetchLiveRates()}
          >
            Refresh live
          </EL01Button>
        </div>
        {rows.map((row) => {
          const code = normalizeCurrencyCode(row.code, '');
          const isDuplicate = Boolean(code) && duplicateCodes.has(code);
          const isSameAsBase = code === baseCurrency;
          const refPlaceholder = code ? getReferenceRate(baseCurrency, code) : null;
          const placeholder = refPlaceholder !== null ? String(refPlaceholder) : 'Rate';
          const trimmedRate = row.rate.trim();
          const rateInvalid = trimmedRate !== '' && !isValidPositiveRate(trimmedRate);
          const rateNum = Number(row.rate);
          const isEditingCode = editingCodeRowId === row.id;
          const otherCodes = existingCodes.filter((c) => c !== code);

          return (
            <div key={row.id} className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2.5">
                <span className="min-w-[66px] shrink-0 text-[13px] font-bold text-[var(--ct2)] tabular-nums">
                  1 {baseCurrency} =
                </span>

                <div className="flex-1 min-w-0">
                  <EL03Input
                    type="number"
                    placeholder={placeholder}
                    value={row.rate}
                    onChange={(e) => handleUpdateRow(row.id, { rate: e.target.value })}
                    min={0.000001}
                    max={1000000000}
                    step="any"
                    inputMode="decimal"
                    error={rateInvalid}
                    aria-label={`Exchange rate for 1 ${baseCurrency} in ${code || 'currency'}`}
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setEditingCodeRowId((prev) => (prev === row.id ? null : row.id))
                  }
                  aria-expanded={isEditingCode}
                  aria-label={`Edit or remove ${code || 'currency'}`}
                  style={{ boxShadow: 'inset 0 0 0 1px var(--accent)' }}
                  className="shrink-0 min-w-[68px] h-[var(--h-btn)] px-3.5 rounded-[var(--r-pill)] bg-[var(--surface)] text-[var(--accent)] text-[13px] font-bold tracking-wide hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {code || 'CODE'}
                </button>
              </div>

              {(isDuplicate || isSameAsBase || !code || rateInvalid) && (
                <p
                  className="text-[12px] font-semibold pl-[76px]"
                  style={{ color: 'var(--danger)' }}
                >
                  {!code
                    ? 'Enter a currency code or remove this row'
                    : isSameAsBase
                      ? `Cannot set a rate for base currency (${baseCurrency})`
                      : isDuplicate
                        ? `Duplicate currency code (${code})`
                        : 'Enter a positive exchange rate'}
                </p>
              )}

              {isEditingCode && (
                <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-3 flex flex-col gap-2.5">
                  <div className="flex items-end gap-2">
                    <GlassCurrencyField
                      label="Currency code"
                      placeholder="Code"
                      value={row.code}
                      onChange={(nextCode) => handleUpdateRow(row.id, { code: nextCode })}
                      excludeCodes={[baseCurrency, ...otherCodes]}
                      compact
                      className="flex-1 min-w-0"
                    />
                    <EL01Button
                      variant="danger"
                      size="sm"
                      className="!px-3.5 shrink-0"
                      startIcon={<Trash2 size={15} strokeWidth={2} />}
                      onClick={() => handleRemoveRow(row.id)}
                    >
                      Remove
                    </EL01Button>
                  </div>
                  {code && Number.isFinite(rateNum) && rateNum > 0 && (
                    <span className="caption font-medium tabular-nums">
                      100 {code} ≈ {formatCurrency(100 / rateNum, baseCurrency)}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {!addPanelOpen ? (
          <button
            type="button"
            onClick={() => setAddPanelOpen(true)}
            className="mt-1 min-h-[var(--h-btn)] w-full rounded-[var(--r-field)] border border-dashed border-[var(--divider)] bg-[var(--surface)] text-[var(--accent)] text-[14px] font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus size={17} strokeWidth={2} />
            <span>Add currency</span>
          </button>
        ) : (
          <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-3.5 flex flex-col gap-3 mt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="caption font-bold uppercase tracking-wide">
                New Currency
              </span>
              <button
                type="button"
                onClick={handleAutoFillDefaults}
                className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
              >
                <Sparkles size={13} strokeWidth={2} />
                <span>Fill 1 {baseCurrency} defaults</span>
              </button>
            </div>

            <div className="grid grid-cols-[92px_minmax(0,1fr)_auto] items-end gap-2">
              <GlassCurrencyField
                label="Code"
                placeholder={baseCurrency === 'VND' ? 'USD' : 'VND'}
                value={newCurrency}
                onChange={handleNewCurrencyChange}
                excludeCodes={[baseCurrency, ...existingCodes]}
                compact
              />
              <EL03Input
                compact
                label={`1 ${baseCurrency} =`}
                type="number"
                placeholder="Rate"
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                min={0.000001}
                max={1000000000}
                step="any"
                inputMode="decimal"
                error={pendingRateTrimmed !== '' && !pendingRateValid}
              />
              <EL01Button
                variant="primary"
                size="sm"
                className="!px-3.5 shrink-0"
                disabled={!canAddCurrency}
                onClick={handleAddCurrency}
              >
                Add
              </EL01Button>
            </div>
          </div>
        )}
      </form>
    </EL15GlassDialog>
  );
};
