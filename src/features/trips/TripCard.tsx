import React, { useRef, useState } from 'react';
import { Calendar, MapPin, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import type { Trip } from '../../db';
import { EL02Chip, EL05Card, EL08IconButton, GlassMenuPortal } from '../../components/glass';
import { formatCurrency, getTripDurationDays } from './tripCovers';

function formatFromToDate(startDate: string, endDate: string): string {
  const cleanStart = startDate?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
  const cleanEnd = endDate?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
  if (!cleanStart || !cleanEnd) return '';

  const start = new Date(`${cleanStart}T00:00:00`);
  const end = new Date(`${cleanEnd}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${cleanStart} – ${cleanEnd}`.replace(/\s*\([^)]*\)/g, '').trim();
  }

  const sameYear = start.getFullYear() === end.getFullYear();

  const startStr = start.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });

  const endStr = end.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return `${startStr} – ${endStr}`.replace(/\s*\([^)]*\)/g, '').trim();
}

/**
 * Maps trip cover preset IDs strictly to THM-01..06 tokens in tripmate-theme.css.
 */
const THEME_TOKEN_MAP: Record<string, string> = {
  'teal-lagoon': 'var(--thm-1)',
  'sunset-coral': 'var(--thm-2)',
  'alpine-fjord': 'var(--thm-3)',
  'bamboo-grove': 'var(--thm-4)',
  'amber-dunes': 'var(--thm-5)',
  'twilight-plum': 'var(--thm-6)',
};

function resolveThemeToken(cover?: string): { themeVar: string; imageUrl: string | null } {
  if (cover && THEME_TOKEN_MAP[cover]) {
    return { themeVar: THEME_TOKEN_MAP[cover], imageUrl: null };
  }
  if (cover && !cover.startsWith('linear-gradient')) {
    return { themeVar: 'var(--thm-3)', imageUrl: cover };
  }
  return { themeVar: 'var(--thm-1)', imageUrl: null };
}

interface TripCardProps {
  trip: Trip;
  onSelect: (trip: Trip) => void;
  onEdit: (trip: Trip) => void;
  onDelete: (trip: Trip) => void;
}

export const TripCard: React.FC<TripCardProps> = ({
  trip,
  onSelect,
  onEdit,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const { themeVar, imageUrl } = resolveThemeToken(trip.cover);
  const durationDays = getTripDurationDays(trip.startDate, trip.endDate);

  return (
    <EL05Card
      padding="none"
      interactive
      themeColor={themeVar}
      className="group relative flex flex-col justify-between overflow-hidden min-h-[218px]"
    >
      {imageUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 dark:opacity-35"
          style={{
            backgroundImage: `url("${imageUrl}")`,
            maskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0.08) 100%)',
            WebkitMaskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0.08) 100%)',
          }}
        />
      )}

      {/* Full-card clickable area */}
      <button
        type="button"
        onClick={() => onSelect(trip)}
        className="relative z-10 flex h-full w-full flex-col justify-between p-[22px] text-left cursor-pointer"
      >
        {/* Top Row: Total trip days chip (EL-02) */}
        <div className="flex items-center gap-2 pr-12">
          <EL02Chip
            tone="accent"
            label={`${durationDays} ${durationDays === 1 ? 'day' : 'days'}`}
          />
        </div>

        {/* Middle: Name (.card-title 24px/800) + MapPin + Destination */}
        <div className="mt-5 mb-4 min-w-0">
          <h2 className="card-title text-[var(--t)] truncate">{trip.name}</h2>
          <div className="mt-2 flex items-center gap-2 text-[var(--t2)] min-w-0">
            <MapPin
              size={16}
              strokeWidth={2}
              className="shrink-0 text-[var(--a)]"
              aria-hidden="true"
            />
            <span className="text-[14px] font-medium truncate">{trip.destination}</span>
          </div>
        </div>

        {/* Bottom Row: Calendar + Dates left, Budget chip (EL-02 .chip--price) right */}
        <div className="flex items-center justify-between gap-2.5 pt-3.5 border-t border-[var(--glass-b)]">
          <div className="flex items-center gap-1.5 text-[var(--t2)] min-w-0">
            <Calendar size={15} strokeWidth={2} className="shrink-0" aria-hidden="true" />
            <span className="text-[12px] font-medium tabular-nums truncate">
              {formatFromToDate(trip.startDate, trip.endDate)}
            </span>
          </div>

          <EL02Chip
            tone="accent"
            label={
              <span className="tabular-nums">
                {formatCurrency(trip.budget, trip.currency)}
              </span>
            }
          />
        </div>
      </button>

      {/* Top-right overflow menu button (EL-08 IconButton) */}
      <div ref={menuContainerRef} className="absolute top-4 right-4 z-20">
        <EL08IconButton
          variant="glass"
          aria-label="Trip options"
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
          width={148}
          maxHeight={160}
          offsetY={6}
          ariaLabel="Trip options"
        >
          <button
            type="button"
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(false);
              onEdit(trip);
            }}
            className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--t)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
          >
            <Pencil size={14} strokeWidth={2} className="text-[var(--t2)] shrink-0" />
            <span>Edit trip</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(false);
              onDelete(trip);
            }}
            className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--danger)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
          >
            <Trash2 size={14} strokeWidth={2} className="shrink-0" />
            <span>Delete</span>
          </button>
        </GlassMenuPortal>
      </div>
    </EL05Card>
  );
};
