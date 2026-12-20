import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  FolderInput,
  GripVertical,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Expense, Place, PlaceStatus } from '../../db';
import {
  EL02Chip,
  EL08IconButton,
  EL14IconTile,
  GlassMenuPortal,
  type GlassChipTone,
} from '../../components/glass';
import { CommentTriggerButton } from '../../components/collab/CommentTriggerButton';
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
  readOnly?: boolean;
  lastEditedLabel?: string | null;
  commentCount?: number;
  hasUnreadComments?: boolean;
  onOpenComments?: (place: Place) => void;
}

function getStatusChipTone(status: PlaceStatus): GlassChipTone {
  if (status === 'completed') return 'accent';
  if (status === 'cancelled') return 'danger';
  return 'neutral';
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
  readOnly = false,
  lastEditedLabel,
  commentCount = 0,
  hasUnreadComments = false,
  onOpenComments,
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
    <div
      draggable={!readOnly}
      onDragStart={!readOnly ? onDragStart : undefined}
      onDragOver={!readOnly ? onDragOver : undefined}
      onDrop={!readOnly ? onDrop : undefined}
      onDragEnd={!readOnly ? onDragEnd : undefined}
      className={[
        'list-item relative !py-3 !items-start transition-colors duration-150',
        !readOnly ? 'hover:bg-[var(--surface)]/50' : '',
        isDragging ? 'opacity-45' : 'opacity-100',
        isDropTarget ? 'ring-2 ring-inset ring-[var(--accent)] bg-[var(--tint)]/30' : '',
      ].join(' ')}
    >
      {/* Drag grip + 36px Iris colored IconTile with numbered sequence badge */}
      <div className="flex items-center gap-1.5 pt-0.5 shrink-0">
        {!readOnly && (
          <span
            aria-hidden="true"
            className="text-[var(--ct3)] cursor-grab active:cursor-grabbing py-1.5 -ml-1"
          >
            <GripVertical size={15} strokeWidth={2} />
          </span>
        )}
        <div className="relative shrink-0">
          <EL14IconTile bgColor={meta.color} fgColor="#FFFFFF">
            {getCategoryLucideIcon(place.category, 17)}
          </EL14IconTile>
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold bg-[var(--elevated)] text-[var(--ct)] border border-[var(--divider)] tabular-nums shadow-sm"
          >
            {index + 1}
          </span>
        </div>
      </div>

      {/* Center clickable stop summary */}
      <div
        role={!readOnly ? 'button' : undefined}
        tabIndex={!readOnly ? 0 : undefined}
        onClick={() => {
          if (!readOnly && !menuOpen) onEdit(place);
        }}
        onKeyDown={(e) => {
          if (readOnly) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEdit(place);
          }
        }}
        className={[
          'flex-1 min-w-0 py-0.5 text-left',
          !readOnly ? 'cursor-pointer' : '',
        ].join(' ')}
      >
        <h3
          className={[
            'text-[15px] min-[700px]:text-[15.5px] font-bold text-[var(--ct)] leading-snug break-words',
            showStatus && activeStatus === 'cancelled' ? 'line-through opacity-60' : '',
          ].join(' ')}
        >
          {place.name}
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
          <EL02Chip
            tone="neutral"
            label={meta.label}
            className="!bg-[var(--field)] max-[699px]:!h-[26px] max-[699px]:!px-2.5 max-[699px]:!text-[11.5px]"
          />
          {showStatus && (
            <EL02Chip
              tone={getStatusChipTone(activeStatus)}
              icon={getPlaceStatusLucideIcon(activeStatus, 12)}
              label={statusMeta.label}
              className={[
                activeStatus === 'completed'
                  ? '!bg-[var(--tint)]'
                  : activeStatus === 'plan'
                    ? '!bg-[var(--field)]'
                    : '',
                'max-[699px]:!h-[26px] max-[699px]:!px-2.5 max-[699px]:!text-[11.5px]',
              ]
                .filter(Boolean)
                .join(' ')}
            />
          )}
          {place.time && (
            <EL02Chip
              tone="neutral"
              icon={<Clock size={11} strokeWidth={2} />}
              label={<span className="tabular-nums">{place.time}</span>}
              className="!bg-[var(--field)] max-[699px]:!h-[26px] max-[699px]:!px-2.5 max-[699px]:!text-[11.5px]"
            />
          )}
          <ExpenseBadge
            expense={linkedExpense}
            className="max-[699px]:!h-[26px] max-[699px]:!px-2.5 max-[699px]:!text-[11.5px]"
          />
        </div>

        {place.notes && (
          <p className="selectable mt-1.5 text-[13px] text-[var(--ct2)] line-clamp-2">
            {place.notes}
          </p>
        )}

        {(lastEditedLabel || onOpenComments) && (
          <div
            className="mt-2 flex items-center justify-between gap-2 min-w-0"
            onClick={(e) => e.stopPropagation()}
          >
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

      {/* Trailing actions: Overflow menu + subtle chevron */}
      {!readOnly && (
        <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
          <div ref={menuContainerRef} className="relative">
            <EL08IconButton
              variant="ghost"
              aria-label="Stop options"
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
              maxHeight={300}
              ariaLabel="Stop options"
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
                <span>Edit stop</span>
              </button>

              {showStatus && (
                <>
                  <div className="divider !h-px !p-0 my-1 shrink-0" />
                  <span className="caption font-bold uppercase tracking-wide !h-auto !py-1.5">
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
                          'justify-between w-full text-left text-[13px] transition-colors cursor-pointer',
                          isSelected
                            ? 'bg-[var(--surface)] text-[var(--accent)] font-bold'
                            : 'text-[var(--ct)] font-medium hover:bg-[var(--surface)]',
                        ].join(' ')}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={
                              opt.value === 'cancelled'
                                ? 'text-[var(--danger)]'
                                : opt.value === 'completed'
                                  ? 'text-[var(--accent)]'
                                  : 'text-[var(--ct2)]'
                            }
                          >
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
                <span>Remove stop</span>
              </button>
            </GlassMenuPortal>
          </div>
          <ChevronRight
            size={17}
            strokeWidth={2}
            className="text-[var(--ct3)] shrink-0 -mr-1 pointer-events-none"
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
};
