import React from 'react';
import {
  Clock,
  ExternalLink,
  ListChecks,
  MapPin,
  Wallet,
} from 'lucide-react';
import type { Expense, Place } from '../../db';
import { GlassButton, GlassChip, GlassDialog } from '../../components/glass';
import { formatCurrency } from '../trips/tripCovers';
import {
  getCategoryLucideIcon,
  getCategoryMeta,
  getDateForTripDay,
  getPlaceStatusLucideIcon,
  getPlaceStatusMeta,
  supportsPlaceStatus,
} from './placeCategories';

interface PlaceDetailSheetProps {
  place: Place | null;
  linkedExpense?: Expense;
  stopIndex: number;
  tripStartDate: string;
  onClose: () => void;
  onOpenItinerary: (tripId: number) => void;
}

export const PlaceDetailSheet: React.FC<PlaceDetailSheetProps> = ({
  place,
  linkedExpense,
  stopIndex,
  tripStartDate,
  onClose,
  onOpenItinerary,
}) => {
  const meta = place ? getCategoryMeta(place.category) : null;
  const showStatus = place ? supportsPlaceStatus(place.category) : false;
  const statusMeta = place ? getPlaceStatusMeta(place.status ?? 'plan') : null;

  const externalMapsUrl = place
    ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
    : '#';

  return (
    <GlassDialog
      open={Boolean(place)}
      onClose={onClose}
      ariaLabel={place?.name ?? 'Place details'}
      footer={
        place ? (
          <div className="grid grid-cols-2 gap-3 w-full">
            <GlassButton
              variant="glass"
              fullWidth
              startIcon={<ListChecks size={16} strokeWidth={2} />}
              onClick={() => {
                onClose();
                onOpenItinerary(place.tripId);
              }}
            >
              Itinerary
            </GlassButton>
            <a
              href={externalMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full text-[14px] font-bold transition-transform duration-150 active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--tm-accent)',
                color: 'var(--tm-on-accent)',
              }}
            >
              <ExternalLink size={16} strokeWidth={2} />
              <span>Open Map</span>
            </a>
          </div>
        ) : undefined
      }
    >
      {place && meta && (
        <div className="flex flex-col gap-4 py-1">
          <div className="flex items-start gap-3">
            <span
              className="w-10 h-10 rounded-full text-[15px] font-extrabold text-white flex items-center justify-center shrink-0 mt-0.5 tabular-nums"
              style={{ backgroundColor: meta.color }}
            >
              {stopIndex + 1}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <GlassChip
                  tone="neutral"
                  icon={
                    <span style={{ color: meta.color }}>
                      {getCategoryLucideIcon(place.category, 14)}
                    </span>
                  }
                  label={meta.label}
                />

                {showStatus && statusMeta && (
                  <GlassChip
                    tone={
                      place.status === 'completed'
                        ? 'success'
                        : place.status === 'cancelled'
                          ? 'danger'
                          : 'accent'
                    }
                    icon={getPlaceStatusLucideIcon(place.status, 13)}
                    label={statusMeta.label}
                  />
                )}

                <GlassChip
                  tone="neutral"
                  label={
                    place.day === 0
                      ? 'Saved Idea'
                      : `Day ${place.day} · ${getDateForTripDay(tripStartDate, place.day)}`
                  }
                />

                {place.time && (
                  <GlassChip
                    tone="neutral"
                    icon={<Clock size={13} strokeWidth={2} />}
                    label={<span className="tabular-nums">{place.time}</span>}
                  />
                )}

                {linkedExpense && linkedExpense.amount > 0 && (
                  <GlassChip
                    tone="accent"
                    icon={<Wallet size={13} strokeWidth={2} />}
                    label={
                      <span className="tabular-nums">
                        {formatCurrency(linkedExpense.amount, linkedExpense.currency)}
                      </span>
                    }
                  />
                )}
              </div>

              <h3
                className="text-[20px] font-extrabold text-[var(--tm-text)] leading-snug"
                style={{ fontFamily: 'var(--tm-font-heading)' }}
              >
                {place.name}
              </h3>
            </div>
          </div>

          {place.lodgingDetails && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="tm-glass-surface rounded-[18px] p-3">
                <div className="tm-label text-[var(--tm-text-secondary)] mb-1">
                  Check-in
                </div>
                <div className="text-[14px] font-bold text-[var(--tm-text)] tabular-nums">
                  {place.lodgingDetails.checkInDate || '—'}
                </div>
                {place.lodgingDetails.checkInTime && (
                  <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] tabular-nums mt-0.5">
                    {place.lodgingDetails.checkInTime}
                  </div>
                )}
              </div>

              <div className="tm-glass-surface rounded-[18px] p-3">
                <div className="tm-label text-[var(--tm-text-secondary)] mb-1">
                  Check-out
                </div>
                <div className="text-[14px] font-bold text-[var(--tm-text)] tabular-nums">
                  {place.lodgingDetails.checkOutDate || '—'}
                </div>
                {place.lodgingDetails.checkOutTime && (
                  <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] tabular-nums mt-0.5">
                    {place.lodgingDetails.checkOutTime}
                  </div>
                )}
              </div>
            </div>
          )}

          {place.notes && (
            <div className="tm-glass-surface rounded-[18px] p-3.5">
              <div className="tm-label text-[var(--tm-text-secondary)] mb-1">
                Notes
              </div>
              <p className="text-[13px] font-medium text-[var(--tm-text)] whitespace-pre-line">
                {place.notes}
              </p>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[var(--tm-text-secondary)] px-1">
            <MapPin size={15} strokeWidth={2} className="text-[var(--tm-accent)]" />
            <span className="text-[12px] font-semibold tabular-nums">
              {place.lat.toFixed(5)}, {place.lng.toFixed(5)}
            </span>
          </div>
        </div>
      )}
    </GlassDialog>
  );
};
