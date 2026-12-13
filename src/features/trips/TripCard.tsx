import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Cloud,
  Eye,
  MapPin,
  MoreVertical,
  Pencil,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import {
  canEditTrip,
  canViewTripBudget,
  getTripRole,
  isTripOwner,
  type Trip,
} from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import { EL02Chip, EL05Card, EL08IconButton, GlassMenuPortal } from '../../components/glass';
import { MemberAvatarStack } from '../../components/collab/MemberAvatarStack';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import { convertTripBudgetToCurrency } from '../expenses/expenseCategories';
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

const imageLuminanceCache = new Map<string, number>();

function sampleCoverImageLuminance(img: HTMLImageElement): number | null {
  try {
    const width = 32;
    const height = 24;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    const targetRatio = width / height;
    const imgRatio = iw / ih;
    let sx = 0;
    let sy = 0;
    let sw = iw;
    let sh = ih;

    if (imgRatio > targetRatio) {
      sw = ih * targetRatio;
      sx = (iw - sw) / 2;
    } else {
      sh = iw / targetRatio;
      sy = (ih - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);

    // Sample the vertical band behind the TripCard h2 heading (~25%-66%)
    const { data } = ctx.getImageData(0, 6, width, 10);
    let totalLum = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 13) continue;
      const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      totalLum += lum;
      count += 1;
    }
    return count > 0 ? totalLum / count : null;
  } catch {
    return null;
  }
}

