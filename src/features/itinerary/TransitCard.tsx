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
  GlassCard,
  GlassChip,
  GlassIconButton,
  GlassMenuPortal,
} from '../../components/glass';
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
}

export const TransitCard: React.FC<TransitCardProps> = ({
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

  const transit = place.transitDetails;
  const from = transit?.from || place.name;
  const to = transit?.to || '';
  const mode = transit?.mode;

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );


  return (
    <GlassCard padding="md" className="relative">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <span
            className="inline-flex items-center justify-center w-11 h-11 rounded-[16px] shrink-0"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
              border: '1px solid var(--tm-accent-tint-border)',
            }}
          >
            <TrainFront size={20} strokeWidth={2} />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
              {mode && <GlassChip tone="accent" label={mode} />}
              {place.time && (
                <GlassChip
                  tone="neutral"
                  icon={<Clock size={12} strokeWidth={2} />}
                  label={<span className="tabular-nums">{formatTime12h(place.time)}</span>}
                />
              )}
              <ExpenseBadge expense={linkedExpense} />
            </div>

            {to ? (
              <div className="flex items-center gap-2 flex-wrap text-[16px] font-bold text-[var(--tm-text)] leading-snug">
                <span>{from}</span>
                <ArrowRight size={16} strokeWidth={2} className="text-[var(--tm-text-secondary)] shrink-0" />
                <span>{to}</span>
              </div>
            ) : (
              <div className="text-[16px] font-bold text-[var(--tm-text)] leading-snug">
                {place.name}
              </div>
            )}

            {place.notes && (
              <p className="mt-1.5 text-[13px] font-medium text-[var(--tm-text-secondary)] line-clamp-2">
                {place.notes}
              </p>
            )}
          </div>
        </div>

        <div ref={menuContainerRef} className="relative shrink-0">
          <GlassIconButton
            variant="ghost"
            aria-label="Transit options"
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
            ariaLabel="Transit options"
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
              <span>Edit transit</span>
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
              <span>Remove transit</span>
            </button>
          </GlassMenuPortal>
        </div>
      </div>
    </GlassCard>
  );
};
