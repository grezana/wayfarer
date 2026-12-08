import React, { useEffect, useRef, useState } from 'react';
import { Plus, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import type { Trip } from '../../db';
import { formatCurrency } from '../trips/tripCovers';
import { DEFAULT_SGD_RATES } from '../expenses/expenseCategories';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import { GlassButton, GlassDialog, GlassInput } from '../../components/glass';

interface ExchangeRatesDialogProps {
  open: boolean;
  trip: Trip;
  usedCurrencies: string[];
  onClose: () => void;
  onSaveRates: (rates: Record<string, number>) => Promise<void>;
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
  const [rows, setRows] = useState<RateRow[]>([]);
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [newCurrency, setNewCurrency] = useState('');
  const [newRate, setNewRate] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingCodeRowId, setEditingCodeRowId] = useState<string | null>(null);

  const nextRowId = useRef(1);
  const baseCurrency = (trip.currency || 'SGD').toUpperCase();

  useEffect(() => {
    if (!open) return;
    const seen = new Set<string>();
    const initialRows: RateRow[] = [];

    Object.entries(trip.exchangeRates ?? {}).forEach(([rawCode, val]) => {
      const code = rawCode.trim().toUpperCase();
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
      const code = rawCode.trim().toUpperCase();
      if (code && code !== baseCurrency && !seen.has(code)) {
        seen.add(code);
        initialRows.push({
          id: `row-${nextRowId.current++}`,
          code,
          rate:
            baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
              ? String(DEFAULT_SGD_RATES[code])
              : '',
        });
      }
    });

    setRows(initialRows);
    setAddPanelOpen(initialRows.length === 0);
    setNewCurrency('');
    setNewRate('');
    setEditingCodeRowId(null);
  }, [open, trip, usedCurrencies, baseCurrency]);

  const existingCodes = rows
    .map((r) => r.code.trim().toUpperCase())
    .filter(Boolean);

  const handleNewCurrencyChange = (nextCode: string) => {
    setNewCurrency(nextCode);
    const upper = nextCode.trim().toUpperCase();
    if (baseCurrency === 'SGD' && DEFAULT_SGD_RATES[upper] && !newRate) {
      setNewRate(String(DEFAULT_SGD_RATES[upper]));
    }
  };

  const handleAddCurrency = () => {
    const code = newCurrency.trim().toUpperCase();
    if (!code || code === baseCurrency) return;
    if (rows.some((r) => r.code.trim().toUpperCase() === code)) return;

    const fallbackRate =
      newRate.trim() ||
      (baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
        ? String(DEFAULT_SGD_RATES[code])
        : '');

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
  };

  const handleAutoFillSgdDefaults = () => {
    setRows((prev) => {
      if (prev.length === 0) {
        return ['JPY', 'USD', 'MYR'].map((code) => ({
          id: `row-${nextRowId.current++}`,
          code,
          rate: String(DEFAULT_SGD_RATES[code]),
        }));
      }
      return prev.map((row) => {
        const upper = row.code.trim().toUpperCase();
        if (DEFAULT_SGD_RATES[upper]) {
          return { ...row, rate: String(DEFAULT_SGD_RATES[upper]) };
        }
        return row;
      });
    });
    setAddPanelOpen(false);
  };

  const handleUpdateRow = (id: string, patch: Partial<RateRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (editingCodeRowId === id) {
      setEditingCodeRowId(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsed: Record<string, number> = {};
      rows.forEach((row) => {
        const code = row.code.trim().toUpperCase();
        const num = Number(row.rate);
        if (code && code !== baseCurrency && Number.isFinite(num) && num > 0) {
          parsed[code] = num;
        }
      });

      const pendingCode = newCurrency.trim().toUpperCase();
      const pendingNum = Number(newRate);
      if (
        pendingCode &&
        pendingCode !== baseCurrency &&
        Number.isFinite(pendingNum) &&
        pendingNum > 0
      ) {
        parsed[pendingCode] = pendingNum;
      }

      await onSaveRates(parsed);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const pendingCode = newCurrency.trim().toUpperCase();
  const canAddCurrency =
    pendingCode.length > 0 &&
    pendingCode !== baseCurrency &&
    !existingCodes.includes(pendingCode);

  const formId = 'fx-rates-form';

  return (
    <GlassDialog
      open={open}
      onClose={onClose}
      maxWidth={460}
      title={
        <span className="inline-flex items-center gap-2">
          <RefreshCw size={19} strokeWidth={2} className="text-[var(--tm-accent)]" />
          <span>FX Rates</span>
        </span>
      }
      subtitle={`Set manual exchange rates for ${trip.name}. Expenses convert to ${baseCurrency}, the trip currency.`}
      footer={
        <div className="grid grid-cols-2 gap-3 w-full">
          <GlassButton variant="glass" fullWidth onClick={onClose}>
            Cancel
          </GlassButton>
          <GlassButton
            variant="primary"
            type="submit"
            form={formId}
            fullWidth
            loading={saving}
          >
            Save
          </GlassButton>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSave} className="flex flex-col gap-3 py-1">
        {rows.map((row) => {
          const code = row.code.trim().toUpperCase();
          const isDuplicate =
            Boolean(code) &&
            rows.filter((r) => r.code.trim().toUpperCase() === code).length > 1;
          const placeholder =
            baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
              ? String(DEFAULT_SGD_RATES[code])
              : 'Rate';
          const rateNum = Number(row.rate);
          const isEditingCode = editingCodeRowId === row.id;

          return (
            <div key={row.id} className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2.5">
                <span className="min-w-[66px] shrink-0 text-[13px] font-bold text-[var(--tm-text-secondary)] tabular-nums">
                  1 {baseCurrency} =
                </span>

                <div className="flex-1 min-w-0">
                  <GlassInput
                    type="number"
                    placeholder={placeholder}
                    value={row.rate}
                    onChange={(e) => handleUpdateRow(row.id, { rate: e.target.value })}
                    min={0.000001}
                    step="any"
                    inputMode="decimal"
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
                  className="shrink-0 min-w-[68px] h-11 px-3.5 rounded-full border border-[var(--tm-accent)] bg-[var(--tm-accent-tint)] text-[var(--tm-accent)] text-[13px] font-bold tracking-wide hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {code || 'CODE'}
                </button>
              </div>

              {isDuplicate && (
                <p className="text-[12px] font-semibold text-rose-700 dark:text-rose-300 pl-[76px]">
                  Duplicate currency code ({code})
                </p>
              )}

              {isEditingCode && (
                <div className="tm-glass-surface rounded-[20px] p-3 flex flex-col gap-2.5">
                  <div className="flex items-end gap-2">
                    <GlassCurrencyField
                      label="Currency code"
                      placeholder="Code"
                      value={row.code}
                      onChange={(nextCode) => handleUpdateRow(row.id, { code: nextCode })}
                      excludeCodes={[baseCurrency]}
                      compact
                      className="flex-1 min-w-0"
                    />
                    <GlassButton
                      variant="danger"
                      size="sm"
                      startIcon={<Trash2 size={15} strokeWidth={2} />}
                      onClick={() => handleRemoveRow(row.id)}
                    >
                      Remove
                    </GlassButton>
                  </div>
                  {code && Number.isFinite(rateNum) && rateNum > 0 && (
                    <span className="text-[12px] font-medium text-[var(--tm-text-secondary)] tabular-nums">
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
            className="mt-1 min-h-[46px] w-full rounded-[18px] border border-dashed border-[var(--tm-accent-tint-border)] bg-[var(--tm-glass-fill)] text-[var(--tm-accent)] text-[14px] font-bold flex items-center justify-center gap-2 hover:bg-[var(--tm-accent-tint)] transition-colors cursor-pointer"
          >
            <Plus size={17} strokeWidth={2} />
            <span>Add currency</span>
          </button>
        ) : (
          <div className="tm-glass-surface rounded-[22px] p-3.5 flex flex-col gap-3 mt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="tm-label text-[var(--tm-text-secondary)]">
                New Currency
              </span>
              {baseCurrency === 'SGD' && (
                <button
                  type="button"
                  onClick={handleAutoFillSgdDefaults}
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[var(--tm-accent)] hover:underline cursor-pointer"
                >
                  <Sparkles size={13} strokeWidth={2} />
                  <span>Fill 1 SGD defaults</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-[104px_minmax(0,1fr)_auto] items-end gap-2">
              <GlassCurrencyField
                label="Code"
                placeholder="VND"
                value={newCurrency}
                onChange={handleNewCurrencyChange}
                excludeCodes={[baseCurrency, ...existingCodes]}
                compact
              />
              <GlassInput
                label={`1 ${baseCurrency} =`}
                type="number"
                placeholder="Rate"
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                min={0.000001}
                step="any"
                inputMode="decimal"
              />
              <GlassButton
                variant="primary"
                size="sm"
                disabled={!canAddCurrency}
                onClick={handleAddCurrency}
              >
                Add
              </GlassButton>
            </div>
          </div>
        )}
      </form>
    </GlassDialog>
  );
};
