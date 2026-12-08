import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { NewTrip, Trip } from '../../db';
import { COVER_PRESETS } from './tripCovers';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import { GlassButton, GlassDialog, GlassInput } from '../../components/glass';

interface TripFormDialogProps {
  open: boolean;
  initialTrip?: Trip | null;
  onClose: () => void;
  onSave: (data: NewTrip, existingId?: number) => Promise<void>;
}

const getTodayISO = () => new Date().toISOString().split('T')[0];

const getPlusDaysISO = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

export const TripFormDialog: React.FC<TripFormDialogProps> = ({
  open,
  initialTrip,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState(getTodayISO());
  const [endDate, setEndDate] = useState(getPlusDaysISO(4));
  const [currency, setCurrency] = useState('SGD');
  const [budget, setBudget] = useState('1500');
  const [cover, setCover] = useState(COVER_PRESETS[0].id);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialTrip) {
      setName(initialTrip.name);
      setDestination(initialTrip.destination);
      setStartDate(initialTrip.startDate);
      setEndDate(initialTrip.endDate);
      setCurrency(initialTrip.currency);
      setBudget(String(initialTrip.budget));
      setCover(initialTrip.cover ?? COVER_PRESETS[0].id);
    } else {
      setName('');
      setDestination('');
      setStartDate(getTodayISO());
      setEndDate(getPlusDaysISO(4));
      setCurrency('SGD');
      setBudget('1500');
      setCover(COVER_PRESETS[0].id);
    }
  }, [open, initialTrip]);

  const normalizedCurrency = currency.trim().toUpperCase() || 'SGD';

  const dateInvalid = Boolean(startDate && endDate && endDate < startDate);
  const isFormValid =
    name.trim().length > 0 &&
    destination.trim().length > 0 &&
    Boolean(startDate) &&
    Boolean(endDate) &&
    !dateInvalid &&
    currency.trim().length > 0 &&
    Number(budget) >= 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || submitting) return;

    setSubmitting(true);
    try {
      await onSave(
        {
          name: name.trim(),
          destination: destination.trim(),
          startDate,
          endDate,
          currency: normalizedCurrency,
          budget: Number(budget) || 0,
          cover,
        },
        initialTrip?.id
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const formId = 'trip-form-dialog';

  return (
    <GlassDialog
      open={open}
      onClose={onClose}
      title={initialTrip ? 'Edit Trip' : 'Plan a New Trip'}
      footer={
        <GlassButton
          variant="primary"
          type="submit"
          form={formId}
          fullWidth
          disabled={!isFormValid}
          loading={submitting}
        >
          {initialTrip ? 'Save Changes' : 'Create Trip'}
        </GlassButton>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4 py-1">
        {/* 6 Card Theme Swatches */}
        <div className="flex flex-col gap-2">
          <span className="tm-label text-[var(--tm-text-secondary)] px-1">
            Card Theme
          </span>
          <div className="flex items-center gap-2.5 flex-wrap">
            {COVER_PRESETS.map((preset) => {
              const selected = cover === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setCover(preset.id)}
                  aria-label={preset.label}
                  aria-pressed={selected}
                  style={{ background: preset.gradient }}
                  className={[
                    'w-11 h-11 rounded-[14px] flex items-center justify-center transition-transform duration-150 cursor-pointer',
                    selected
                      ? 'ring-2 ring-[var(--tm-accent)] ring-offset-2 ring-offset-transparent scale-105'
                      : 'opacity-85 hover:opacity-100',
                  ].join(' ')}
                >
                  {selected && <Check size={19} strokeWidth={2.5} className="text-white" />}
                </button>
              );
            })}
          </div>
        </div>

        <GlassInput
          label="Trip Name"
          placeholder="e.g., Kyoto Autumn Escape"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <GlassInput
          label="Destination"
          placeholder="e.g., Kyoto & Osaka, Japan"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <GlassInput
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => {
              const nextStart = e.target.value;
              setStartDate(nextStart);
              if (endDate && nextStart > endDate) {
                setEndDate(nextStart);
              }
            }}
            required
          />
          <GlassInput
            label="End Date"
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            error={dateInvalid}
            helperText={dateInvalid ? 'Must be on or after start date' : undefined}
            required
          />
        </div>

        <div className="grid grid-cols-[118px_minmax(0,1fr)] gap-3 items-start">
          <GlassCurrencyField
            value={currency}
            onChange={setCurrency}
            extraCodes={initialTrip ? Object.keys(initialTrip.exchangeRates ?? {}) : []}
          />

          <GlassInput
            label="Total Budget"
            type="number"
            min={0}
            step="any"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="tabular-nums font-bold"
          />
        </div>
      </form>
    </GlassDialog>
  );
};