function useImageHeadingTone(
  imageUrl: string | null,
  resolvedMode: 'light' | 'dark'
): 'white' | 'black' | null {
  const [rawLuminance, setRawLuminance] = useState<number | null>(() =>
    imageUrl ? imageLuminanceCache.get(imageUrl) ?? null : null
  );

  useEffect(() => {
    if (!imageUrl) {
      setRawLuminance(null);
      return;
    }
    const cached = imageLuminanceCache.get(imageUrl);
    if (cached !== undefined) {
      setRawLuminance(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      if (cancelled) return;
      const lum = sampleCoverImageLuminance(img);
      if (lum !== null) {
        imageLuminanceCache.set(imageUrl, lum);
        setRawLuminance(lum);
      }
    };
    img.onerror = () => {
      if (!cancelled) setRawLuminance(null);
    };
    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  if (!imageUrl) return null;

  // In dark mode, card backdrop + scrim keeps the title zone dark, so white heading stays high-contrast.
  if (resolvedMode === 'dark') {
    const effectiveDarkLum = (rawLuminance ?? 0.35) * 0.22 + 0.03 * 0.78;
    return effectiveDarkLum > 0.52 ? 'black' : 'white';
  }

  // In light mode, dark/medium-rich images (lum <= 0.60) use crisp white; bright/pale images (> 0.60) use black.
  const sampled = rawLuminance ?? 0.38;
  return sampled > 0.60 ? 'black' : 'white';
}

interface TripCardProps {
  trip: Trip;
  onSelect: (trip: Trip) => void;
  onEdit: (trip: Trip) => void;
  onDelete: (trip: Trip) => void;
  onShare?: (trip: Trip) => void;
  onManageMembers?: (trip: Trip) => void;
}

export const TripCard: React.FC<TripCardProps> = ({
  trip,
  onSelect,
  onEdit,
  onDelete,
  onShare,
  onManageMembers,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const { user } = useAuth();
  const { resolvedMode } = useThemePreference();
  const { defaultCurrency } = useCurrencyPreference();

  const { themeVar, imageUrl } = resolveThemeToken(trip.cover);
  const headingTone = useImageHeadingTone(imageUrl, resolvedMode);
  const durationDays = getTripDurationDays(trip.startDate, trip.endDate);
  const displayBudget = convertTripBudgetToCurrency(trip, defaultCurrency);

  const role = getTripRole(trip, user?.uid);
  const editable = canEditTrip(trip, user?.uid);
  const owner = isTripOwner(trip, user?.uid);
  const showBudget = canViewTripBudget(trip, user?.uid);
  const canShare = Boolean(onShare);
  const canManageMembers = Boolean(trip.cloudId && onManageMembers);
  const hasMenuItems = editable || owner || canShare || canManageMembers;

  const memberUids = useMemo(() => {
    if (!trip.cloudId) return [];
    const uids = Object.keys(trip.members ?? {});
    if (trip.ownerId && !uids.includes(trip.ownerId)) {
      uids.push(trip.ownerId);
    }
    return uids;
  }, [trip.cloudId, trip.members, trip.ownerId]);
  const memberProfiles = useMemberProfiles(memberUids);

  return (
    <EL05Card
      padding="none"
      interactive
      themeColor={imageUrl ? undefined : themeVar}
      className="group relative flex flex-col justify-between overflow-hidden min-h-[218px]"
    >
      {imageUrl && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-85 brightness-[0.86] contrast-[1.06] dark:opacity-55 dark:brightness-100 dark:contrast-100 transition-opacity duration-300"
            style={{
              backgroundImage: `url("${imageUrl}")`,
              maskImage:
                'linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.08) 88%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.08) 88%, rgba(0,0,0,0) 100%)',
            }}
          />
          {/* Light mode gradient overlay: darker top/mid tint behind white headings, lighter base behind black headings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 dark:hidden"
            style={{
              background:
                headingTone === 'black'
                  ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, color-mix(in srgb, var(--bg) 38%, transparent) 46%, color-mix(in srgb, var(--bg) 86%, transparent) 100%)'
                  : 'linear-gradient(180deg, rgba(15, 23, 42, 0.22) 0%, rgba(15, 23, 42, 0.24) 48%, color-mix(in srgb, var(--bg) 68%, transparent) 78%, color-mix(in srgb, var(--bg) 92%, transparent) 100%)',
            }}
          />
          {/* Dark mode gradient overlay: unchanged */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden dark:block"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in srgb, var(--bg) 22%, transparent) 0%, color-mix(in srgb, var(--bg) 52%, transparent) 55%, color-mix(in srgb, var(--bg) 82%, transparent) 100%)',
            }}
          />
        </>
      )}

      {/* Full-card clickable area */}
      <button
        type="button"
        onClick={() => onSelect(trip)}
        className="relative z-10 flex h-full w-full flex-col justify-between p-[22px] text-left cursor-pointer"
      >
        {/* Top Row: Total trip days chip + Shared badge + Member avatar stack (EL-02) */}
        <div className="flex items-center flex-wrap gap-2 pr-12">
          <EL02Chip
            tone="accent"
            label={`${durationDays} ${durationDays === 1 ? 'day' : 'days'}`}
          />
          {trip.cloudId && (
            <>
              <EL02Chip
                tone="neutral"
                icon={<Cloud size={12} strokeWidth={2} />}
                label="Shared"
              />
              {role === 'viewer' && (
                <EL02Chip
                  tone="neutral"
                  icon={<Eye size={11} strokeWidth={2.2} />}
                  label="View only"
                />
              )}
              <MemberAvatarStack
                members={trip.members}
                ownerId={trip.ownerId}
                profiles={memberProfiles}
                currentUid={user?.uid}
                maxVisible={3}
                size={24}
              />
            </>
          )}
        </div>

        {/* Middle: Name (.card-title 24px/800) + MapPin + Destination */}
        <div className="mt-5 mb-4 min-w-0">
          <h2
            className="card-title truncate transition-colors duration-200"
            style={
              headingTone === 'white'
                ? { color: '#FFFFFF', textShadow: '0 1px 12px rgba(0, 0, 0, 0.42)' }
                : headingTone === 'black'
                  ? { color: '#09090B', textShadow: '0 1px 10px rgba(255, 255, 255, 0.32)' }
                  : { color: 'var(--t)' }
            }
          >
            {trip.name}
          </h2>
          <div className="mt-2 flex items-center gap-2 text-[var(--t2)] min-w-0">
            <MapPin
              size={16}
              strokeWidth={2}
              className="shrink-0 text-[var(--a)]"
              aria-hidden="true"
            />
            <span
              className="text-[14px] font-medium truncate transition-colors duration-200"
              style={
                headingTone === 'white'
                  ? { color: '#FFFFFF', textShadow: '0 1px 10px rgba(0, 0, 0, 0.42)' }
                  : headingTone === 'black'
                    ? { color: '#09090B', textShadow: '0 1px 8px rgba(255, 255, 255, 0.32)' }
                    : undefined
              }
            >
              {trip.destination}
            </span>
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

          {showBudget && (
            <EL02Chip
              tone="accent"
              label={
                <span className="tabular-nums">
                  {formatCurrency(displayBudget, defaultCurrency)}
                </span>
              }
            />
          )}
        </div>
      </button>

      {/* Top-right overflow menu button (EL-08 IconButton) */}
      {hasMenuItems && (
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
            width={168}
            maxHeight={200}
            offsetY={6}
            ariaLabel="Trip options"
          >
            {canShare && (
              <button
                type="button"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  onShare?.(trip);
                }}
                className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--a)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
              >
                <Share2 size={14} strokeWidth={2} className="shrink-0" />
                <span>{trip.cloudId ? 'Share & invite' : 'Share trip'}</span>
              </button>
            )}
            {canManageMembers && (
              <button
                type="button"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  onManageMembers?.(trip);
                }}
                className="flex items-center gap-2 w-full min-h-[36px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold text-[var(--t)] hover:bg-[var(--tint)] transition-colors cursor-pointer"
              >
                <Users size={14} strokeWidth={2} className="text-[var(--t2)] shrink-0" />
                <span>Members &amp; roles</span>
              </button>
            )}
            {editable && (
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
            )}
            {owner && (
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
            )}
          </GlassMenuPortal>
        </div>
      )}
    </EL05Card>
  );
};
