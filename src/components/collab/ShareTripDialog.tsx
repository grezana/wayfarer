import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { isCapacitorNative, nativeShare } from '../../native/native';
import {
  Check,
  Copy,
  Crown,
  Eye,
  Link2,
  Link2Off,
  Pencil,
  RefreshCw,
  Share2,
  Users,
} from 'lucide-react';
import { isTripOwner, type Trip, type TripInvite, type TripRole } from '../../db';
import {
  formatDatePreference,
  readInviteDefaultsSync,
} from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import {
  createTripInviteCloud,
  fetchTripInvitesCloud,
  removeTripSharingCloud,
  revokeTripInviteCloud,
} from '../../firebase/syncService';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import { useTripPresence } from '../../firebase/useTripPresence';
import {
  EL01Button,
  EL02Chip,
  EL10Switch,
  EL14IconTile,
  EL15GlassDialog,
} from '../glass';
import { MemberAvatar, getSortedMemberEntries } from './MemberAvatarStack';

interface ShareTripDialogProps {
  open: boolean;
  trip: Trip | null;
  hideManageMembersLink?: boolean;
  onClose: () => void;
  onNotify?: (message: string) => void;
  onInvitesChanged?: () => void;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

function formatExpiryLabel(expiresAtMillis: number): string {
  return formatDatePreference(expiresAtMillis, { includeYear: true });
}

function formatRoleLabel(role: TripRole): string {
  if (role === 'owner') return 'Owner';
  if (role === 'editor') return 'Editor';
  return 'Viewer';
}

export const ShareTripDialog: React.FC<ShareTripDialogProps> = ({
  open,
  trip,
  hideManageMembersLink = false,
  onClose,
  onNotify,
  onInvitesChanged,
}) => {
  const navigate = useNavigate();
  const { user, isOnline } = useAuth();
  const [inviteRole, setInviteRole] = useState<Exclude<TripRole, 'owner'>>(
    () => readInviteDefaultsSync().defaultRole
  );
  const [expiresIn7Days, setExpiresIn7Days] = useState<boolean>(
    () => readInviteDefaultsSync().expiresIn7Days
  );

  useEffect(() => {
    if (!open) return;
    const defaults = readInviteDefaultsSync();
    setInviteRole(defaults.defaultRole);
    setExpiresIn7Days(defaults.expiresIn7Days);
  }, [open, trip?.id]);
  const [invites, setInvites] = useState<TripInvite[]>([]);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [revokingInvite, setRevokingInvite] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const [removingSharing, setRemovingSharing] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const inFlightKeyRef = useRef<string | null>(null);
  const loadedCloudIdRef = useRef<string | null>(null);
  const pausedAutoCreateKeysRef = useRef<Set<string>>(new Set());

  const cloudTripId = trip?.cloudId;
  const owner = Boolean(trip && isTripOwner(trip, user?.uid));

  const memberEntries = useMemo(
    () =>
      trip
        ? getSortedMemberEntries(trip.members, trip.ownerId, user?.uid)
        : [],
    [trip, user?.uid]
  );

  const memberUids = useMemo(
    () => memberEntries.map(([uid]) => uid),
    [memberEntries]
  );
  const memberProfiles = useMemberProfiles(memberUids);
  const { activeUids } = useTripPresence(trip ?? undefined);

  const matchingInvite = useMemo(() => {
    const now = Date.now();
    return (
      invites.find((inv) => {
        if (inv.deleted || inv.revoked || inv.role !== inviteRole) return false;
        if (expiresIn7Days) {
          return inv.expiresAt !== undefined && inv.expiresAt - now > ONE_HOUR_MS;
        }
        return inv.expiresAt === undefined;
      }) ?? null
    );
  }, [invites, inviteRole, expiresIn7Days]);

  const shareUrl = useMemo(() => {
    if (!matchingInvite?.token || typeof window === 'undefined') return '';
    return `${window.location.origin}/join/${matchingInvite.token}`;
  }, [matchingInvite?.token]);

  useEffect(() => {
    setCopied(false);
  }, [shareUrl, open]);

  // Load existing active invites for this trip when opened by owner
  useEffect(() => {
    if (!open || !cloudTripId || !owner || !user) {
      if (!open) {
        loadedCloudIdRef.current = null;
        inFlightKeyRef.current = null;
        pausedAutoCreateKeysRef.current.clear();
        setInviteError(null);
        setConfirmRemoveOpen(false);
        setRemoveError(null);
      }
      return;
    }

    let cancelled = false;
    setLoadingInvites(true);
    setInviteError(null);

    void fetchTripInvitesCloud(cloudTripId, trip?.id ?? 0)
      .then((list) => {
        if (cancelled) return;
        loadedCloudIdRef.current = cloudTripId;
        setInvites(list);
      })
      .catch(() => {
        if (cancelled) return;
        loadedCloudIdRef.current = cloudTripId;
        setInviteError('Could not load invite links right now.');
      })
      .finally(() => {
        if (!cancelled) setLoadingInvites(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, cloudTripId, owner, user, trip?.id]);

  // Auto-create an invite link matching the selected role + expiry when none exists yet
  useEffect(() => {
    if (
      !open ||
      !trip ||
      !cloudTripId ||
      !owner ||
      !user ||
      loadingInvites ||
      loadedCloudIdRef.current !== cloudTripId ||
      matchingInvite
    ) {
      return;
    }

    const reqKey = `${cloudTripId}::${inviteRole}::${expiresIn7Days ? '7d' : 'perm'}`;
    if (pausedAutoCreateKeysRef.current.has(reqKey)) return;
    if (inFlightKeyRef.current === reqKey) return;
    inFlightKeyRef.current = reqKey;

    let cancelled = false;
    setCreatingInvite(true);
    setInviteError(null);

    void createTripInviteCloud(
      cloudTripId,
      {
        id: trip.id,
        name: trip.name,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        cover: trip.cover,
      },
      user,
      { role: inviteRole, expiresIn7Days }
    )
      .then((created) => {
        if (cancelled) return;
        setInvites((prev) => [created, ...prev.filter((i) => i.token !== created.token)]);
        onInvitesChanged?.();
      })
      .catch(() => {
        if (cancelled) return;
        setInviteError(
          isOnline
            ? 'Unable to generate an invite link. Please try again.'
            : 'Go online to generate a shareable invite link.'
        );
      })
      .finally(() => {
        inFlightKeyRef.current = null;
        if (!cancelled) setCreatingInvite(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    open,
    trip,
    cloudTripId,
    owner,
    user,
    loadingInvites,
    matchingInvite,
    inviteRole,
    expiresIn7Days,
    isOnline,
    onInvitesChanged,
  ]);

  const copyShareUrl = useCallback(async (): Promise<boolean> => {
    if (!shareUrl || typeof navigator === 'undefined') return false;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onNotify?.('Invite link copied');
      window.setTimeout(() => setCopied(false), 2400);
      return true;
    } catch {
      return false;
    }
  }, [shareUrl, onNotify]);

  const handleNativeShare = async () => {
    if (!shareUrl || !trip) return;
    const shareTitle = `Join "${trip.name}" on Tripmate`;
    const shareText = `You're invited to join "${trip.name}" (${trip.destination}) as ${formatRoleLabel(inviteRole)}.`;

    if (isCapacitorNative()) {
      const result = await nativeShare({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      if (result === 'shared' || result === 'cancelled') return;
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as { name?: string }).name === 'AbortError') {
          return;
        }
      }
    }
    await copyShareUrl();
  };

  const handleRegenerateInvite = async () => {
    if (!trip || !cloudTripId || !user || !owner || creatingInvite || revokingInvite) return;
    const baseKey = `${cloudTripId}::${inviteRole}::${expiresIn7Days ? '7d' : 'perm'}`;
    const reqKey = `${baseKey}::regen`;
    if (inFlightKeyRef.current === reqKey) return;
    inFlightKeyRef.current = reqKey;
    pausedAutoCreateKeysRef.current.delete(baseKey);

    setCreatingInvite(true);
    setInviteError(null);
    try {
      if (matchingInvite?.cloudId) {
        await revokeTripInviteCloud(
          cloudTripId,
          matchingInvite.cloudId,
          matchingInvite.token,
          user.uid
        );
      }
      const created = await createTripInviteCloud(
        cloudTripId,
        {
          id: trip.id,
          name: trip.name,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          cover: trip.cover,
        },
        user,
        { role: inviteRole, expiresIn7Days }
      );
      setInvites((prev) => [
        created,
        ...prev.filter((i) => i.cloudId !== matchingInvite?.cloudId),
      ]);
      onInvitesChanged?.();
      onNotify?.('Generated new invite link');
    } catch {
      setInviteError('Could not refresh invite link. Please try again.');
    } finally {
      inFlightKeyRef.current = null;
      setCreatingInvite(false);
    }
  };

  const handleRevokeInvite = async () => {
    if (!trip || !cloudTripId || !user || !owner || !matchingInvite?.cloudId || revokingInvite) {
      return;
    }
    const baseKey = `${cloudTripId}::${inviteRole}::${expiresIn7Days ? '7d' : 'perm'}`;
    pausedAutoCreateKeysRef.current.add(baseKey);
    setRevokingInvite(true);
    setInviteError(null);
    try {
      await revokeTripInviteCloud(
        cloudTripId,
        matchingInvite.cloudId,
        matchingInvite.token,
        user.uid
      );
      setInvites((prev) =>
        prev.filter(
          (i) => i.cloudId !== matchingInvite.cloudId && i.token !== matchingInvite.token
        )
      );
      onInvitesChanged?.();
      onNotify?.('Invite link revoked');
    } catch {
      pausedAutoCreateKeysRef.current.delete(baseKey);
      setInviteError(
        isOnline
          ? 'Could not revoke invite link. Please try again.'
          : 'Go online to revoke this invite link.'
      );
    } finally {
      setRevokingInvite(false);
    }
  };

  const handleCreateManualInvite = async () => {
    if (!trip || !cloudTripId || !user || !owner || creatingInvite || revokingInvite) return;
    const baseKey = `${cloudTripId}::${inviteRole}::${expiresIn7Days ? '7d' : 'perm'}`;
    pausedAutoCreateKeysRef.current.delete(baseKey);
    inFlightKeyRef.current = baseKey;
    setCreatingInvite(true);
    setInviteError(null);
    try {
      const created = await createTripInviteCloud(
        cloudTripId,
        {
          id: trip.id,
          name: trip.name,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          cover: trip.cover,
        },
        user,
        { role: inviteRole, expiresIn7Days }
      );
      setInvites((prev) => [created, ...prev.filter((i) => i.token !== created.token)]);
      onInvitesChanged?.();
      onNotify?.(`Created ${formatRoleLabel(inviteRole).toLowerCase()} invite link`);
    } catch {
      setInviteError(
        isOnline
          ? 'Unable to generate an invite link. Please try again.'
          : 'Go online to generate a shareable invite link.'
      );
    } finally {
      inFlightKeyRef.current = null;
      setCreatingInvite(false);
    }
  };

  const handleConfirmRemoveSharing = async () => {
    if (!trip || !cloudTripId || !user || !owner || removingSharing) return;
    setRemovingSharing(true);
    setRemoveError(null);
    try {
      await removeTripSharingCloud(trip.id, cloudTripId, user.uid);
      const removedTitle = trip.name;
      setConfirmRemoveOpen(false);
      onNotify?.(`Removed sharing for "${removedTitle}"`);
      onClose();
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      const friendly =
        raw && !raw.startsWith('{')
          ? raw
          : isOnline
            ? 'Could not remove sharing right now. Please try again.'
            : 'Connect to the internet before removing sharing.';
      setRemoveError(friendly);
    } finally {
      setRemovingSharing(false);
    }
  };

  if (!trip) return null;

  return (
    <>
      <EL15GlassDialog
        open={open}
        onClose={() => {
          if (!removingSharing && !confirmRemoveOpen) onClose();
        }}
        maxWidth={500}
        headerIcon={
          <EL14IconTile>
            <Users size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title={`Share "${trip.name}"`}
        subtitle={
          owner
            ? 'Invite collaborators by link or QR code'
            : `${memberEntries.length} ${memberEntries.length === 1 ? 'member' : 'members'} in this shared trip`
        }
        footer={
          <>
            {owner && Boolean(trip.cloudId) && (
              <EL01Button
                variant="danger"
                startIcon={<Link2Off size={15} strokeWidth={2} />}
                disabled={removingSharing}
                onClick={() => {
                  setRemoveError(null);
                  setConfirmRemoveOpen(true);
                }}
                className="sm:mr-auto"
              >
                Remove sharing
              </EL01Button>
            )}
            {!hideManageMembersLink && trip.id !== undefined && trip.cloudId && (
              <EL01Button
                variant="glass"
                startIcon={<Users size={15} strokeWidth={2} />}
                disabled={removingSharing}
                onClick={() => {
                  onClose();
                  navigate(`/trips/${trip.id}/members`);
                }}
              >
                Manage members
              </EL01Button>
            )}
            <EL01Button variant="primary" disabled={removingSharing} onClick={onClose}>
              Done
            </EL01Button>
          </>
        }
      >
      <div className="flex flex-col gap-4 py-1">
        {owner ? (
          <>
            {/* Role selection chips (EL-02) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="caption font-bold uppercase tracking-wide">INVITE ACCESS</span>
                <span className="caption">
                  {inviteRole === 'editor'
                    ? 'Can edit itinerary, packing & budget'
                    : 'Read-only access'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <EL02Chip
                  label="Editor"
                  icon={<Pencil size={13} strokeWidth={2.2} />}
                  selected={inviteRole === 'editor'}
                  onClick={() => setInviteRole('editor')}
                />
                <EL02Chip
                  label="Viewer"
                  icon={<Eye size={13} strokeWidth={2.2} />}
                  selected={inviteRole === 'viewer'}
                  onClick={() => setInviteRole('viewer')}
                />
              </div>
            </div>

            {/* Expiration toggle (EL-10) */}
            <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5">
              <EL10Switch
                checked={expiresIn7Days}
                onChange={setExpiresIn7Days}
                disabled={loadingInvites || creatingInvite}
                label="Link expires in 7 days"
                description={
                  expiresIn7Days
                    ? matchingInvite?.expiresAt
                      ? `Expires ${formatExpiryLabel(matchingInvite.expiresAt)}`
                      : 'Automatically expires 7 days after creation'
                    : 'Active until you revoke or reset the link'
                }
              />
            </div>

            {/* Invite link + QR + Copy + Native Share */}
            <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="caption font-bold uppercase tracking-wide flex items-center gap-1.5">
                  <Link2 size={13} strokeWidth={2.2} className="text-[var(--accent)]" />
                  INVITE LINK ({formatRoleLabel(inviteRole).toUpperCase()})
                </span>
                {matchingInvite && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={creatingInvite || revokingInvite}
                      onClick={() => void handleRegenerateInvite()}
                      className="touch-target-44 inline-flex items-center gap-1 text-[11.5px] font-bold text-[var(--accent)] hover:underline disabled:opacity-50 cursor-pointer min-h-[32px] px-2 rounded-[var(--r-small)] whitespace-nowrap"
                    >
                      <RefreshCw
                        size={12}
                        strokeWidth={2.2}
                        className={creatingInvite ? 'animate-spin' : ''}
                      />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      disabled={creatingInvite || revokingInvite}
                      onClick={() => void handleRevokeInvite()}
                      className="touch-target-44 inline-flex items-center gap-1 text-[11.5px] font-bold text-[var(--danger)] hover:underline disabled:opacity-50 cursor-pointer min-h-[32px] px-2 rounded-[var(--r-small)] whitespace-nowrap"
                    >
                      <Link2Off size={12} strokeWidth={2.2} />
                      <span>{revokingInvite ? 'Revoking...' : 'Revoke'}</span>
                    </button>
                  </div>
                )}
              </div>

              {inviteError ? (
                <div
                  role="alert"
                  className="px-3 py-2.5 rounded-[var(--r-field)] text-[12.5px] font-medium"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--danger) 14%, transparent)',
                    color: 'var(--danger)',
                  }}
                >
                  {inviteError}
                </div>
              ) : loadingInvites || creatingInvite ? (
                <div className="flex items-center justify-center gap-2.5 py-8 text-[13px] font-medium text-[var(--ct2)]">
                  <RefreshCw size={16} strokeWidth={2} className="animate-spin text-[var(--accent)]" />
                  <span>Preparing {formatRoleLabel(inviteRole).toLowerCase()} invite link...</span>
                </div>
              ) : !shareUrl ? (
                <div className="rounded-[var(--r-field)] bg-[var(--field)] px-4 py-5 text-center flex flex-col items-center gap-2.5">
                  <Link2Off size={18} strokeWidth={2} className="text-[var(--danger)]" />
                  <div className="text-[13.5px] font-bold text-[var(--ct)]">
                    Invite link revoked
                  </div>
                  <p className="caption max-w-[280px] leading-relaxed">
                    Previous links for this role can no longer be used. Create a fresh link whenever you&apos;re ready to invite someone.
                  </p>
                  <EL01Button
                    variant="tinted"
                    size="sm"
                    startIcon={<Link2 size={14} strokeWidth={2} />}
                    onClick={() => void handleCreateManualInvite()}
                  >
                    Create invite link
                  </EL01Button>
                </div>
              ) : (
                <>
                  {/* URL bar + Copy */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-[var(--r-field)] bg-[var(--field)]">
                    <span className="selectable flex-1 min-w-0 truncate text-[12.5px] font-mono text-[var(--ct)] select-all">
                      {shareUrl}
                    </span>
                    <EL01Button
                      variant={copied ? 'tinted' : 'glass'}
                      size="sm"
                      startIcon={
                        copied ? (
                          <Check size={14} strokeWidth={2.3} />
                        ) : (
                          <Copy size={14} strokeWidth={2} />
                        )
                      }
                      onClick={() => void copyShareUrl()}
                      className="!px-3 shrink-0"
                    >
                      {copied ? 'Copied' : 'Copy'}
                    </EL01Button>
                  </div>

                  {/* QR Code + Native Share */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                    <div
                      className="bg-white p-3 rounded-[var(--r-field)] shrink-0"
                      aria-label="QR code for trip invite link"
                    >
                      <QRCodeSVG
                        value={shareUrl}
                        size={136}
                        level="M"
                        bgColor="#FFFFFF"
                        fgColor="#0F172A"
                      />
                    </div>

                    <div className="flex flex-col gap-2.5 flex-1 min-w-0 text-center sm:text-left">
                      <div className="text-[13px] font-bold text-[var(--ct)]">
                        Scan QR code or send invite
                      </div>
                      <p className="caption leading-relaxed">
                        Anyone with this link can join as{' '}
                        <strong className="text-[var(--ct)]">
                          {formatRoleLabel(inviteRole)}
                        </strong>{' '}
                        after signing in with Google.
                      </p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                        <EL01Button
                          variant="primary"
                          size="sm"
                          startIcon={<Share2 size={15} strokeWidth={2} />}
                          onClick={() => void handleNativeShare()}
                        >
                          Share link
                        </EL01Button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5 text-[12.5px] text-[var(--ct2)]">
            Only the trip owner can generate or reset invite links.
          </div>
        )}

        {/* Member list with avatars and role chips */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="caption font-bold uppercase tracking-wide">
              MEMBERS ({memberEntries.length})
            </span>
          </div>

          {memberEntries.length === 0 ? (
            <div className="rounded-[var(--r-field)] bg-[var(--surface)] border-dashed border-2 border-[var(--divider)] px-4 py-5 text-center flex flex-col items-center gap-1.5">
              <Users size={18} strokeWidth={2} className="text-[var(--accent)]" />
              <div className="text-[13.5px] font-bold text-[var(--ct)]">No members yet</div>
              <p className="caption">
                Send the invite link or QR code above to add collaborators.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-[var(--r-field)] bg-[var(--surface)] divide-y divide-[var(--divider)] overflow-hidden">
                {memberEntries.map(([uid, role]) => {
                  const profile = memberProfiles[uid];
                  const isMe = uid === user?.uid;
                  const fallbackName = isMe
                    ? user?.displayName || user?.email?.split('@')[0] || 'You'
                    : role === 'owner'
                      ? 'Trip Owner'
                      : 'Collaborator';
                  const displayName = profile?.displayName || fallbackName;
                  const photoURL = isMe
                    ? profile?.photoURL || user?.photoURL || undefined
                    : profile?.photoURL;

                  return (
                    <div
                      key={uid}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <MemberAvatar
                          uid={uid}
                          name={displayName}
                          photoURL={photoURL}
                          size={34}
                          ringColor="var(--dialog)"
                          isOnline={activeUids.has(uid)}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[13.5px] font-bold text-[var(--ct)] truncate">
                              {displayName}
                            </span>
                            {isMe && (
                              <span className="text-[11px] font-semibold text-[var(--ct2)] shrink-0">
                                (You)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <EL02Chip
                        tone={
                          role === 'owner'
                            ? 'accent'
                            : role === 'editor'
                              ? 'success'
                              : 'neutral'
                        }
                        icon={
                          role === 'owner' ? (
                            <Crown size={11} strokeWidth={2.2} />
                          ) : role === 'editor' ? (
                            <Pencil size={11} strokeWidth={2.2} />
                          ) : (
                            <Eye size={11} strokeWidth={2.2} />
                          )
                        }
                        label={formatRoleLabel(role)}
                      />
                    </div>
                  );
                })}
              </div>

              {memberEntries.length === 1 && (
                <p className="caption px-0.5">
                  No other collaborators yet — share the invite link or QR code above.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </EL15GlassDialog>

    <EL15GlassDialog
      open={confirmRemoveOpen}
      onClose={() => {
        if (!removingSharing) setConfirmRemoveOpen(false);
      }}
      maxWidth={440}
      headerIcon={
        <EL14IconTile style={{ background: 'var(--danger)', color: '#FFFFFF' }}>
          <Link2Off size={18} strokeWidth={2} />
        </EL14IconTile>
      }
      title={`Remove sharing for "${trip.name}"?`}
      subtitle="Switch back to a local-only trip"
      footer={
        <>
          <EL01Button
            variant="glass"
            disabled={removingSharing}
            onClick={() => setConfirmRemoveOpen(false)}
          >
            Cancel
          </EL01Button>
          <EL01Button
            variant="danger"
            loading={removingSharing}
            startIcon={<Link2Off size={15} strokeWidth={2} />}
            onClick={() => void handleConfirmRemoveSharing()}
          >
            Remove sharing
          </EL01Button>
        </>
      }
    >
      <div className="flex flex-col gap-3 py-1">
        <p className="text-[14px] text-[var(--ct2)] leading-relaxed">
          All invite links and cloud sync data for{' '}
          <strong className="text-[var(--ct)]">{trip.name}</strong> will be deleted, and
          other collaborators will lose access. Your trip, stops, expenses, and checklist
          will stay saved on this device.
        </p>
        {removeError && (
          <div
            role="alert"
            className="px-3 py-2.5 rounded-[var(--r-field)] text-[12.5px] font-medium"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--danger) 14%, transparent)',
              color: 'var(--danger)',
            }}
          >
            {removeError}
          </div>
        )}
      </div>
    </EL15GlassDialog>
  </>
  );
};
