import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  Clock,
  Download,
  MapPin,
  Share2,
} from 'lucide-react';
import type { ChecklistItem, Expense, Place, Trip } from '../../db';
import { isCapacitorNative, nativeShare } from '../../native/native';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import {
  EL01Button,
  EL02Chip,
  EL14IconTile,
  EL15GlassDialog,
} from '../../components/glass';
import {
  buildTripRecapSummary,
  formatRecapShareText,
  renderTripRecapPngBlob,
} from './recapExporter';

interface TripRecapDialogProps {
  open: boolean;
  trip: Trip;
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
  hideBudget?: boolean;
  timeZoneLabel?: string;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

function slugifyFileName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'tripmate-trip';
}

export const TripRecapDialog: React.FC<TripRecapDialogProps> = ({
  open,
  trip,
  places,
  expenses,
  checklistItems,
  hideBudget = false,
  timeZoneLabel,
  onClose,
  onNotify,
}) => {
  const { resolvedMode } = useThemePreference();
  const { defaultCurrency } = useCurrencyPreference();
  const [savingImage, setSavingImage] = useState(false);
  const [sharing, setSharing] = useState(false);

  const summary = useMemo(
    () =>
      buildTripRecapSummary({
        trip,
        places,
        expenses,
        checklistItems,
        displayCurrency: defaultCurrency,
        hideBudget,
        timeZoneLabel,
      }),
    [trip, places, expenses, checklistItems, defaultCurrency, hideBudget, timeZoneLabel]
  );

  const handleSaveImage = async () => {
    if (savingImage) return;
    setSavingImage(true);
    try {
      const blob = await renderTripRecapPngBlob(summary, resolvedMode);
      if (!blob) {
        onNotify('Could not render recap image');
        return;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${slugifyFileName(summary.tripName)}-recap.png`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify('Saved trip recap image');
    } finally {
      setSavingImage(false);
    }
  };

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const shareText = formatRecapShareText(summary);
      const blob = await renderTripRecapPngBlob(summary, resolvedMode);

      if (isCapacitorNative()) {
        const result = await nativeShare({
          title: `${summary.tripName} — Trip Recap`,
          text: shareText,
        });
        if (result === 'shared') {
          onNotify('Shared trip recap');
          return;
        }
        if (result === 'cancelled') return;
      }

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        if (blob) {
          const file = new File(
            [blob],
            `${slugifyFileName(summary.tripName)}-recap.png`,
            { type: 'image/png' }
          );
          if (
            typeof navigator.canShare === 'function' &&
            navigator.canShare({ files: [file] })
          ) {
            await navigator.share({
              title: `${summary.tripName} — Trip Recap`,
              text: shareText,
              files: [file],
            });
            onNotify('Shared trip recap');
            return;
          }
        }

        await navigator.share({
          title: `${summary.tripName} — Trip Recap`,
          text: shareText,
        });
        onNotify('Shared trip recap');
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        onNotify('Recap copied to clipboard');
      } else {
        onNotify('Sharing not supported on this browser');
      }
    } catch (err) {
      // User cancelled share sheet safely
      if (err instanceof Error && err.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(formatRecapShareText(summary));
        onNotify('Recap copied to clipboard');
      } catch {
        onNotify('Unable to share recap');
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      phoneCentered
      maxWidth={500}
      headerIcon={
        <EL14IconTile bgColor={summary.accentColor} fgColor="#FFFFFF">
          <Award size={18} strokeWidth={2} />
        </EL14IconTile>
      }
      title="Trip Recap"
      subtitle="Share your trip card or save it offline as an image."
      footer={
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <EL01Button
            variant="glass"
            fullWidth
            loading={sharing}
            startIcon={<Share2 size={16} strokeWidth={2} />}
            onClick={() => void handleShare()}
          >
            Share
          </EL01Button>
          <EL01Button
            variant="primary"
            fullWidth
            loading={savingImage}
            startIcon={<Download size={16} strokeWidth={2} />}
            onClick={() => void handleSaveImage()}
          >
            Save as image
          </EL01Button>
        </div>
      }
    >
      {/* Iris Recap Preview Card */}
      <div className="relative overflow-hidden rounded-[var(--r-card)] bg-[var(--elevated)] border border-[var(--divider)] p-4 sm:p-5 flex flex-col gap-4">
        {/* Accent top gradient wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[140px]"
          style={{
            background: `linear-gradient(180deg, color-mix(in srgb, ${summary.accentColor} 26%, transparent) 0%, transparent 100%)`,
          }}
        />

        <div className="relative z-10 flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <EL02Chip
              tone="accent"
              className="!bg-[var(--tint)]"
              label={
                <span className="tabular-nums">
                  {summary.totalDays} {summary.totalDays === 1 ? 'DAY' : 'DAYS'} RECAP
                </span>
              }
            />
            {summary.topCategories.length > 0 && (
              <span className="caption font-semibold truncate">
                Top: {summary.topCategories[0].label}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="text-[22px] sm:text-[24px] font-extrabold text-[var(--ct)] leading-tight break-words">
              {summary.tripName}
            </h3>
            <div className="mt-1.5 flex flex-col gap-1 text-[13px] font-medium text-[var(--ct2)]">
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin size={13} strokeWidth={2} style={{ color: summary.accentColor }} />
                <span className="truncate">{summary.destination}</span>
              </span>
              {summary.dateRangeLabel && (
                <span className="inline-flex items-center gap-1.5 truncate tabular-nums">
                  <Calendar size={13} strokeWidth={2} style={{ color: summary.accentColor }} />
                  <span className="truncate">{summary.dateRangeLabel}</span>
                </span>
              )}
              {summary.timeZoneLabel && (
                <span className="inline-flex items-center gap-1.5 truncate tabular-nums">
                  <Clock size={13} strokeWidth={2} style={{ color: summary.accentColor }} />
                  <span className="truncate">{summary.timeZoneLabel}</span>
                </span>
              )}
            </div>
          </div>

          {/* 4-up Recap Stats Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3">
              <div className="caption font-bold uppercase tracking-wide">STOPS</div>
              <div className="text-[24px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5">
                {summary.scheduledStopsCount}
              </div>
              <div className="caption mt-0.5 truncate">
                {summary.completedStopsCount > 0
                  ? `${summary.completedStopsCount} completed`
                  : `${summary.totalDays} itinerary days`}
              </div>
            </div>

            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3">
              <div className="caption font-bold uppercase tracking-wide">DISTANCE</div>
              <div className="text-[24px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5">
                {summary.routeDistanceLabel}
              </div>
              <div className="caption mt-0.5 truncate">Mapped route</div>
            </div>

            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3 min-w-0">
              <div className="caption font-bold uppercase tracking-wide">
                {summary.hideBudget ? 'BUDGET' : 'SPENT'}
              </div>
              <div className="text-[20px] sm:text-[22px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5 truncate">
                {summary.totalSpendLabel}
              </div>
              <div className="caption mt-0.5 truncate">
                {summary.hideBudget ? 'Viewer restricted' : 'Trip total'}
              </div>
            </div>

            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3">
              <div className="caption font-bold uppercase tracking-wide">WALLET &amp; GEAR</div>
              <div className="text-[20px] sm:text-[22px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5">
                {summary.checklistTotal > 0
                  ? `${summary.packedCount}/${summary.checklistTotal}`
                  : summary.bookingsCount}
              </div>
              <div className="caption mt-0.5 truncate">
                {summary.checklistTotal > 0
                  ? `Packed · ${summary.bookingsCount} passes`
                  : 'Saved bookings'}
              </div>
            </div>
          </div>

          {/* Highlight Stops */}
          {summary.highlightStops.length > 0 && (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3 flex flex-col gap-2">
              <span className="caption font-bold uppercase tracking-wide">
                HIGHLIGHTS
              </span>
              <div className="flex flex-col gap-1.5">
                {summary.highlightStops.map((stop, idx) => (
                  <div
                    key={`${stop.name}-${idx}`}
                    className="flex items-center justify-between gap-2 text-[13px]"
                  >
                    <span className="flex items-center gap-2 min-w-0 font-bold text-[var(--ct)]">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: stop.color }}
                      />
                      <span className="truncate">{stop.name}</span>
                    </span>
                    <span className="caption font-semibold tabular-nums shrink-0">
                      Day {stop.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-[var(--divider)] flex items-center justify-between text-[11px] font-bold tracking-wide text-[var(--ct2)]">
            <span>TRIPMATE</span>
            <span>OFFLINE RECAP CARD</span>
          </div>
        </div>
      </div>
    </EL15GlassDialog>
  );
};
