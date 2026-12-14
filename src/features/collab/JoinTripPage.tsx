import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  Link2Off,
  LogIn,
  MapPin,
  Pencil,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import { useTrips } from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import {
  fetchInvitePreviewByToken,
  redeemTripInviteCloud,
  upsertUserProfile,
  type InviteLinkLookupResult,
} from '../../firebase/syncService';
import {
  EL01Button,
  EL02Chip,
  EL05Card,
  EL14IconTile,
} from '../../components/glass';
import { MemberAvatar } from '../../components/collab/MemberAvatarStack';
import { getTripDurationDays } from '../trips/tripCovers';

const THEME_TOKEN_MAP: Record<string, string> = {
  'teal-lagoon': 'var(--thm-1)',
  'sunset-coral': 'var(--thm-2)',
  'alpine-fjord': 'var(--thm-3)',
  'bamboo-grove': 'var(--thm-4)',
  'amber-dunes': 'var(--thm-5)',
  'twilight-plum': 'var(--thm-6)',
};

function resolvePreviewTheme(cover?: string): {
  themeVar: string;
  imageUrl: string | null;
} {
  if (cover && THEME_TOKEN_MAP[cover]) {
    return { themeVar: THEME_TOKEN_MAP[cover], imageUrl: null };
  }
  if (cover && /^https?:\/\//i.test(cover)) {
    return { themeVar: 'var(--thm-3)', imageUrl: cover };
  }
  return { themeVar: 'var(--thm-1)', imageUrl: null };
}

