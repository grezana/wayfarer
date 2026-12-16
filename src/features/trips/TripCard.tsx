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
import { getLocalISODate } from '../../utils/localDate';
import {
  formatDateRangePreference,
  useDisplayPreferences,
  usePrivacyMode,
} from '../../db/settingsStorage';
import {
  formatCurrency,
  getTripDaysChipInfo,
  resolveCoverStyle,
  resolveCoverThemeColor,
} from './tripCovers';

function formatFromToDate(startDate: string, endDate: string): string {
  return formatDateRangePreference(startDate, endDate);
}

function parseCover(cover?: string): { gradientStyle: string | null; imageUrl: string | null } {
  if (cover && /^https?:\/\//i.test(cover.trim())) {
    return { gradientStyle: null, imageUrl: cover.trim() };
  }
  return { gradientStyle: resolveCoverStyle(cover), imageUrl: null };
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

  if (resolvedMode === 'dark') {
    const effectiveDarkLum = (rawLuminance ?? 0.35) * 0.22 + 0.03 * 0.78;
    return effectiveDarkLum > 0.52 ? 'black' : 'white';
  }

  const sampled = rawLuminance ?? 0.38;
  return sampled > 0.6 ? 'black' : 'white';
}

interface TripCardProps {
  trip: Trip;
  onSelect: (trip: Trip) => void;
  onEdit: (trip: Trip) => void;
  onDelete: (trip: Trip) => void;
  onShare?: (trip: Trip) => void;
  onManageMembers?: (trip: Trip) => void;
}

