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
  EL02Chip,
  EL05Card,
  EL08IconButton,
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
  if (status === 'completed') return 'success';
  if (status === 'cancelled') return 'danger';
  return 'accent';
}

function getStopBadgeColor(category: Place['category'], fallbackColor: string): string {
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
  const badgeColor = getStopBadgeColor(place.category, meta.color);
  const showStatus = supportsPlaceStatus(place.category);
  const activeStatus: PlaceStatus = place.status ?? 'plan';
  const statusMeta = getPlaceStatusMeta(activeStatus);

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );

  return (
    <EL05Card
      draggable={!readOnly}
      onDragStart={!readOnly ? onDragStart : undefined}
      onDragOver={!readOnly ? onDragOver : undefined}
      onDrop={!readOnly ? onDrop : undefined}
      onDragEnd={!readOnly ? onDragEnd : undefined}
      className={[
        'relative transition-all duration-150 max-[699px]:!p-3 max-[699px]:!rounded-[var(--r-tile)]',
        !readOnly ? 'cursor-grab active:cursor-grabbing' : '',
        isDragging ? 'opacity-45' : 'opacity-100',
        isDropTarget ? 'ring-2 ring-[var(--a)]' : '',
      ].join(' ')}
    >
      <div className="flex items-start gap-2.5 min-[700px]:gap-3">
        {/* Drag handle & numbered badge */}
        <div className="flex flex-col items-center gap-1 min-[700px]:gap-1.5 pt-0.5 text-[var(--t2)] shrink-0">
          {!readOnly && (
            <GripVertical
              size={15}
              strokeWidth={2}
              className="opacity-60 min-[700px]:w-[17px] min-[700px]:h-[17px]"
            />
          )}
          <span
            className="inline-flex items-center justify-center w-[22px] h-[22px] min-[700px]:w-6 min-[700px]:h-6 rounded-full text-[11px] min-[700px]:text-[12px] font-bold text-white tabular-nums"
            style={{ backgroundColor: badgeColor }}
          >
            {index + 1}
          </span>
        </div>

        {/* Center content */}
        <div className="flex-1 min-w-0">
          <h3
            className={[
              'text-[14.5px] min-[700px]:text-[16px] font-bold text-[var(--t)] leading-snug break-words',
              showStatus && activeStatus === 'cancelled' ? 'line-through opacity-65' : '',
            ].join(' ')}
          >
            {place.name}
          </h3>

          <div className="mt-1.5 flex items-center gap-1 min-[700px]:gap-1.5 flex-wrap">
            <EL02Chip
              tone="neutral"
              icon={getCategoryLucideIcon(place.category, 12)}
              label={meta.label}
              className="max-[699px]:!px-2 max-[699px]:!py-[2.5px] max-[699px]:!text-[11px]"
            />
            {showStatus && (
              <EL02Chip
                tone={getStatusChipTone(activeStatus)}
                icon={getPlaceStatusLucideIcon(activeStatus, 12)}
                label={statusMeta.label}
                className="max-[699px]:!px-2 max-[699px]:!py-[2.5px] max-[699px]:!text-[11px]"
              />
            )}
            {place.time && (
              <EL02Chip
                tone="neutral"
                icon={<Clock size={11} strokeWidth={2} />}
                label={<span className="tabular-nums">{place.time}</span>}
                className="max-[699px]:!px-2 max-[699px]:!py-[2.5px] max-[699px]:!text-[11px]"
              />
            )}
            <ExpenseBadge
              expense={linkedExpense}
              className="max-[699px]:!px-2 max-[699px]:!py-[2.5px] max-[699px]:!text-[11px]"
            />
          </div>

          {place.notes && (
            <p className="mt-1 min-[700px]:mt-1.5 text-[12px] min-[700px]:text-[13px] text-[var(--t2)] line-clamp-2">
              {place.notes}
            </p>
          )}

          {(lastEditedLabel || onOpenComments) && (
            <div className="mt-2 flex items-center justify-between gap-2 min-w-0">
              <span className="text-[11px] font-medium text-[var(--t2)] truncate">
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

        {/* Overflow menu button (EL-08) */}
        {!readOnly && (
          <div ref={menuContainerRef} className="relative shrink-0">
          <EL08IconButton
            variant="ghost"
            aria-label="Stop options"
            aria-expanded={menuOpen}
            className="max-[699px]:!w-9 max-[699px]:!h-9"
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
              className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--t)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
            >
              <Pencil size={14} strokeWidth={2} className="text-[var(--t2)] shrink-0" />
              <span>Edit stop</span>
            </button>

            {showStatus && (
              <>
                <div className="my-0.5 h-px bg-[var(--glass-b)] opacity-50" />
                <span className="label px-2.5 py-1">Status</span>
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
                          ? 'bg-[var(--tint)] text-[var(--a)] font-bold'
                          : 'text-[var(--t)] font-medium hover:bg-[var(--tint)]',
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
              <span>Remove stop</span>
            </button>
          </GlassMenuPortal>
          </div>
        )}
      </div>
    </EL05Card>
  );
};
