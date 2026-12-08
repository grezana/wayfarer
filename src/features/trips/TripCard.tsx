import React, { useRef, useState } from 'react';
import { Calendar, MapPin, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import type { Trip } from '../../db';
import { GlassChip, GlassMenuPortal } from '../../components/glass';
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

function getDaysLeftBadge(
  startDate: string,
  endDate: string
): { label: string; tone: 'accent' | 'success' | 'neutral' } {
  const daysDuration = getTripDurationDays(startDate, endDate);
  const cleanStart = startDate?.replace(/\s*\([^)]*\)/g, '').trim();
  const cleanEnd = (endDate || startDate)?.replace(/\s*\([^)]*\)/g, '').trim();
  if (!cleanStart) {
    return {
      label: `${daysDuration} ${daysDuration === 1 ? 'day' : 'days'}`,
      tone: 'accent',
    };
  }

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startMidnight = new Date(`${cleanStart}T00:00:00`).getTime();
  const endMidnight = new Date(`${cleanEnd}T00:00:00`).getTime();

  if (Number.isNaN(startMidnight)) {
    return {
      label: `${daysDuration} ${daysDuration === 1 ? 'day' : 'days'}`,
      tone: 'accent',
    };
  }

  const diffDays = Math.round((startMidnight - todayMidnight) / (1000 * 60 * 60 * 24));

  if (diffDays > 1) {
    return { label: `${diffDays} days left`, tone: 'accent' };
  }
  if (diffDays === 1) {
    return { label: '1 day left', tone: 'accent' };
  }
  if (diffDays === 0) {
    return { label: 'Starts today', tone: 'success' };
  }
  if (!Number.isNaN(endMidnight) && endMidnight >= todayMidnight) {
    return { label: `In progress · ${daysDuration}d`, tone: 'success' };
  }
  return {
    label: `${daysDuration} ${daysDuration === 1 ? 'day' : 'days'}`,
    tone: 'neutral',
  };
}

const COVER_AMBIENT_MAP: Record<string, { primary: string; secondary: string }> = {
  'teal-lagoon': { primary: '0, 158, 154', secondary: '10, 59, 82' },
  'sunset-coral': { primary: '201, 48, 44', secondary: '180, 92, 58' },
  'alpine-fjord': { primary: '31, 95, 214', secondary: '28, 46, 82' },
  'bamboo-grove': { primary: '46, 139, 78', secondary: '16, 52, 56' },
  'amber-dunes': { primary: '201, 110, 8', secondary: '90, 46, 54' },
  'twilight-plum': { primary: '124, 92, 224', secondary: '20, 38, 72' },
};

function resolveAmbientPalette(cover?: string): {
  primaryRgb: string;
  secondaryRgb: string;
  imageUrl: string | null;
} {
  if (cover && COVER_AMBIENT_MAP[cover]) {
    const entry = COVER_AMBIENT_MAP[cover];
    return { primaryRgb: entry.primary, secondaryRgb: entry.secondary, imageUrl: null };
  }
  if (cover && !cover.startsWith('linear-gradient')) {
    return { primaryRgb: '31, 95, 214', secondaryRgb: '28, 46, 82', imageUrl: cover };
  }
  const fallback = COVER_AMBIENT_MAP['teal-lagoon'];
  return { primaryRgb: fallback.primary, secondaryRgb: fallback.secondary, imageUrl: null };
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

  const badge = getDaysLeftBadge(trip.startDate, trip.endDate);
  const ambient = resolveAmbientPalette(trip.cover);
  const durationDays = getTripDurationDays(trip.startDate, trip.endDate);


  return (
    <div
      className="tm-glass-surface group relative flex flex-col justify-between overflow-hidden rounded-[32px] min-h-[218px] transition-transform duration-200 ease-out hover:-translate-y-0.5"
      style={{
        backgroundImage: `radial-gradient(88% 92% at 14% 10%, rgba(${ambient.primaryRgb}, 0.24) 0%, rgba(${ambient.primaryRgb}, 0.06) 52%, transparent 80%), radial-gradient(78% 82% at 92% 20%, rgba(${ambient.secondaryRgb}, 0.16) 0%, transparent 72%)`,
      }}
    >
      {ambient.imageUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 dark:opacity-35"
          style={{
            backgroundImage: `url("${ambient.imageUrl}")`,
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
        className="relative z-10 flex h-full w-full flex-col justify-between p-6 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--tm-accent)]"
      >
        {/* Top Row: Days-left chip + duration */}
        <div className="flex items-center gap-2 pr-12">
          <GlassChip tone={badge.tone} label={badge.label} />
          <span className="tm-label text-[var(--tm-text-secondary)]">
            {durationDays} {durationDays === 1 ? 'day' : 'days'}
          </span>
        </div>

        {/* Middle: Name (24px/800) + MapPin + Destination */}
        <div className="mt-5 mb-4 min-w-0">
          <h2
            className="text-[24px] font-extrabold leading-[1.2] tracking-[-0.025em] text-[var(--tm-text)] truncate"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            {trip.name}
          </h2>
          <div className="mt-2 flex items-center gap-2 text-[var(--tm-text-secondary)] min-w-0">
            <MapPin
              size={17}
              strokeWidth={2}
              className="shrink-0 text-[var(--tm-accent)]"
              aria-hidden="true"
            />
            <span className="text-[14px] font-medium truncate">{trip.destination}</span>
          </div>
        </div>

        {/* Bottom Hairline: Calendar + Dates left, Budget chip right */}
        <div className="flex items-center justify-between gap-2.5 pt-3.5 border-t border-[var(--tm-glass-border)]/70">
          <div className="flex items-center gap-1.5 text-[var(--tm-text-secondary)] min-w-0">
            <Calendar size={15} strokeWidth={2} className="shrink-0" aria-hidden="true" />
            <span className="text-[12px] font-medium tabular-nums truncate">
              {formatFromToDate(trip.startDate, trip.endDate)}
            </span>
          </div>

          <GlassChip
            tone="accent"
            label={
              <span className="tabular-nums">
                {formatCurrency(trip.budget, trip.currency)}
              </span>
            }
          />
        </div>
      </button>

      {/* Top-right 44px glass overflow menu button */}
      <div ref={menuContainerRef} className="absolute top-4 right-4 z-20">
        <button
          type="button"
          aria-label="Trip options"
          aria-expanded={menuOpen}
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((prev) => !prev);
          }}
          style={{
            background: 'var(--tm-glass-fill)',
            border: '1px solid var(--tm-glass-border)',
            backdropFilter: 'var(--tm-glass-blur)',
            WebkitBackdropFilter: 'var(--tm-glass-blur)',
            boxShadow: 'var(--tm-glass-highlight)',
          }}
          className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-full text-[var(--tm-text)] cursor-pointer transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]"
        >
          <MoreVertical size={18} strokeWidth={2} />
        </button>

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
            className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--tm-text)] hover:bg-[var(--tm-accent-tint)] transition-colors cursor-pointer"
          >
            <Pencil size={14} strokeWidth={2} className="text-[var(--tm-text-secondary)] shrink-0" />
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
            className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer"
          >
            <Trash2 size={14} strokeWidth={2} className="shrink-0" />
            <span>Delete</span>
          </button>
        </GlassMenuPortal>
      </div>
    </div>
  );
};