function formatInviteDates(startDate: string, endDate: string): string {
  const cleanStart = startDate.trim();
  const cleanEnd = endDate.trim();
  if (!cleanStart || !cleanEnd) return '';

  const start = new Date(`${cleanStart}T00:00:00`);
  const end = new Date(`${cleanEnd}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${cleanStart} – ${cleanEnd}`;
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
  return `${startStr} – ${endStr}`;
}

function extractReadableJoinError(err: unknown): string {
  const raw = err instanceof Error ? err.message : 'Could not join this trip right now.';
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed?.error) {
      if (parsed.error.toLowerCase().includes('permission')) {
        return 'This invite link is no longer valid, expired, or has already been revoked.';
      }
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  return raw;
}

export const JoinTripPage: React.FC = () => {
  const { token: paramToken } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = (paramToken || searchParams.get('token') || '').trim();
  const { user, authReady, signingIn, isOnline, signInWithGoogle } = useAuth();
  const { trips } = useTrips();

  const [lookup, setLookup] = useState<InviteLinkLookupResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setJoinError(null);

    if (!token) {
      setLookup({ status: 'invalid' });
      setLoading(false);
      return;
    }

    void fetchInvitePreviewByToken(token)
      .then((res) => {
        if (!cancelled) setLookup(res);
      })
      .catch(() => {
        if (!cancelled) setLookup({ status: 'invalid' });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const existingMemberTrip = useMemo(() => {
    if (!user || lookup?.status !== 'valid') return undefined;
    return trips.find(
      (t) => t.cloudId === lookup.preview.tripId && Boolean(t.members?.[user.uid])
    );
  }, [user, lookup, trips]);

  const handleJoinClick = async () => {
    if (!token || joining || signingIn) return;
    setJoinError(null);

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) {
        return;
      }
      try {
        await upsertUserProfile(activeUser);
      } catch {
        // Non-blocking profile sync before invite redemption
      }
    }

    if (!activeUser.emailVerified) {
      setJoinError('Please use a verified Google account to join shared trips.');
      return;
    }

    setJoining(true);
    try {
      const result = await redeemTripInviteCloud(token, activeUser);
      navigate(`/trips/${result.localTripId}`, { replace: true });
    } catch (err) {
      setJoinError(extractReadableJoinError(err));
    } finally {
      setJoining(false);
    }
  };

  if (loading || !authReady) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
          role="status"
          aria-label="Loading trip invite"
        />
      </div>
    );
  }

  if (!lookup || lookup.status !== 'valid') {
    const status = lookup?.status ?? 'invalid';
    const isExpired = status === 'expired';
    const isRevoked = status === 'revoked';

    return (
      <div className="flex flex-1 items-center justify-center py-8">
        <EL05Card className="w-full max-w-[460px] text-center flex flex-col items-center gap-3.5 py-8">
          <EL14IconTile
            style={{
              background: isExpired ? '#F2A33A' : 'var(--danger)',
              color: '#FFFFFF',
            }}
          >
            {isExpired ? (
              <Clock size={20} strokeWidth={2} />
            ) : isRevoked ? (
              <ShieldAlert size={20} strokeWidth={2} />
            ) : (
              <Link2Off size={20} strokeWidth={2} />
            )}
          </EL14IconTile>
          <h2 className="label text-[var(--ct)]">
            {isExpired
              ? 'Invite link expired'
              : isRevoked
                ? 'Invite link revoked'
                : 'Invalid invite link'}
          </h2>
          <p className="max-w-[340px] text-[14px] text-[var(--ct2)] leading-relaxed">
            {isExpired
              ? 'This invite link has passed its 7-day expiration window. Ask the trip owner to send a fresh invite link.'
              : isRevoked
                ? 'The trip owner revoked this invite link, so it can no longer be used to join the trip.'
                : isOnline
                  ? 'We could not find a trip for this invite link. Check that the full URL was copied correctly.'
                  : 'You appear to be offline and this invite could not be verified.'}
          </p>
          <div className="pt-1">
            <EL01Button
              variant="primary"
              startIcon={<Compass size={17} strokeWidth={2} />}
              onClick={() => navigate('/trips')}
            >
              Back to Trips
            </EL01Button>
          </div>
        </EL05Card>
      </div>
    );
  }

  const { preview } = lookup;
  const hero = resolvePreviewTheme(preview.tripCover);
  const durationDays = getTripDurationDays(preview.tripStartDate, preview.tripEndDate);
  const dateRangeText = formatInviteDates(preview.tripStartDate, preview.tripEndDate);
  const isEditorInvite = preview.role === 'editor';

  return (
    <div className="flex flex-1 items-center justify-center py-6">
      <EL05Card
        themeColor={hero.imageUrl ? undefined : hero.themeVar}
        className="relative w-full max-w-[480px] overflow-hidden"
      >
        {!hero.imageUrl && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[148px]"
            style={{
              background: `linear-gradient(180deg, color-mix(in srgb, ${hero.themeVar} 34%, transparent) 0%, color-mix(in srgb, ${hero.themeVar} 10%, transparent) 62%, transparent 100%)`,
            }}
          />
        )}
        {hero.imageUrl && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[170px] bg-cover bg-center opacity-50 dark:opacity-55"
              style={{
                backgroundImage: `url("${hero.imageUrl}")`,
                maskImage:
                  'linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.48) 58%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.48) 58%, rgba(0,0,0,0) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[170px]"
              style={{
                background:
                  'linear-gradient(180deg, color-mix(in srgb, var(--bg) 22%, transparent) 0%, color-mix(in srgb, var(--bg) 60%, transparent) 68%, transparent 100%)',
              }}
            />
          </>
        )}

        <div className="relative z-10 flex flex-col gap-5">
          {/* Top chips */}
          <div className="flex items-center flex-wrap gap-2">
            <EL02Chip
              tone="accent"
              label={`${durationDays} ${durationDays === 1 ? 'day' : 'days'}`}
            />
            <EL02Chip
              tone={isEditorInvite ? 'success' : 'neutral'}
              icon={
                isEditorInvite ? (
                  <Pencil size={12} strokeWidth={2.2} />
                ) : (
                  <Eye size={12} strokeWidth={2.2} />
                )
              }
              label={isEditorInvite ? 'Editor invite' : 'Viewer invite'}
            />
          </div>

          {/* Trip Preview Info */}
          <div className="flex flex-col gap-1.5">
            <span className="caption font-bold uppercase tracking-wide">TRIP INVITATION</span>
            <h2 className="label text-[var(--ct)] break-words">
              {preview.tripName}
            </h2>
            {preview.tripDestination && (
              <p className="flex items-center gap-2 text-[14px] font-medium text-[var(--ct2)]">
                <MapPin
                  size={15}
                  strokeWidth={2}
                  className="shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>{preview.tripDestination}</span>
              </p>
            )}
            {dateRangeText && (
              <p className="flex items-center gap-2 text-[13px] font-medium text-[var(--ct2)] tabular-nums">
                <Calendar
                  size={15}
                  strokeWidth={2}
                  className="shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>{dateRangeText}</span>
              </p>
            )}
          </div>

          {/* Inviter + Role Summary */}
          <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-3 flex items-center gap-3">
            <MemberAvatar
              uid={preview.inviterId}
              name={preview.inviterName}
              photoURL={preview.inviterPhoto}
              size={40}
              ringColor="var(--elevated)"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-bold text-[var(--ct)] truncate">
                Invited by {preview.inviterName}
              </div>
              <div className="caption mt-0.5">
                {isEditorInvite
                  ? 'You will be able to view and edit stops, packing, and expenses.'
                  : 'You will have read-only access to view itinerary and packing.'}
              </div>
            </div>
          </div>

          {joinError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-[var(--r-field)] text-[13px] font-medium"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--danger) 14%, transparent)',
                color: 'var(--danger)',
              }}
            >
              {joinError}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2.5 pt-1">
            {existingMemberTrip?.id !== undefined ? (
              <>
                <div
                  className="flex items-center gap-2 text-[12.5px] font-semibold"
                  style={{ color: 'var(--accent)' }}
                >
                  <CheckCircle2 size={15} strokeWidth={2.2} />
                  <span>You already belong to this trip</span>
                </div>
                <EL01Button
                  variant="primary"
                  fullWidth
                  startIcon={<Compass size={17} strokeWidth={2} />}
                  onClick={() => navigate(`/trips/${existingMemberTrip.id}`)}
                >
                  Open Trip
                </EL01Button>
              </>
            ) : (
              <>
                {!user && (
                  <p className="caption text-center">
                    Sign in with Google first to accept this trip invite.
                  </p>
                )}
                <EL01Button
                  variant="primary"
                  fullWidth
                  loading={signingIn || joining}
                  disabled={!isOnline}
                  startIcon={
                    user ? (
                      <UserPlus size={17} strokeWidth={2} />
                    ) : (
                      <LogIn size={17} strokeWidth={2} />
                    )
                  }
                  onClick={() => void handleJoinClick()}
                >
                  {user ? 'Join trip' : 'Sign in with Google to join'}
                </EL01Button>
              </>
            )}

            <EL01Button
              variant="glass"
              fullWidth
              disabled={signingIn || joining}
              onClick={() => navigate('/trips')}
            >
              Cancel
            </EL01Button>
          </div>
        </div>
      </EL05Card>
    </div>
  );
};
