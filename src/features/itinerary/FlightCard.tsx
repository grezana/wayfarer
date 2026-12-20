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
import { useDisplayPreferences, usePrivacyMode } from '../../db/settingsStorage';
import {
  EL01Button,
  EL02Chip,
  EL05Card,
  EL08IconButton,
  EL14IconTile,
  EL15GlassDialog,
  GlassMenuPortal,
} from '../../components/glass';
import { CommentTriggerButton } from '../../components/collab/CommentTriggerButton';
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
  readOnly?: boolean;
  lastEditedLabel?: string | null;
  commentCount?: number;
  hasUnreadComments?: boolean;
  onOpenComments?: (place: Place) => void;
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
  readOnly = false,
  lastEditedLabel,
  commentCount = 0,
  hasUnreadComments = false,
  onOpenComments,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  useDisplayPreferences();
  const { maskMoney } = usePrivacyMode();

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
      <EL05Card className="relative max-[699px]:!p-3.5">
        {/* Top Row: Airline monogram + airline + date chip + menu */}
        <div className="flex items-center justify-between gap-2 mb-3 min-[700px]:mb-4">
          <div className="flex items-center gap-2.5 min-[700px]:gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 text-[12px] min-[700px]:w-11 min-[700px]:h-11 min-[700px]:text-[14px] rounded-full font-extrabold tracking-wide shrink-0 bg-[var(--accent)] text-[var(--on-accent)]">
              {monogram}
            </span>
            <div className="min-w-0">
              <div className="text-[15px] min-[700px]:text-[16px] font-bold text-[var(--ct)] truncate leading-tight">
                {airline}
              </div>
              <div className="caption truncate mt-0.5">
                {flight?.direction ? DIRECTION_LABEL[flight.direction] : 'Flight'}
                {flight?.bookingCode ? ` · ${flight.bookingCode}` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 min-[700px]:gap-1.5 shrink-0">
            <EL02Chip
              tone="neutral"
              className="!bg-[var(--field)] max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
              label={<span className="tabular-nums">{dateLabel}</span>}
            />

            {!readOnly && (
              <div ref={menuContainerRef} className="relative">
                <EL08IconButton
                  variant="ghost"
                  aria-label="Flight options"
                  aria-expanded={menuOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen((prev) => !prev);
                  }}
                >
                  <MoreVertical size={17} strokeWidth={2} />
                </EL08IconButton>

                <GlassMenuPortal
                  open={menuOpen}
                  anchorRef={menuContainerRef}
                  onClose={() => setMenuOpen(false)}
                  width={200}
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
                    className="w-full text-left text-[13px] font-semibold text-[var(--ct)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
                  >
                    <Pencil size={14} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
                    <span>Edit flight</span>
                  </button>

                  <div className="divider !h-px !p-0 my-1 shrink-0" />
                  <span className="caption font-bold uppercase tracking-wide !h-auto !py-1.5">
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
                      className="justify-between w-full text-left hover:bg-[var(--surface)] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <FolderInput size={13} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
                        <span className="text-[13px] font-semibold text-[var(--ct)] truncate">
                          {targetDay === 0 ? 'Ideas' : `Day ${targetDay}`}
                        </span>
                      </span>
                      <span className="caption shrink-0 tabular-nums">
                        {targetDay === 0 ? '' : getDateForTripDay(tripStartDate, targetDay)}
                      </span>
                    </button>
                  ))}

                  <div className="divider !h-px !p-0 my-1 shrink-0" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(place);
                    }}
                    className="w-full text-left text-[13px] font-semibold text-[var(--danger)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} strokeWidth={2} className="shrink-0" />
                    <span>Remove flight</span>
                  </button>
                </GlassMenuPortal>
              </div>
            )}
          </div>
        </div>

        {/* Route Row: FROM -> Flight Track -> TO */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 min-[700px]:gap-4 mb-3 min-[700px]:mb-4">
          <div className="min-w-0">
            <div className="text-[20px] min-[700px]:text-[24px] font-extrabold tracking-[-0.02em] text-[var(--ct)] truncate leading-tight">
              {from}
            </div>
            <div className="mt-0.5 min-[700px]:mt-1 flex items-center gap-1 text-[var(--ct2)]">
              <PlaneTakeoff size={13} strokeWidth={2} className="shrink-0" />
              <span className="caption font-semibold tabular-nums truncate">
                {depTime || '--:--'}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center min-w-[84px] sm:min-w-[112px] px-0.5 min-[700px]:px-1">
            <span className="caption font-bold uppercase tracking-wide">
              {flightNumber || 'FLIGHT'}
            </span>
            <div className="w-full flex items-center justify-center gap-1.5 my-1.5">
              <div aria-hidden="true" className="flex-1 flex items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--ct3)] shrink-0" />
                <div className="flex-1 border-t border-dashed border-[var(--divider)]" />
              </div>
              <span className="glass g-sec relative inline-flex items-center justify-center px-2.5 py-1 rounded-[var(--r-pill)] shrink-0 text-[var(--accent)]">
                <Plane size={14} strokeWidth={2} />
              </span>
              <div aria-hidden="true" className="flex-1 flex items-center">
                <div className="flex-1 border-t border-dashed border-[var(--divider)]" />
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
              </div>
            </div>
            {duration && (
              <div className="flex items-center gap-1 text-[var(--ct2)]">
                <Clock size={11} strokeWidth={2} />
                <span className="caption font-semibold tabular-nums">
                  {duration}
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0 text-right">
            <div className="text-[20px] min-[700px]:text-[24px] font-extrabold tracking-[-0.02em] text-[var(--ct)] truncate leading-tight">
              {to}
            </div>
            <div className="mt-0.5 min-[700px]:mt-1 flex items-center justify-end gap-1 text-[var(--ct2)]">
              <PlaneLanding size={13} strokeWidth={2} className="shrink-0" />
              <span className="caption font-semibold tabular-nums truncate">
                {arrTime || '--:--'}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Hairline: Expense + metadata left, comments & View details right */}
        <div className="pt-3 border-t border-dashed border-[var(--divider)] flex items-center justify-between gap-2">
          <div className="flex flex-row min-[700px]:flex-col items-center min-[700px]:items-start flex-wrap gap-1.5 min-w-0 flex-1">
            <ExpenseBadge
              expense={linkedExpense}
              className="max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
            />
            <span className="caption font-medium truncate">
              {quickTags.length > 0
                ? quickTags.join(' · ')
                : flightNumber
                  ? `${airline} · ${flightNumber}`
                  : airline}
            </span>
            {lastEditedLabel && (
              <span className="caption truncate">
                {lastEditedLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenComments && (
              <CommentTriggerButton
                compact
                count={commentCount}
                hasUnread={hasUnreadComments}
                ariaLabel={`Comments for ${place.name}`}
                onClick={() => onOpenComments(place)}
              />
            )}
            <EL01Button
              variant="primary"
              size="sm"
              className="shrink-0"
              onClick={() => setDetailsOpen(true)}
            >
              View details
            </EL01Button>
          </div>
        </div>
      </EL05Card>

      {/* Flight Details GlassDialog (EL-15) */}
      <EL15GlassDialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        phoneCentered
        compact
        maxWidth={460}
        headerIcon={
          <EL14IconTile bgColor="var(--cat-flights, #2E86C1)" fgColor="#FFFFFF">
            <Plane size={17} strokeWidth={2} />
          </EL14IconTile>
        }
        title={airline}
        subtitle={`${flightNumber ? `${flightNumber} · ` : ''}${dateLabel}`}
        footer={
          readOnly ? (
            <EL01Button variant="primary" fullWidth onClick={() => setDetailsOpen(false)}>
              Done
            </EL01Button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <EL01Button
                variant="glass"
                fullWidth
                onClick={() => {
                  setDetailsOpen(false);
                  onEdit(place);
                }}
              >
                Edit Flight
              </EL01Button>
              <EL01Button variant="primary" fullWidth onClick={() => setDetailsOpen(false)}>
                Done
              </EL01Button>
            </div>
          )
        }
      >
        <div className="flex flex-col gap-2.5 pt-0.5">
          <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5">
            <div className="min-w-0">
              <div className="text-[22px] font-extrabold tracking-[-0.02em] text-[var(--ct)] leading-tight truncate">
                {from}
              </div>
              <div className="mt-0.5 inline-flex items-center gap-1 caption font-semibold tabular-nums">
                <PlaneTakeoff size={12} strokeWidth={2} />
                <span>{depTime || '--:--'}</span>
              </div>
            </div>

            <div className="flex flex-col items-center min-w-[78px] px-1">
              <div className="w-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--ct3)] shrink-0" />
                <span className="flex-1 border-t border-dashed border-[var(--divider)]" />
                <Plane size={15} strokeWidth={2} className="text-[var(--cat-flights,#2E86C1)] shrink-0" />
                <span className="flex-1 border-t border-dashed border-[var(--divider)]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--cat-flights,#2E86C1)] shrink-0" />
              </div>
              {duration && (
                <div className="caption font-semibold mt-1 tabular-nums">
                  {duration}
                </div>
              )}
            </div>

            <div className="min-w-0 text-right">
              <div className="text-[22px] font-extrabold tracking-[-0.02em] text-[var(--ct)] leading-tight truncate">
                {to}
              </div>
              <div className="mt-0.5 inline-flex items-center justify-end gap-1 caption font-semibold tabular-nums">
                <PlaneLanding size={12} strokeWidth={2} />
                <span>{arrTime || '--:--'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              {
                label: 'EXPENSE',
                value:
                  linkedExpense && linkedExpense.amount > 0
                    ? maskMoney(formatCurrency(linkedExpense.amount, linkedExpense.currency))
                    : 'Not set',
              },
              {
                label: 'DIRECTION',
                value: flight?.direction ? DIRECTION_LABEL[flight.direction].replace(' Flight', '') : 'Flight',
              },
              { label: 'PNR', value: flight?.pnr || '—' },
              { label: 'BOOKING', value: flight?.bookingCode || '—' },
              { label: 'TERMINAL', value: flight?.terminal || '—' },
              { label: 'GATE', value: flight?.gate || '—' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2 min-w-0"
              >
                <div className="caption font-bold uppercase tracking-wide mb-0.5">{item.label}</div>
                <div
                  className={`text-[14px] font-bold text-[var(--ct)] truncate tabular-nums${
                    item.label === 'PNR' || item.label === 'BOOKING' ? ' selectable' : ''
                  }`}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {place.notes && (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5">
              <div className="caption font-bold uppercase tracking-wide mb-0.5">NOTES</div>
              <p className="selectable text-[13px] text-[var(--ct)] whitespace-pre-line">{place.notes}</p>
            </div>
          )}
        </div>
      </EL15GlassDialog>
    </>
  );
};
