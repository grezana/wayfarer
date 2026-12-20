import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Cloud,
  Eye,
  MapPin,
  MoreVertical,
  Pencil,
  Share2,
  Timer,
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
import { EL05Card, EL08IconButton, GlassMenuPortal } from '../../components/glass';
import { MemberAvatarStack } from '../../components/collab/MemberAvatarStack';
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
  getTripDurationDays,
  isCustomCoverImage,
  resolveCoverStyle,
  resolveCoverThemeColor,
} from './tripCovers';

function formatFromToDate(startDate: string, endDate: string): string {
  return formatDateRangePreference(startDate, endDate);
}

function cleanTripDate(date?: string): string {
  return date?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
}

function formatDaysAndNights(startDate: string, endDate: string): {
  days: number;
  label: string;
} {
  const cleanStart = cleanTripDate(startDate);
  const cleanEnd = cleanTripDate(endDate) || cleanStart;
  const days = getTripDurationDays(cleanStart, cleanEnd);
  if (days <= 1) {
    return { days: 1, label: '1 Day · Day Trip' };
  }
  const nights = days - 1;
  return {
    days,
    label: `${days} Days · ${nights} ${nights === 1 ? 'Night' : 'Nights'}`,
  };
}

function parseCover(cover?: string): { gradientStyle: string | null; imageUrl: string | null } {
  if (isCustomCoverImage(cover)) {
    return { gradientStyle: null, imageUrl: cover!.trim() };
  }
  return { gradientStyle: resolveCoverStyle(cover), imageUrl: null };
}

function buildTripMetaCapsule(params: {
  isShared: boolean;
  memberCount: number;
  placeCount: number;
  docCount: number;
}): string {
  const { isShared, memberCount, placeCount, docCount } = params;
  const parts: string[] = [];

  if (placeCount > 0) {
    parts.push(`${placeCount} ${placeCount === 1 ? 'Stop' : 'Stops'}`);
  } else if (docCount > 0) {
    parts.push(`${docCount} ${docCount === 1 ? 'Doc' : 'Docs'}`);
  }

  if (isShared && memberCount > 1) {
    parts.push(`${memberCount} Travelers`);
  } else if (isShared) {
    parts.push('Shared Trip');
  } else {
    parts.push('Solo Trip');
  }

  if (parts.length === 1 && placeCount === 0 && docCount === 0) {
    parts.push('Ready to Plan');
  }

  return parts.join(' · ');
}

interface TripCardProps {
  trip: Trip;
  placeCount?: number;
  onSelect: (trip: Trip) => void;
  onEdit: (trip: Trip) => void;
  onDelete: (trip: Trip) => void;
  onShare?: (trip: Trip) => void;
  onManageMembers?: (trip: Trip) => void;
}

/**
 * SCR-01 TripCard
 * Full-color hero banner card with bottom dark gradient scrim, translucent detail capsule,
 * and clean frosted footer showing schedule, days/nights, and budget pill.
 */
