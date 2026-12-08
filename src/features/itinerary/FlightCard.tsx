import React, { useRef, useState } from 'react';
import {
  Clock,
  FolderInput,
  MoreVertical,
  Pencil,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Trash2,
} from 'lucide-react';
import type { Expense, Place } from '../../db';
import {
  GlassButton,
  GlassCard,
  GlassChip,
  GlassDialog,
  GlassIconButton,
  GlassMenuPortal,
} from '../../components/glass';
import { formatCurrency } from '../trips/tripCovers';
import { ExpenseBadge } from './ExpenseBadge';
import {
  computeFlightDuration,
  formatShortDisplayDate,
  formatTime12h,
  getAirlineMonogram,
  getDateForTripDay,
  getISODateForTripDay,
} from './placeCategories';

interface FlightCardProps {
  place: Place;
  linkedExpense?: Expense;
  totalDays: number;
  tripStartDate: string;
  onEdit: (place: Place) => void;
  onMoveToDay: (place: Place, targetDay: number) => void;
  onDelete: (place: Place) => void;
}

const DIRECTION_LABEL: Record<string, string> = {
  departure: 'Departure Flight',
  arrival: 'Arrival Flight',
  connecting: 'Connecting Flight',
};

export const FlightCard: React.FC<FlightCardProps> = ({
  place,
  linkedExpense,
  totalDays,
  tripStartDate,
  onEdit,
  onMoveToDay,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const flight = place.flightDetails;
  const airline = flight?.airline || place.name;
  const flightNumber = flight?.flightNumber || '';
  const from = flight?.from || '---';
  const to = flight?.to || '---';
  const depTime = formatTime12h(flight?.departureTime || place.time);
  const arrTime = formatTime12h(flight?.arrivalTime);
  const duration = computeFlightDuration(
    flight?.departureTime || place.time,
    flight?.arrivalTime
  );
  const monogram = getAirlineMonogram(airline, flightNumber);

  const dateLabel =
    place.day === 0
      ? 'Saved Idea'
      : formatShortDisplayDate(getISODateForTripDay(tripStartDate, place.day));

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );

  const quickTags = [
    flight?.terminal ? `Terminal ${flight.terminal}` : null,
    flight?.gate ? `Gate ${flight.gate}` : null,
    flight?.pnr ? `PNR ${flight.pnr}` : null,
  ].filter(Boolean);


  return (
    <>
      <GlassCard padding="md" className="relative">
        {/* Top Row: Airline monogram + airline + date chip + menu */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="inline-flex items-center justify-center w-11 h-11 rounded-full text-[14px] font-extrabold tracking-wide shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent)',
                color: 'var(--tm-on-accent)',
              }}
            >
              {monogram}
            </span>
            <div className="min-w-0">
              <div className="text-[16px] font-bold text-[var(--tm-text)] truncate leading-tight">
                {airline}
              </div>
              <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] truncate">
                {flight?.direction ? DIRECTION_LABEL[flight.direction] : 'Flight'}
                {flight?.bookingCode ? ` · ${flight.bookingCode}` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <GlassChip
              tone="neutral"
              label={<span className="tabular-nums">{dateLabel}</span>}
            />

            <div ref={menuContainerRef} className="relative">
              <GlassIconButton
                variant="ghost"
                aria-label="Flight options"
                aria-expanded={menuOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
              >
                <MoreVertical size={18} strokeWidth={2} />
              </GlassIconButton>

              <GlassMenuPortal
                open={menuOpen}
                anchorRef={menuContainerRef}
                onClose={() => setMenuOpen(false)}
                width={168}
                maxHeight={260}
                ariaLabel="Flight options"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(place);
                  }}
                  className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--tm-text)] hover:bg-[var(--tm-accent-tint)] transition-colors cursor-pointer"
                >
                  <Pencil size={14} strokeWidth={2} className="text-[var(--tm-text-secondary)] shrink-0" />
                  <span>Edit flight</span>
                </button>

                <div className="my-0.5 h-px bg-[var(--tm-glass-border)] opacity-50" />
                <span className="tm-label px-2.5 py-1 text-[10px] text-[var(--tm-text-secondary)]">
                  Move to day
                </span>

                {dayOptions.map((targetDay) => (
                  <button
                    key={targetDay}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onMoveToDay(place, targetDay);
                    }}
                    className="flex items-center justify-between gap-2 w-full min-h-[34px] px-2.5 rounded-[12px] text-left hover:bg-[var(--tm-accent-tint)] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <FolderInput
                        size={13}
                        strokeWidth={2}
                        className="text-[var(--tm-text-secondary)] shrink-0"
                      />
                      <span className="text-[12.5px] font-semibold text-[var(--tm-text)] truncate">
                        {targetDay === 0 ? 'Ideas' : `Day ${targetDay}`}
                      </span>
                    </span>
                    <span className="text-[10.5px] font-medium text-[var(--tm-text-secondary)] shrink-0 tabular-nums">
                      {targetDay === 0 ? '' : getDateForTripDay(tripStartDate, targetDay)}
                    </span>
                  </button>
                ))}

                <div className="my-0.5 h-px bg-[var(--tm-glass-border)] opacity-50" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(place);
                  }}
                  className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer"
                >
                  <Trash2 size={14} strokeWidth={2} className="shrink-0" />
                  <span>Remove flight</span>
                </button>
              </GlassMenuPortal>
            </div>
          </div>
        </div>

        {/* Route Row: FROM -> Flight Track -> TO */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-4 mb-4">
          <div className="min-w-0">
            <div className="tm-numeral text-[22px] sm:text-[26px] font-bold text-[var(--tm-text)] truncate leading-tight">
              {from}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[var(--tm-text-secondary)]">
              <PlaneTakeoff size={14} strokeWidth={2} className="shrink-0" />
              <span className="text-[12px] font-semibold tabular-nums truncate">
                {depTime || '--:--'}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center min-w-[78px] sm:min-w-[96px] px-1">
            <span className="tm-label text-[var(--tm-text-secondary)]">
              {flightNumber || 'FLIGHT'}
            </span>
            <div className="relative w-full flex items-center justify-center my-1.5">
              <div className="absolute inset-x-0 border-t border-dashed border-[var(--tm-text-secondary)]/45" />
              <span
                className="relative inline-flex items-center justify-center px-2 py-1 rounded-full border border-[var(--tm-glass-border)] bg-[var(--tm-glass-fill)]"
                style={{
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                }}
              >
                <Plane size={15} strokeWidth={2} className="text-[var(--tm-accent)]" />
              </span>
            </div>
            {duration && (
              <div className="flex items-center gap-1 text-[var(--tm-text-secondary)]">
                <Clock size={12} strokeWidth={2} />
                <span className="text-[11px] font-semibold tabular-nums">{duration}</span>
              </div>
            )}
          </div>

          <div className="min-w-0 text-right">
            <div className="tm-numeral text-[22px] sm:text-[26px] font-bold text-[var(--tm-text)] truncate leading-tight">
              {to}
            </div>
            <div className="mt-1 flex items-center justify-end gap-1.5 text-[var(--tm-text-secondary)]">
              <PlaneLanding size={14} strokeWidth={2} className="shrink-0" />
              <span className="text-[12px] font-semibold tabular-nums truncate">
                {arrTime || '--:--'}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Hairline: Expense + metadata left, View details pill right */}
        <div className="pt-3.5 border-t border-dashed border-[var(--tm-glass-border)] flex items-center justify-between flex-wrap gap-3">
          <div className="flex flex-col items-start gap-1.5 min-w-0">
            <ExpenseBadge expense={linkedExpense} />
            <span className="text-[12px] font-medium text-[var(--tm-text-secondary)] truncate">
              {quickTags.length > 0
                ? quickTags.join(' · ')
                : flightNumber
                  ? `${airline} · ${flightNumber}`
                  : airline}
            </span>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setDetailsOpen(true)}
          >
            View details
          </GlassButton>
        </div>
      </GlassCard>

      {/* Flight Details GlassDialog */}
      <GlassDialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        phoneCentered
        title={airline}
        subtitle={`${flightNumber ? `${flightNumber} · ` : ''}${dateLabel}`}
        footer={
          <>
            <GlassButton
              variant="glass"
              onClick={() => {
                setDetailsOpen(false);
                onEdit(place);
              }}
            >
              Edit Flight
            </GlassButton>
            <GlassButton variant="primary" onClick={() => setDetailsOpen(false)}>
              Done
            </GlassButton>
          </>
        }
      >
        <div className="flex flex-col gap-3.5 pt-1">
          <div className="tm-glass-surface rounded-[22px] p-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div>
              <div className="text-[20px] font-extrabold text-[var(--tm-text)]">{from}</div>
              <div className="text-[12px] font-medium text-[var(--tm-text-secondary)]">
                Departs {depTime || '--:--'}
              </div>
            </div>

            <div className="text-center px-2">
              <Plane size={18} strokeWidth={2} className="text-[var(--tm-accent)] mx-auto" />
              {duration && (
                <div className="text-[11px] font-semibold text-[var(--tm-text-secondary)] mt-1">
                  {duration}
                </div>
              )}
            </div>

            <div className="text-right">
              <div className="text-[20px] font-extrabold text-[var(--tm-text)]">{to}</div>
              <div className="text-[12px] font-medium text-[var(--tm-text-secondary)]">
                Arrives {arrTime || '--:--'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                label: 'EXPENSE',
                value:
                  linkedExpense && linkedExpense.amount > 0
                    ? formatCurrency(linkedExpense.amount, linkedExpense.currency)
                    : 'Not set',
              },
              {
                label: 'DIRECTION',
                value: flight?.direction ? DIRECTION_LABEL[flight.direction] : 'Flight',
              },
              { label: 'PNR NUMBER', value: flight?.pnr || '—' },
              { label: 'BOOKING CODE', value: flight?.bookingCode || '—' },
              { label: 'TERMINAL', value: flight?.terminal || '—' },
              { label: 'GATE', value: flight?.gate || '—' },
            ].map((item) => (
              <div
                key={item.label}
                className="tm-glass-surface rounded-[18px] p-3 min-w-0"
              >
                <div className="tm-label text-[var(--tm-text-secondary)] mb-1">
                  {item.label}
                </div>
                <div className="text-[14px] font-bold text-[var(--tm-text)] truncate tabular-nums">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {place.notes && (
            <div className="tm-glass-surface rounded-[18px] p-3.5">
              <div className="tm-label text-[var(--tm-text-secondary)] mb-1">NOTES</div>
              <p className="text-[13px] font-medium text-[var(--tm-text)] whitespace-pre-line">
                {place.notes}
              </p>
            </div>
          )}
        </div>
      </GlassDialog>
    </>
  );
};
