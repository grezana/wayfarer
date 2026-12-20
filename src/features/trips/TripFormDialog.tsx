import React, { useEffect, useRef, useState } from 'react';
import { Compass, ImagePlus, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import type { NewTrip, Trip } from '../../db';
import {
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
  const [cover, setCover] = useState('');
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
      setCover(isCustomCoverImage(initialTrip.cover) ? initialTrip.cover ?? '' : '');
    } else {
      setName('');
      setDestination('');
      setStartDate(getTodayISO());
      setEndDate(getPlusDaysISO(4));
      setCurrency(defaultCurrency);
      setBudget('');
      setCover('');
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
      setCoverPromptError('Enter a destination first to generate a matching cover photo.');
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
        'Could not load a destination photo right now. Check your connection and try again.'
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
          cover: hasCustomImage ? cover : undefined,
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
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      compact
      maxWidth={460}
      headerIcon={
        <EL14IconTile bgColor="var(--accent)" fgColor="var(--on-accent)">
          <Compass size={17} strokeWidth={2} />
        </EL14IconTile>
      }
      title={initialTrip ? 'Edit Trip' : 'Plan a New Trip'}
      subtitle={
        initialTrip
          ? 'Update trip details & destination photo'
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
        {/* Expanded Destination Photo row with AI button and tips */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="caption font-bold uppercase tracking-wide">
              Destination Photo
            </span>
            {hasCustomImage && !coverPromptError && (
              <button
                type="button"
                onClick={() => {
                  setCover('');
                  setLoadedImageMeta(null);
                  setCoverPromptError(null);
                }}
                aria-label="Remove cover photo"
                className="inline-flex items-center gap-1 caption font-bold text-[var(--ct2)] hover:text-[var(--danger)] bg-transparent border-0 p-0 cursor-pointer transition-colors"
              >
                <X size={12} strokeWidth={2.2} />
                <span>Remove</span>
              </button>
            )}
          </div>

          <div
            style={
              hasCustomImage
                ? {
                    backgroundImage: `url("${cover}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : undefined
            }
            className={[
              'relative overflow-hidden rounded-[var(--r-field)] border border-[var(--divider)] bg-[var(--field)]',
              'px-3.5 py-3 flex items-center justify-between gap-3 min-h-[76px] transition-all duration-200',
            ].join(' ')}
          >
            {hasCustomImage && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-black/48 to-black/32"
              />
            )}

            <div className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
              <span
                aria-hidden="true"
                className={[
                  'inline-flex items-center justify-center w-9 h-9 rounded-[12px] shrink-0',
                  hasCustomImage
                    ? 'bg-white/18 text-white backdrop-blur-sm border border-white/25'
                    : 'bg-[var(--tint)] text-[var(--accent)]',
                ].join(' ')}
              >
                {loadingImage ? (
                  <Loader2 size={17} strokeWidth={2.2} className="animate-spin" />
                ) : hasCustomImage ? (
                  <Sparkles size={16} strokeWidth={2.1} />
                ) : (
                  <ImagePlus size={17} strokeWidth={2.1} />
                )}
              </span>

              <div className="min-w-0">
                <div
                  className={[
                    'text-[13px] font-bold leading-snug truncate',
                    hasCustomImage ? 'text-white' : 'text-[var(--ct)]',
                  ].join(' ')}
                >
                  {hasCustomImage
                    ? destination.trim()
                      ? `${destination.trim()} cover`
                      : 'Cover photo ready'
                    : 'Auto-match destination photo'}
                </div>
                <div
                  className={[
                    'caption leading-snug',
                    hasCustomImage ? 'text-white/80' : 'text-[var(--ct2)]',
                  ].join(' ')}
                >
                  {hasCustomImage
                    ? loadedImageMeta && loadedImageMeta.urls.length > 1
                      ? 'Tip: Tap to cycle another matching view.'
                      : 'Tip: Enter a city or landmark to refresh.'
                    : 'Tip: Enter a city or landmark below, then tap AI Photo.'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleLoadDestinationImage()}
              disabled={loadingImage}
              aria-label={
                hasCustomImage
                  ? 'Generate another destination photo'
                  : 'Generate destination photo with AI'
              }
              className={[
                'relative z-10 inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-[var(--r-pill)] shrink-0',
                'text-[12.5px] font-bold whitespace-nowrap border-0 cursor-pointer transition-transform duration-150 active:scale-95',
                'bg-[var(--accent)] text-[var(--on-accent)] disabled:opacity-60 disabled:cursor-wait',
              ].join(' ')}
            >
              {loadingImage ? (
                <Loader2 size={14} strokeWidth={2.2} className="animate-spin" />
              ) : hasCustomImage && loadedImageMeta && loadedImageMeta.urls.length > 1 ? (
                <RefreshCw size={14} strokeWidth={2.2} />
              ) : (
                <Sparkles size={14} strokeWidth={2.2} />
              )}
              <span>
                {loadingImage
                  ? 'Matching…'
                  : hasCustomImage
                    ? loadedImageMeta && loadedImageMeta.urls.length > 1
                      ? 'Next'
                      : 'AI Photo'
                    : 'AI Photo'}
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
