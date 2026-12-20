import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  FolderInput,
  MoreVertical,
  Pencil,
  TrainFront,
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
import { formatTime12h, getDateForTripDay } from './placeCategories';

interface TransitCardProps {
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

export const TransitCard: React.FC<TransitCardProps> = ({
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

  const transit = place.transitDetails;
  const from = transit?.from || place.name;
  const to = transit?.to || '';
  const mode = transit?.mode;

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );

  return (
    <EL05Card className="relative max-[699px]:!p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-[700px]:gap-3 min-w-0 flex-1">
          <EL14IconTile bgColor="var(--cat-transit)" fgColor="#FFFFFF">
            <TrainFront size={18} strokeWidth={2} />
          </EL14IconTile>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
              {mode && (
                <EL02Chip
                  tone="accent"
                  label={mode}
                  className="!bg-[var(--tint)] max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
                />
              )}
              {place.time && (
                <EL02Chip
                  tone="neutral"
                  icon={<Clock size={12} strokeWidth={2} />}
                  label={<span className="tabular-nums">{formatTime12h(place.time)}</span>}
                  className="!bg-[var(--field)] max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
                />
              )}
              <ExpenseBadge
                expense={linkedExpense}
                className="max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
              />
            </div>

            {to ? (
              <div className="flex items-center gap-1.5 min-[700px]:gap-2 flex-wrap text-[15px] min-[700px]:text-[16px] font-bold text-[var(--ct)] leading-snug">
                <span>{from}</span>
                <ArrowRight size={15} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
                <span>{to}</span>
              </div>
            ) : (
              <div className="text-[15px] min-[700px]:text-[16px] font-bold text-[var(--ct)] leading-snug">
                {place.name}
              </div>
            )}

            {place.notes && (
              <p className="selectable mt-1.5 text-[13px] text-[var(--ct2)] line-clamp-2">
                {place.notes}
              </p>
            )}

            {(lastEditedLabel || onOpenComments) && (
              <div className="mt-2 flex items-center justify-between gap-2 min-w-0">
                <span className="caption truncate">
                  {lastEditedLabel ?? ''}
                </span>
                {onOpenComments && (
                  <CommentTriggerButton
                    compact
                    count={commentCount}
                    hasUnread={hasUnreadComments}
                    ariaLabel={`Comments for ${place.name}`}
                    onClick={() => onOpenComments(place)}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {!readOnly && (
          <div ref={menuContainerRef} className="relative shrink-0">
            <EL08IconButton
              variant="ghost"
              aria-label="Transit options"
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
              width={200}
              maxHeight={260}
              ariaLabel="Transit options"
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
                <span>Edit transit</span>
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
                <span>Remove transit</span>
              </button>
            </GlassMenuPortal>
          </div>
        )}
      </div>
    </EL05Card>
  );
};
