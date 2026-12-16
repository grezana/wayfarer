import React, { useEffect, useRef, useState } from 'react';
import { Check, Compass, ImagePlus, Loader2, RefreshCw } from 'lucide-react';
import type { NewTrip, Trip } from '../../db';
import {
  COVER_PRESETS,
  PICKER_COVER_PRESETS,
  fetchDestinationCoverImages,
  isCustomCoverImage,
} from './tripCovers';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import {
  EL01Button,
  EL03Input,
  EL14IconTile,
  EL15GlassDialog,
} from '../../components/glass';
import { getLocalISODate } from '../../utils/localDate';

interface TripFormDialogProps {
  open: boolean;
  initialTrip?: Trip | null;
  onClose: () => void;
  onSave: (data: NewTrip, existingId?: number) => Promise<void>;
}

const getTodayISO = () => getLocalISODate(0);

const getPlusDaysISO = (days: number) => getLocalISODate(days);

/**
 * SCR-01 TripFormDialog
 * Uses Iris EL-15 GlassDialog (.bottom-sheet/.dialog), EL-03 Input (.field), and EL-01 Button.
 */
export const TripFormDialog: React.FC<TripFormDialogProps> = ({
  open,
  initialTrip,
  onClose,
  onSave,
}) => {
  const { defaultCurrency } = useCurrencyPreference();
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState(getTodayISO());
  const [endDate, setEndDate] = useState(getPlusDaysISO(4));
  const [currency, setCurrency] = useState(defaultCurrency);
  const [budget, setBudget] = useState('');
  const [cover, setCover] = useState(COVER_PRESETS[0].id);
  const [submitting, setSubmitting] = useState(false);

  const [loadingImage, setLoadingImage] = useState(false);
  const [coverPromptError, setCoverPromptError] = useState<string | null>(null);
  const [destinationRequiredError, setDestinationRequiredError] = useState(false);
  const [loadedImageMeta, setLoadedImageMeta] = useState<{
    queryKey: string;
    urls: string[];
    index: number;
  } | null>(null);

  const destinationInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialTrip) {
      setName(initialTrip.name);
      setDestination(initialTrip.destination);
      setStartDate(initialTrip.startDate);
      setEndDate(initialTrip.endDate);
      setCurrency(initialTrip.currency || defaultCurrency);
      setBudget(String(initialTrip.budget));
      setCover(initialTrip.cover ?? COVER_PRESETS[0].id);
    } else {
      setName('');
      setDestination('');
      setStartDate(getTodayISO());
      setEndDate(getPlusDaysISO(4));
      setCurrency(defaultCurrency);
      setBudget('');
      setCover(COVER_PRESETS[0].id);
    }
    setLoadingImage(false);
    setCoverPromptError(null);
    setDestinationRequiredError(false);
    setLoadedImageMeta(null);
  }, [open, initialTrip, defaultCurrency]);

  const normalizedCurrency = currency.trim().toUpperCase() || defaultCurrency;

  const dateInvalid = Boolean(startDate && endDate && endDate < startDate);
  const trimmedBudget = budget.trim();
  const parsedBudget = trimmedBudget === '' ? 0 : Number(trimmedBudget);
  const budgetValid =
    trimmedBudget === '' ||
    (Number.isFinite(parsedBudget) && parsedBudget >= 0 && parsedBudget <= 1_000_000_000);
  const isFormValid =
    name.trim().length > 0 &&
    destination.trim().length > 0 &&
    Boolean(startDate) &&
    Boolean(endDate) &&
    !dateInvalid &&
    currency.trim().length > 0 &&
    budgetValid;

  const hasCustomImage = isCustomCoverImage(cover);

  const handleLoadDestinationImage = async () => {
    if (loadingImage) return;
    const trimmedDest = destination.trim();

    if (!trimmedDest) {
      setDestinationRequiredError(true);
      setCoverPromptError('Please enter a Destination first to load a cover photo.');
      destinationInputRef.current?.focus();
      return;
    }

    setDestinationRequiredError(false);
    setCoverPromptError(null);

    const queryKey = trimmedDest.toLowerCase();

    if (
      loadedImageMeta &&
      loadedImageMeta.queryKey === queryKey &&
      loadedImageMeta.urls.length > 1 &&
      hasCustomImage
    ) {
      const nextIdx = (loadedImageMeta.index + 1) % loadedImageMeta.urls.length;
      setLoadedImageMeta({ ...loadedImageMeta, index: nextIdx });
      setCover(loadedImageMeta.urls[nextIdx]);
      return;
    }

    setLoadingImage(true);
    try {
      const urls = await fetchDestinationCoverImages(trimmedDest);
      if (urls.length === 0) {
        setCoverPromptError(
          `No popular photo found for "${trimmedDest}". Try a city or landmark name.`
        );
        return;
      }

      setLoadedImageMeta({
        queryKey,
        urls,
        index: 0,
      });
      setCover(urls[0]);
    } catch {
      setCoverPromptError(
        'Could not load an online photo right now. Check your connection and try again.'
      );
    } finally {
      setLoadingImage(false);
    }
  };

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
  const selectedPreset = COVER_PRESETS.find((preset) => preset.id === cover);

  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      compact
      maxWidth={460}
      headerIcon={
        <EL14IconTile
          bgColor={selectedPreset?.themeColor ?? 'var(--accent)'}
          fgColor="#FFFFFF"
        >
          <Compass size={17} strokeWidth={2} />
        </EL14IconTile>
      }
      title={initialTrip ? 'Edit Trip' : 'Plan a New Trip'}
      subtitle={
        initialTrip
          ? 'Update trip details & cover'
          : 'Set destination, dates, and budget'
      }
      footer={
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <EL01Button variant="glass" fullWidth onClick={onClose}>
            Cancel
          </EL01Button>
          <EL01Button
            variant="primary"
            type="submit"
            form={formId}
            fullWidth
            disabled={!isFormValid}
            loading={submitting}
          >
            {initialTrip ? 'Save Changes' : 'Create Trip'}
          </EL01Button>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-2.5 py-0.5">
        {/* 5 Card Theme Swatches + 6th Online Destination Image Button */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="caption font-bold uppercase tracking-wide">Card Theme</span>
            {hasCustomImage && !coverPromptError && (
              <span className="caption">
                {loadedImageMeta && loadedImageMeta.urls.length > 1
                  ? 'Destination photo · tap to switch'
                  : 'Destination photo applied'}
              </span>
            )}
          </div>
          <div className="grid grid-cols-6 gap-2">
            {PICKER_COVER_PRESETS.map((preset) => {
              const selected = cover === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setCover(preset.id);
                    setCoverPromptError(null);
                    setDestinationRequiredError(false);
                  }}
                  aria-label={preset.label}
                  aria-pressed={selected}
                  style={{
                    background: preset.gradient,
                    borderRadius: 'var(--r-small)',
                    boxShadow: selected ? '0 0 0 2px var(--accent)' : undefined,
                  }}
                  className={[
                    'h-10 w-full flex items-center justify-center border-0 transition-transform duration-150 cursor-pointer',
                    selected ? 'scale-[1.03]' : 'opacity-85 hover:opacity-100',
                  ].join(' ')}
                >
                  {selected && <Check size={18} strokeWidth={2.5} className="text-white" />}
                </button>
              );
            })}

            {/* 6th card: Load popular destination image online */}
            <button
              type="button"
              onClick={() => void handleLoadDestinationImage()}
              disabled={loadingImage}
              aria-label={
                hasCustomImage
                  ? 'Load another destination photo'
                  : 'Load popular destination photo'
              }
              title={
                hasCustomImage
                  ? 'Tap to try another destination photo'
                  : 'Load popular destination photo online'
              }
              aria-pressed={hasCustomImage}
              style={{
                borderRadius: 'var(--r-small)',
                boxShadow: hasCustomImage ? '0 0 0 2px var(--accent)' : undefined,
                ...(hasCustomImage
                  ? {
                      backgroundImage: `url("${cover}")`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : {}),
              }}
              className={[
                'relative overflow-hidden h-10 w-full flex items-center justify-center transition-transform duration-150 cursor-pointer',
                'border border-[var(--divider)] bg-[var(--field)] text-[var(--ct)]',
                hasCustomImage ? 'scale-[1.03]' : 'hover:border-[var(--accent)] hover:text-[var(--accent)]',
                loadingImage ? 'opacity-80 cursor-wait' : '',
              ].join(' ')}
            >
              {hasCustomImage && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/25 to-black/15"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center">
                {loadingImage ? (
                  <Loader2 size={17} strokeWidth={2.2} className="animate-spin text-[var(--accent)]" />
                ) : hasCustomImage ? (
                  loadedImageMeta && loadedImageMeta.urls.length > 1 ? (
                    <RefreshCw size={15} strokeWidth={2.4} className="text-white drop-shadow" />
                  ) : (
                    <Check size={17} strokeWidth={2.5} className="text-white drop-shadow" />
                  )
                ) : (
                  <ImagePlus size={17} strokeWidth={2.1} />
                )}
              </span>
            </button>
          </div>

          {coverPromptError && (
            <p
              role="alert"
              className="px-1 caption font-bold leading-snug"
              style={{ color: 'var(--danger)' }}
            >
              {coverPromptError}
            </p>
          )}
        </div>

        <EL03Input
          compact
          aria-label="Trip Name"
          placeholder="Trip Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <EL03Input
          ref={destinationInputRef}
          compact
          aria-label="Destination"
          placeholder="Destination *"
          value={destination}
          error={destinationRequiredError}
          helperText={
            destinationRequiredError
              ? 'Input a destination first to load an online cover image.'
              : undefined
          }
          onChange={(e) => {
            setDestination(e.target.value);
            if (destinationRequiredError && e.target.value.trim()) {
              setDestinationRequiredError(false);
            }
            if (coverPromptError) {
              setCoverPromptError(null);
            }
            setLoadedImageMeta(null);
          }}
          required
        />

        <div className="grid grid-cols-2 gap-2.5">
          <EL03Input
            compact
            label="Start Date"
            aria-label="Start Date"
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
          <EL03Input
            compact
            label="End Date"
            aria-label="End Date"
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            error={dateInvalid}
            helperText={dateInvalid ? 'After start date' : undefined}
            required
          />
        </div>

        <div className="grid grid-cols-[100px_minmax(0,1fr)] gap-2.5 items-end">
          <GlassCurrencyField
            compact
            label="Currency"
            value={currency}
            onChange={setCurrency}
            extraCodes={initialTrip ? Object.keys(initialTrip.exchangeRates ?? {}) : []}
          />

          <EL03Input
            compact
            label="Budget"
            aria-label="Amount"
            placeholder="0"
            type="number"
            min={0}
            max={1000000000}
            step="any"
            inputMode="decimal"
            value={budget}
            error={!budgetValid}
            helperText={!budgetValid ? 'Enter a valid budget up to 1,000,000,000' : undefined}
            onChange={(e) => setBudget(e.target.value)}
            className="tabular-nums font-bold placeholder:font-medium"
          />
        </div>
      </form>
    </EL15GlassDialog>
  );
};