export const TripCard: React.FC<TripCardProps> = ({
  trip,
  placeCount = 0,
  onSelect,
  onEdit,
  onDelete,
  onShare,
  onManageMembers,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const { user } = useAuth();
  const { defaultCurrency } = useCurrencyPreference();
  useDisplayPreferences();
  const { maskMoney } = usePrivacyMode();

  const { gradientStyle, imageUrl } = parseCover(trip.cover);
  const themeColor = resolveCoverThemeColor(trip.cover);
  const daysChip = getTripDaysChipInfo(
    trip.startDate,
    trip.endDate,
    getLocalISODate(0)
  );
  const durationInfo = formatDaysAndNights(trip.startDate, trip.endDate);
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

  const isCompleted = daysChip.tone === 'neutral';
  const isOngoing =
    !isCompleted &&
    (daysChip.label === 'Today' ||
      daysChip.label === 'Last day' ||
      daysChip.label.includes('left'));

  const eyebrowLabel = useMemo(() => {
    const prefix = isCompleted
      ? 'COMPLETED TRIP'
      : isOngoing
        ? 'ONGOING TRIP'
        : trip.cloudId
          ? 'SHARED TRIP'
          : 'UPCOMING TRIP';
    return `${prefix} · ${durationInfo.days} ${durationInfo.days === 1 ? 'DAY' : 'DAYS'}`;
  }, [isCompleted, isOngoing, trip.cloudId, durationInfo.days]);

  const detailCapsuleText = useMemo(
    () =>
      buildTripMetaCapsule({
        isShared: Boolean(trip.cloudId),
        memberCount: memberUids.length,
        placeCount,
        docCount: trip.documents?.length ?? 0,
      }),
    [trip.cloudId, memberUids.length, placeCount, trip.documents]
  );

  const countdownChipClass =
    daysChip.tone === 'warning'
      ? 'bg-[#F2A33A] text-[#12151F] shadow-[0_2px_10px_rgba(0,0,0,0.22)]'
      : daysChip.tone === 'neutral'
        ? 'bg-black/48 text-white border border-white/20 backdrop-blur-md'
        : 'bg-[var(--accent)] text-[var(--on-accent)] shadow-[0_2px_10px_rgba(0,0,0,0.22)]';

  return (
    <EL05Card
      padding="none"
      interactive
      className="group relative flex flex-col overflow-hidden"
    >
      {/* Full-card clickable area */}
      <button
        type="button"
        onClick={() => onSelect(trip)}
        className="flex h-full w-full flex-col text-left bg-transparent border-0 cursor-pointer p-0"
      >
        {/* Upper Full-Color Hero Banner */}
        <div className="relative flex flex-col justify-between min-h-[192px] sm:min-h-[204px] w-full p-4 overflow-hidden">
          {imageUrl ? (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-cover bg-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                style={{ backgroundImage: `url("${imageUrl}")` }}
              />
              {/* Bottom-only scrim keeps hero photo full color while keeping white text crisp */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.34) 64%, rgba(0,0,0,0.80) 100%)',
                }}
              />
            </>
          ) : (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: gradientStyle ?? themeColor }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 36%, rgba(0,0,0,0.44) 100%)',
                }}
              />
            </>
          )}

          {/* Top Row: Countdown Pill + Shared Badge + Avatars */}
          <div className="relative z-10 flex items-center flex-wrap gap-2 pr-12">
            <span
              className={[
                'inline-flex items-center gap-1.5 h-[30px] px-3 rounded-full text-[12.5px] font-bold leading-none whitespace-nowrap shrink-0',
                countdownChipClass,
              ].join(' ')}
            >
              <Timer size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>{daysChip.label}</span>
            </span>

            {trip.cloudId && (
              <>
                <span
                  role="img"
                  aria-label="Shared trip"
                  title="Shared trip"
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 bg-black/42 text-white border border-white/22 backdrop-blur-md"
                >
                  <Cloud size={12} strokeWidth={2.2} aria-hidden="true" />
                </span>
                {role === 'viewer' && (
                  <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-black/42 text-white border border-white/22 backdrop-blur-md text-[11px] font-semibold whitespace-nowrap shrink-0">
                    <Eye size={11} strokeWidth={2.2} aria-hidden="true" />
                    <span>View only</span>
                  </span>
                )}
                <MemberAvatarStack
                  members={trip.members}
                  ownerId={trip.ownerId}
                  profiles={memberProfiles}
                  currentUid={user?.uid}
                  ringColor="rgba(255,255,255,0.88)"
                  maxVisible={3}
                  size={24}
                />
              </>
            )}
          </div>

          {/* Bottom Hero Info: Eyebrow + Title + Destination & Translucent Capsule */}
          <div className="relative z-10 mt-10 flex flex-col gap-1 min-w-0">
            <span
              className="text-[10.5px] font-bold tracking-[0.08em] uppercase text-white/90 truncate"
              style={{ textShadow: '0 1px 6px rgba(0,0,0,0.42)' }}
            >
              {eyebrowLabel}
            </span>

            <h2
              className="text-[22px] leading-[26px] font-extrabold tracking-[-0.015em] text-white line-clamp-2"
              style={{ textShadow: '0 2px 10px rgba(0,0,0,0.42)' }}
            >
              {trip.name}
            </h2>

            <div className="mt-1 flex items-center flex-wrap gap-x-2 gap-y-1.5 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0 max-w-full">
                <MapPin
                  size={15}
                  strokeWidth={2.2}
                  className="shrink-0"
                  style={{ color: 'color-mix(in srgb, var(--accent) 68%, #FFFFFF)' }}
                  aria-hidden="true"
                />
                <span
                  className="text-[13.5px] font-semibold text-white/95 truncate"
                  style={{ textShadow: '0 1px 8px rgba(0,0,0,0.46)' }}
                >
                  {trip.destination}
                </span>
              </div>

              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-black/48 backdrop-blur-md border border-white/18 text-[11px] font-semibold text-white/95 whitespace-nowrap shrink-0">
                {detailCapsuleText}
              </span>
            </div>
          </div>
        </div>

        {/* Lower Frosted Footer: Schedule + Days/Nights on left, Budget Pill on right */}
        <div
          className="mt-auto flex items-center justify-between gap-3 px-4 py-3.5 border-t border-[var(--divider)]"
          style={{
            background: 'var(--elevated)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Calendar
              size={18}
              strokeWidth={1.9}
              className="shrink-0 text-[var(--ct2)]"
              aria-hidden="true"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-[14px] leading-[18px] font-bold text-[var(--ct)] tabular-nums truncate">
                {formatFromToDate(trip.startDate, trip.endDate)}
              </span>
              <span className="text-[12px] leading-[16px] font-medium text-[var(--ct2)] tabular-nums truncate mt-0.5">
                {durationInfo.label}
              </span>
            </div>
          </div>

          {showBudget && (
            <span
              className={[
                'shrink-0 inline-flex items-center justify-center rounded-full px-3.5 py-2 text-[14px] leading-none font-extrabold tracking-[-0.01em] tabular-nums whitespace-nowrap',
                'bg-white text-[var(--accent)] border border-black/[0.06] shadow-[0_3px_10px_-2px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.06)]',
                'dark:bg-[var(--tint)] dark:text-[var(--accent)] dark:border-[var(--rim)] dark:shadow-none',
              ].join(' ')}
            >
              {maskMoney(formatCurrency(displayBudget, defaultCurrency))}
            </span>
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
            className="!bg-white/78 dark:!bg-black/48 !text-[#12151F] dark:!text-white !backdrop-blur-md !border !border-white/40 dark:!border-white/18 !shadow-[0_2px_10px_rgba(0,0,0,0.16)]"
          >
            <MoreVertical size={18} strokeWidth={2.2} />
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
