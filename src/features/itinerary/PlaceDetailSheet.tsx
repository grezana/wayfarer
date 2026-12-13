import React from 'react';
import { Clock, ExternalLink, ListChecks, MapPin, Wallet } from 'lucide-react';
import type { Expense, Place } from '../../db';
import { EL01Button, EL02Chip, EL15GlassDialog } from '../../components/glass';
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
  lastEditedLabel?: string | null;
}

function getCategoryColorToken(category: Place['category'], fallbackColor: string): string {
  switch (category) {
    case 'flights':
      return 'var(--cat-flights)';
    case 'lodging':
      return 'var(--cat-lodging)';
    case 'transit':
      return 'var(--cat-transit)';
    case 'food':
      return 'var(--cat-food)';
    default:
      return fallbackColor;
  }
}

export const PlaceDetailSheet: React.FC<PlaceDetailSheetProps> = ({
  place,
  linkedExpense,
  stopIndex,
  tripStartDate,
  onClose,
  onOpenItinerary,
  lastEditedLabel,
}) => {
  const meta = place ? getCategoryMeta(place.category) : null;
  const catColor = place && meta ? getCategoryColorToken(place.category, meta.color) : 'var(--a)';
  const showStatus = place ? supportsPlaceStatus(place.category) : false;
  const statusMeta = place ? getPlaceStatusMeta(place.status ?? 'plan') : null;

  const externalMapsUrl = place
    ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
    : '#';

  return (
    <EL15GlassDialog
      open={Boolean(place)}
      onClose={onClose}
      ariaLabel={place?.name ?? 'Place details'}
      footer={
        place ? (
          <div className="grid grid-cols-2 gap-3 w-full">
            <EL01Button
              variant="glass"
              fullWidth
              startIcon={<ListChecks size={16} strokeWidth={2} />}
              onClick={() => {
                onClose();
                onOpenItinerary(place.tripId);
              }}
            >
              Itinerary
            </EL01Button>
            <a
              href={externalMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary w-full no-underline"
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
              style={{ backgroundColor: catColor }}
            >
              {stopIndex + 1}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <EL02Chip
                  tone="neutral"
                  icon={
                    <span style={{ color: catColor }}>
                      {getCategoryLucideIcon(place.category, 14)}
                    </span>
                  }
                  label={meta.label}
                />

                {showStatus && statusMeta && (
                  <EL02Chip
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

                <EL02Chip
                  tone="neutral"
                  label={
                    place.day === 0
                      ? 'Saved Idea'
                      : `Day ${place.day} · ${getDateForTripDay(tripStartDate, place.day)}`
                  }
                />

                {place.time && (
                  <EL02Chip
                    tone="neutral"
                    icon={<Clock size={13} strokeWidth={2} />}
                    label={<span className="tabular-nums">{place.time}</span>}
                  />
                )}

                {linkedExpense && linkedExpense.amount > 0 && (
                  <EL02Chip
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

              <h3 className="section text-[var(--t)] leading-snug">{place.name}</h3>
            </div>
          </div>

          {place.lodgingDetails && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="glass tile">
                <div className="label mb-1">Check-in</div>
                <div className="text-[14px] font-bold text-[var(--t)] tabular-nums">
                  {place.lodgingDetails.checkInDate || '—'}
                </div>
                {place.lodgingDetails.checkInTime && (
                  <div className="text-[12px] text-[var(--t2)] tabular-nums mt-0.5">
                    {place.lodgingDetails.checkInTime}
                  </div>
                )}
              </div>

              <div className="glass tile">
                <div className="label mb-1">Check-out</div>
                <div className="text-[14px] font-bold text-[var(--t)] tabular-nums">
                  {place.lodgingDetails.checkOutDate || '—'}
                </div>
                {place.lodgingDetails.checkOutTime && (
                  <div className="text-[12px] text-[var(--t2)] tabular-nums mt-0.5">
                    {place.lodgingDetails.checkOutTime}
                  </div>
                )}
              </div>
            </div>
          )}

          {place.notes && (
            <div style={{ borderRadius: 'var(--r-input)' }} className="glass p-3.5">
              <div className="label mb-1">Notes</div>
              <p className="text-[13px] text-[var(--t)] whitespace-pre-line">{place.notes}</p>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-[var(--t2)] px-1 flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} strokeWidth={2} className="text-[var(--a)]" />
              <span className="text-[12px] font-semibold tabular-nums">
                {place.lat.toFixed(5)}, {place.lng.toFixed(5)}
              </span>
            </span>
            {lastEditedLabel && (
              <span className="text-[11.5px] font-medium text-[var(--t2)]">
                {lastEditedLabel}
              </span>
            )}
          </div>
        </div>
      )}
    </EL15GlassDialog>
  );
};
