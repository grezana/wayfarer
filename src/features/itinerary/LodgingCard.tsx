import React, { useRef, useState } from 'react';
import {
  FolderInput,
  Hotel,
  LogIn,
  LogOut,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Expense, Place } from '../../db';
import {
  EL02Chip,
  EL05Card,
  EL08IconButton,
  EL14IconTile,
  GlassMenuPortal,
} from '../../components/glass';
import { ExpenseBadge } from './ExpenseBadge';
import {
  computeNights,
  formatShortDisplayDate,
  formatTime12h,
  getDateForTripDay,
} from './placeCategories';

interface LodgingCardProps {
  place: Place;
  linkedExpense?: Expense;
  totalDays: number;
  tripStartDate: string;
  onEdit: (place: Place) => void;
  onMoveToDay: (place: Place, targetDay: number) => void;
  onDelete: (place: Place) => void;
}

export const LodgingCard: React.FC<LodgingCardProps> = ({
  place,
  linkedExpense,
  totalDays,
  tripStartDate,
  onEdit,
  onMoveToDay,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const lodging = place.lodgingDetails;
  const hotelName = lodging?.hotelName || place.name;
  const checkInDate = lodging?.checkInDate;
  const checkInTime = formatTime12h(lodging?.checkInTime || place.time);
  const checkOutDate = lodging?.checkOutDate;
  const checkOutTime = formatTime12h(lodging?.checkOutTime);
  const nights = computeNights(checkInDate, checkOutDate);

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );

  return (
    <EL05Card className="relative">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <EL14IconTile
            style={{
              backgroundColor: 'color-mix(in srgb, var(--cat-lodging) 18%, transparent)',
              color: 'var(--cat-lodging)',
            }}
          >
            <Hotel size={20} strokeWidth={2} />
          </EL14IconTile>

          <div className="min-w-0">
            <h3 className="text-[16px] font-bold text-[var(--t)] truncate leading-snug">
              {hotelName}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              {nights !== null && (
                <EL02Chip
                  tone="neutral"
                  label={
                    <span className="tabular-nums">
                      {nights} {nights === 1 ? 'night' : 'nights'}
                    </span>
                  }
                />
              )}
              <ExpenseBadge expense={linkedExpense} />
            </div>
          </div>
        </div>

        <div ref={menuContainerRef} className="relative shrink-0">
          <EL08IconButton
            variant="ghost"
            aria-label="Lodging options"
            aria-expanded={menuOpen}
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
          >
            <MoreVertical size={18} strokeWidth={2} />
          </EL08IconButton>

          <GlassMenuPortal
            open={menuOpen}
            anchorRef={menuContainerRef}
            onClose={() => setMenuOpen(false)}
            width={168}
            maxHeight={260}
            ariaLabel="Lodging options"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onEdit(place);
              }}
              className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--t)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
            >
              <Pencil size={14} strokeWidth={2} className="text-[var(--t2)] shrink-0" />
              <span>Edit lodging</span>
            </button>

            <div className="my-0.5 h-px bg-[var(--glass-b)] opacity-50" />
            <span className="label px-2.5 py-1">Move to day</span>

            {dayOptions.map((targetDay) => (
              <button
                key={targetDay}
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onMoveToDay(place, targetDay);
                }}
                className="flex items-center justify-between gap-2 w-full min-h-[34px] px-2.5 rounded-[12px] text-left hover:bg-[var(--tint)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <FolderInput size={13} strokeWidth={2} className="text-[var(--t2)] shrink-0" />
                  <span className="text-[12.5px] font-semibold text-[var(--t)] truncate">
                    {targetDay === 0 ? 'Ideas' : `Day ${targetDay}`}
                  </span>
                </span>
                <span className="text-[10.5px] font-medium text-[var(--t2)] shrink-0 tabular-nums">
                  {targetDay === 0 ? '' : getDateForTripDay(tripStartDate, targetDay)}
                </span>
              </button>
            ))}

            <div className="my-0.5 h-px bg-[var(--glass-b)] opacity-50" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onDelete(place);
              }}
              className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--danger)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
            >
              <Trash2 size={14} strokeWidth={2} className="shrink-0" />
              <span>Remove lodging</span>
            </button>
          </GlassMenuPortal>
        </div>
      </div>

      {(checkInDate || checkOutDate || checkInTime || checkOutTime) && (
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="glass tile min-w-0">
            <div className="flex items-center gap-1.5 text-[var(--t2)] mb-1">
              <LogIn size={13} strokeWidth={2} />
              <span className="label">Check-in</span>
            </div>
            <div className="text-[14px] font-bold text-[var(--t)] truncate tabular-nums">
              {checkInDate ? formatShortDisplayDate(checkInDate) : 'Not set'}
            </div>
            {checkInTime && (
              <div className="text-[12px] text-[var(--t2)] tabular-nums mt-0.5">
                {checkInTime}
              </div>
            )}
          </div>

          <div className="glass tile min-w-0">
            <div className="flex items-center gap-1.5 text-[var(--t2)] mb-1">
              <LogOut size={13} strokeWidth={2} />
              <span className="label">Check-out</span>
            </div>
            <div className="text-[14px] font-bold text-[var(--t)] truncate tabular-nums">
              {checkOutDate ? formatShortDisplayDate(checkOutDate) : 'Not set'}
            </div>
            {checkOutTime && (
              <div className="text-[12px] text-[var(--t2)] tabular-nums mt-0.5">
                {checkOutTime}
              </div>
            )}
          </div>
        </div>
      )}

      {place.notes && (
        <p className="mt-3 text-[13px] text-[var(--t2)] line-clamp-2">{place.notes}</p>
      )}
    </EL05Card>
  );
};