/**
 * SCR-01 TripCard
 * Uses Iris EL-05 `.card.soft-shadow`, EL-02 `.chip`, EL-08 `.icon-btn`, and `.divider`.
 */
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
  useDisplayPreferences();
  const { maskMoney } = usePrivacyMode();

  const { gradientStyle, imageUrl } = parseCover(trip.cover);
  const themeColor = resolveCoverThemeColor(trip.cover);
  const headingTone = useImageHeadingTone(imageUrl, resolvedMode);
  const daysChip = getTripDaysChipInfo(
    trip.startDate,
    trip.endDate,
    getLocalISODate(0)
  );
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
      className="group relative flex flex-col justify-between overflow-hidden min-h-[208px]"
    >
      {/* Preset trip theme tint wash when no custom cover photo */}
      {!imageUrl && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.16] dark:opacity-[0.30]"
            style={{
              background: gradientStyle ?? themeColor,
              maskImage:
                'linear-gradient(150deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.42) 52%, rgba(0,0,0,0) 88%)',
              WebkitMaskImage:
                'linear-gradient(150deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.42) 52%, rgba(0,0,0,0) 88%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 12% 10%, color-mix(in srgb, ${themeColor} 16%, transparent) 0%, transparent 58%)`,
              boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${themeColor} 22%, transparent)`,
              borderRadius: 'var(--r-card)',
            }}
          />
        </>
      )}

      {imageUrl && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-85 dark:opacity-55 transition-opacity duration-300"
            style={{
              backgroundImage: `url("${imageUrl}")`,
              maskImage:
                'linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.08) 88%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.62) 48%, rgba(0,0,0,0.08) 88%, rgba(0,0,0,0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 dark:hidden"
            style={{
              background:
                headingTone === 'black'
                  ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, color-mix(in srgb, var(--elevated) 40%, transparent) 46%, color-mix(in srgb, var(--elevated) 90%, transparent) 100%)'
                  : 'linear-gradient(180deg, rgba(0, 0, 0, 0.22) 0%, rgba(0, 0, 0, 0.24) 48%, color-mix(in srgb, var(--elevated) 72%, transparent) 78%, color-mix(in srgb, var(--elevated) 95%, transparent) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden dark:block"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in srgb, var(--elevated) 24%, transparent) 0%, color-mix(in srgb, var(--elevated) 58%, transparent) 55%, color-mix(in srgb, var(--elevated) 88%, transparent) 100%)',
            }}
          />
        </>
      )}

      {/* Full-card clickable area */}
      <button
        type="button"
        onClick={() => onSelect(trip)}
        className="relative z-10 flex h-full w-full flex-col justify-between p-4 text-left bg-transparent border-0 cursor-pointer"
      >
        {/* Top Row: Days-left chip + Shared badge + Member avatar stack (EL-02) */}
        <div className="flex items-center flex-wrap gap-2 pr-12">
          <EL02Chip
            tone={daysChip.tone}
            selected={Boolean(imageUrl) && daysChip.tone === 'accent'}
            glass={Boolean(imageUrl) && daysChip.tone === 'neutral'}
            label={daysChip.label}
            className={
              !imageUrl
                ? daysChip.tone === 'accent'
                  ? '!bg-[var(--tint)]'
                  : daysChip.tone === 'neutral'
                    ? '!bg-[var(--field)]'
                    : undefined
                : undefined
            }
          />
          {trip.cloudId && (
            <>
              <EL02Chip
                tone="neutral"
                glass={Boolean(imageUrl)}
                icon={<Cloud size={12} strokeWidth={2} />}
                label="Shared"
                className={!imageUrl ? '!bg-[var(--field)]' : undefined}
              />
              {role === 'viewer' && (
                <EL02Chip
                  tone="neutral"
                  glass={Boolean(imageUrl)}
                  icon={<Eye size={11} strokeWidth={2.2} />}
                  label="View only"
                  className={!imageUrl ? '!bg-[var(--field)]' : undefined}
                />
              )}
              <MemberAvatarStack
                members={trip.members}
                ownerId={trip.ownerId}
                profiles={memberProfiles}
                currentUid={user?.uid}
                ringColor="var(--elevated)"
                maxVisible={3}
                size={24}
              />
            </>
          )}
        </div>

        {/* Middle: Name + MapPin + Destination */}
        <div className="mt-5 mb-4 min-w-0">
          <h2
            className="text-[20px] leading-[26px] font-extrabold truncate transition-colors duration-200"
            style={
              headingTone === 'white'
                ? { color: '#FFFFFF', textShadow: '0 1px 12px rgba(0, 0, 0, 0.42)' }
                : headingTone === 'black'
                  ? { color: '#000000', textShadow: '0 1px 10px rgba(255, 255, 255, 0.32)' }
                  : { color: 'var(--ct)' }
            }
          >
            {trip.name}
          </h2>
          <div className="mt-1.5 flex items-center gap-2 text-[var(--ct2)] min-w-0">
            <MapPin
              size={15}
              strokeWidth={2}
              className="shrink-0"
              style={{ color: imageUrl ? 'var(--accent)' : themeColor }}
              aria-hidden="true"
            />
            <span
              className="text-[14px] font-medium truncate transition-colors duration-200"
              style={
                headingTone === 'white'
                  ? { color: '#FFFFFF', textShadow: '0 1px 10px rgba(0, 0, 0, 0.42)' }
                  : headingTone === 'black'
                    ? { color: '#000000', textShadow: '0 1px 8px rgba(255, 255, 255, 0.32)' }
                    : undefined
              }
            >
              {trip.destination}
            </span>
          </div>
        </div>

        {/* Bottom Row: Calendar + Dates left, Budget chip right */}
        <div className="flex items-center justify-between gap-2.5 pt-3 border-t border-[var(--divider)]">
          <div className="flex items-center gap-1.5 text-[var(--ct2)] min-w-0">
            <Calendar size={14} strokeWidth={2} className="shrink-0" aria-hidden="true" />
            <span className="caption font-medium tabular-nums truncate">
              {formatFromToDate(trip.startDate, trip.endDate)}
            </span>
          </div>

          {showBudget && (
            <EL02Chip
              tone="accent"
              className="!bg-[var(--tint)]"
              label={
                <span className="tabular-nums">
                  {maskMoney(formatCurrency(displayBudget, defaultCurrency))}
                </span>
              }
            />
          )}
        </div>
      </button>

      {/* Top-right overflow menu button (EL-08 IconButton) */}
      {hasMenuItems && (
        <div ref={menuContainerRef} className="absolute top-3.5 right-3.5 z-20">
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
            width={184}
            maxHeight={220}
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
                className="flex items-center gap-2.5 w-full h-[var(--h-btn)] px-3 rounded-[14px] text-left text-[13px] font-bold text-[var(--accent)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer"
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
                className="flex items-center gap-2.5 w-full h-[var(--h-btn)] px-3 rounded-[14px] text-left text-[13px] font-bold text-[var(--ct)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer"
              >
                <Users size={14} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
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
                className="flex items-center gap-2.5 w-full h-[var(--h-btn)] px-3 rounded-[14px] text-left text-[13px] font-bold text-[var(--ct)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer"
              >
                <Pencil size={14} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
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
                className="flex items-center gap-2.5 w-full h-[var(--h-btn)] px-3 rounded-[14px] text-left text-[13px] font-bold text-[var(--danger)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer"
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
