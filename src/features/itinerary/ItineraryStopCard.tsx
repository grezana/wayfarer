import React, { useRef, useState } from 'react';
import {
  Check,
  Clock,
  FolderInput,
  GripVertical,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Expense, Place, PlaceStatus } from '../../db';
import {
  GlassCard,
  GlassChip,
  GlassIconButton,
  GlassMenuPortal,
  type GlassChipTone,
} from '../../components/glass';
import { ExpenseBadge } from './ExpenseBadge';
import {
  PLACE_STATUS_OPTIONS,
  getCategoryLucideIcon,
  getCategoryMeta,
  getDateForTripDay,
  getPlaceStatusLucideIcon,
  getPlaceStatusMeta,
  supportsPlaceStatus,
} from './placeCategories';

interface ItineraryStopCardProps {
  place: Place;
  linkedExpense?: Expense;
  index: number;
  totalDays: number;
  tripStartDate: string;
  isDragging: boolean;
  isDropTarget: boolean;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  onEdit: (place: Place) => void;
  onChangeStatus: (place: Place, status: PlaceStatus) => void;
  onMoveToDay: (place: Place, targetDay: number) => void;
  onDelete: (place: Place) => void;
}

function getStatusChipTone(status: PlaceStatus): GlassChipTone {
  if (status === 'completed') return 'success';
  if (status === 'cancelled') return 'danger';
  return 'accent';
}

export const ItineraryStopCard: React.FC<ItineraryStopCardProps> = ({
  place,
  linkedExpense,
  index,
  totalDays,
  tripStartDate,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onEdit,
  onChangeStatus,
  onMoveToDay,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const meta = getCategoryMeta(place.category);
  const showStatus = supportsPlaceStatus(place.category);
  const activeStatus: PlaceStatus = place.status ?? 'plan';
  const statusMeta = getPlaceStatusMeta(activeStatus);

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );


  return (
    <GlassCard
      padding="md"
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={[
        'relative cursor-grab active:cursor-grabbing transition-all duration-150',
        isDragging ? 'opacity-45' : 'opacity-100',
        isDropTarget ? 'ring-2 ring-[var(--tm-accent)]' : '',
      ].join(' ')}
    >
      <div className="flex items-start gap-3">
        {/* Drag handle & numbered badge */}
        <div className="flex flex-col items-center gap-1.5 pt-0.5 text-[var(--tm-text-secondary)] shrink-0">
          <GripVertical size={17} strokeWidth={2} className="opacity-60" />
          <span
            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-bold text-white tabular-nums"
            style={{ backgroundColor: meta.color }}
          >
            {index + 1}
          </span>
        </div>

        {/* Center content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-2 flex-wrap">
            <GlassChip
              tone="neutral"
              icon={getCategoryLucideIcon(place.category, 13)}
              label={meta.label}
            />
            {showStatus && (
              <GlassChip
                tone={getStatusChipTone(activeStatus)}
                icon={getPlaceStatusLucideIcon(activeStatus, 13)}
                label={statusMeta.label}
              />
            )}
            {place.time && (
              <GlassChip
                tone="neutral"
                icon={<Clock size={12} strokeWidth={2} />}
                label={<span className="tabular-nums">{place.time}</span>}
              />
            )}
            <ExpenseBadge expense={linkedExpense} />
          </div>

          <h3
            className={[
              'text-[16px] font-bold text-[var(--tm-text)] leading-snug break-words',
              showStatus && activeStatus === 'cancelled'
                ? 'line-through opacity-65'
                : '',
            ].join(' ')}
          >
            {place.name}
          </h3>

          {place.notes && (
            <p className="mt-1 text-[13px] font-medium text-[var(--tm-text-secondary)] line-clamp-2">
              {place.notes}
            </p>
          )}
        </div>

        {/* Overflow menu button */}
        <div ref={menuContainerRef} className="relative shrink-0">
          <GlassIconButton
            variant="ghost"
            aria-label="Stop options"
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
            width={172}
            maxHeight={290}
            ariaLabel="Stop options"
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
              <span>Edit stop</span>
            </button>

            {showStatus && (
              <>
                <div className="my-0.5 h-px bg-[var(--tm-glass-border)] opacity-50" />
                <span className="tm-label px-2.5 py-1 text-[10px] text-[var(--tm-text-secondary)]">
                  Status
                </span>
                {PLACE_STATUS_OPTIONS.map((opt) => {
                  const isSelected = activeStatus === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setMenuOpen(false);
                        if (opt.value !== activeStatus) {
                          onChangeStatus(place, opt.value);
                        }
                      }}
                      className={[
                        'flex items-center justify-between gap-2 w-full min-h-[34px] px-2.5 rounded-[12px] text-left text-[12.5px] transition-colors cursor-pointer',
                        isSelected
                          ? 'bg-[var(--tm-accent-tint)] text-[var(--tm-accent)] font-bold'
                          : 'text-[var(--tm-text)] font-medium hover:bg-[var(--tm-accent-tint)]',
                      ].join(' ')}
                    >
                      <span className="flex items-center gap-2">
                        <span style={{ color: opt.color }}>
                          {getPlaceStatusLucideIcon(opt.value, 14)}
                        </span>
                        <span>{opt.label}</span>
                      </span>
                      {isSelected && <Check size={14} strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </>
            )}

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
              <span>Remove stop</span>
            </button>
          </GlassMenuPortal>
        </div>
      </div>
    </GlassCard>
  );
};
