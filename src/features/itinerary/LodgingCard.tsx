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
import { CommentTriggerButton } from '../../components/collab/CommentTriggerButton';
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
  readOnly?: boolean;
  lastEditedLabel?: string | null;
  commentCount?: number;
  hasUnreadComments?: boolean;
  onOpenComments?: (place: Place) => void;
}

export const LodgingCard: React.FC<LodgingCardProps> = ({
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
    <EL05Card className="relative max-[699px]:!p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-[700px]:gap-3 min-w-0">
          <EL14IconTile bgColor="var(--cat-lodging)" fgColor="#FFFFFF">
            <Hotel size={18} strokeWidth={2} />
          </EL14IconTile>

          <div className="min-w-0">
            <h3 className="text-[15px] min-[700px]:text-[16px] font-bold text-[var(--ct)] truncate leading-snug">
              {hotelName}
            </h3>
            {(nights !== null || (linkedExpense && linkedExpense.amount > 0)) && (
              <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                {nights !== null && (
                  <EL02Chip
                    tone="neutral"
                    className="!bg-[var(--field)] max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
                    label={
                      <span className="tabular-nums">
                        {nights} {nights === 1 ? 'night' : 'nights'}
                      </span>
                    }
                  />
                )}
                <ExpenseBadge
                  expense={linkedExpense}
                  className="max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
                />
              </div>
            )}
          </div>
        </div>

        {!readOnly && (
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
              <MoreVertical size={17} strokeWidth={2} />
            </EL08IconButton>

            <GlassMenuPortal
              open={menuOpen}
              anchorRef={menuContainerRef}
              onClose={() => setMenuOpen(false)}
              width={200}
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
                className="w-full text-left text-[13px] font-semibold text-[var(--ct)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
              >
                <Pencil size={14} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
                <span>Edit lodging</span>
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
                <span>Remove lodging</span>
              </button>
            </GlassMenuPortal>
          </div>
        )}
      </div>

      {(checkInDate || checkOutDate || checkInTime || checkOutTime) && (
        <div className="mt-3 min-[700px]:mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5 min-w-0">
            <div className="flex items-center gap-1.5 text-[var(--ct2)] mb-1">
              <LogIn size={12} strokeWidth={2} />
              <span className="caption font-bold uppercase tracking-wide">Check-in</span>
            </div>
            <div className="flex items-baseline justify-between gap-1.5 min-[700px]:block min-w-0">
              <div className="text-[13.5px] min-[700px]:text-[14px] font-bold text-[var(--ct)] truncate tabular-nums">
                {checkInDate ? formatShortDisplayDate(checkInDate) : 'Not set'}
              </div>
              {checkInTime && (
                <div className="caption tabular-nums shrink-0 min-[700px]:mt-0.5">
                  {checkInTime}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5 min-w-0">
            <div className="flex items-center gap-1.5 text-[var(--ct2)] mb-1">
              <LogOut size={12} strokeWidth={2} />
              <span className="caption font-bold uppercase tracking-wide">Check-out</span>
            </div>
            <div className="flex items-baseline justify-between gap-1.5 min-[700px]:block min-w-0">
              <div className="text-[13.5px] min-[700px]:text-[14px] font-bold text-[var(--ct)] truncate tabular-nums">
                {checkOutDate ? formatShortDisplayDate(checkOutDate) : 'Not set'}
              </div>
              {checkOutTime && (
                <div className="caption tabular-nums shrink-0 min-[700px]:mt-0.5">
                  {checkOutTime}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {place.notes && (
        <p className="selectable mt-2.5 min-[700px]:mt-3 text-[13px] text-[var(--ct2)] line-clamp-2">
          {place.notes}
        </p>
      )}

      {(lastEditedLabel || onOpenComments) && (
        <div className="mt-2.5 pt-2.5 border-t border-dashed border-[var(--divider)] flex items-center justify-between gap-2 min-w-0">
          <span className="caption truncate">
            {lastEditedLabel ?? ''}
          </span>
          {onOpenComments && (
            <CommentTriggerButton
              compact
              count={commentCount}
              hasUnread={hasUnreadComments}
              ariaLabel={`Comments for ${hotelName}`}
              onClick={() => onOpenComments(place)}
            />
          )}
        </div>
      )}
    </EL05Card>
  );
};
