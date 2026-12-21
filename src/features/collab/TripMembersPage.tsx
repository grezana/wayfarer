import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Cloud,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Link2,
  Link2Off,
  Lock,
  LogOut,
  Minus,
  Pencil,
  QrCode,
  RefreshCw,
  Share2,
  ShieldCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import {
  isTripOwner,
  useTrip,
  useTrips,
  type TripInvite,
  type TripRole,
} from '../../db';
import { readInviteDefaultsSync } from '../../db/settingsStorage';
import { getPublicAppOrigin } from '../../native/native';
import { useAuth } from '../../firebase/AuthContext';
import {
  changeTripMemberRoleCloud,
  createTripInviteCloud,
  fetchTripInvitesCloud,
  leaveSharedTripCloud,
  removeTripMemberCloud,
  revokeTripInviteCloud,
  transferTripOwnershipCloud,
} from '../../firebase/syncService';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import { useTripPresence } from '../../firebase/useTripPresence';
import {
  EL01Button,
  EL02Chip,
  EL04Segmented,
  EL05Card,
  EL08IconButton,
  EL10Switch,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
} from '../../components/glass';
import {
  MemberAvatar,
  MemberAvatarStack,
  getSortedMemberEntries,
} from '../../components/collab/MemberAvatarStack';
import { ShareTripDialog } from '../../components/collab/ShareTripDialog';

type MemberSegmentRole = 'owner' | 'editor' | 'viewer';

interface MemberTarget {
  uid: string;
  name: string;
  currentRole: TripRole;
}

function formatRoleLabel(role: TripRole | null): string {
  if (role === 'owner') return 'Owner';
  if (role === 'editor') return 'Editor';
  return 'View only';
}

function formatMemberChipLabel(role: TripRole): string {
  if (role === 'owner') return 'Owner';
  if (role === 'editor') return 'Editor';
  return 'Viewer';
}

function formatInviteExpiryShort(expiresAt?: number): string {
  if (!expiresAt) return 'No expiry';
  const daysLeft = Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000));
  if (daysLeft <= 1) return 'Expires soon';
  return `Expires in ${daysLeft}d`;
}

export const TripMembersPage: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const numericTripId = tripId ? Number(tripId) : undefined;
  const navigate = useNavigate();

  const { user, authReady, signingIn, syncing, isOnline, signInWithGoogle, shareTrip } =
    useAuth();
  const { trip, role, isLoading: tripLoading } = useTrip(numericTripId);
  const { updateTrip } = useTrips();

  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [togglingBudget, setTogglingBudget] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const [inviteRole, setInviteRole] = useState<Exclude<TripRole, 'owner'>>(
    () => readInviteDefaultsSync().defaultRole
  );
  const [invites, setInvites] = useState<TripInvite[]>([]);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [revokingInvite, setRevokingInvite] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [transferTarget, setTransferTarget] = useState<MemberTarget | null>(null);
  const [removeTarget, setRemoveTarget] = useState<MemberTarget | null>(null);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const memberEntries = useMemo(
    () =>
      trip
        ? getSortedMemberEntries(trip.members, trip.ownerId, user?.uid)
        : [],
    [trip, user?.uid]
  );

  const nonOwnerMembers = useMemo(
    () =>
      memberEntries.filter(
        ([uid, memberRole]) => memberRole !== 'owner' && uid !== trip?.ownerId
      ),
    [memberEntries, trip?.ownerId]
  );

  const memberUids = useMemo(
    () => memberEntries.map(([uid]) => uid),
    [memberEntries]
  );
  const memberProfiles = useMemberProfiles(memberUids);
  const { activeUids } = useTripPresence(trip);

  const owner = Boolean(trip && isTripOwner(trip, user?.uid));
  const actorName = user?.displayName || user?.email?.split('@')[0] || 'Tripmate User';

  const getDisplayName = (uid: string, memberRole: TripRole): string => {
    const profile = memberProfiles[uid];
    if (profile?.displayName) return profile.displayName;
    if (uid === user?.uid) {
      return user?.displayName || user?.email?.split('@')[0] || 'You';
    }
    return memberRole === 'owner' ? 'Trip Owner' : 'Collaborator';
  };

  const loadOwnerInvites = useCallback(async () => {
    if (!trip?.cloudId || !owner || !user) {
      setInvites([]);
      return;
    }
    setLoadingInvites(true);
    try {
      const list = await fetchTripInvitesCloud(trip.cloudId, trip.id ?? 0);
      setInvites(list);
    } catch {
      // Keep UI quiet if offline or temporarily unavailable
    } finally {
      setLoadingInvites(false);
    }
  }, [trip?.cloudId, trip?.id, owner, user]);

  useEffect(() => {
    void loadOwnerInvites();
  }, [loadOwnerInvites]);

  const activeInviteForRole = useMemo(() => {
    const now = Date.now();
    return (
      invites.find((inv) => {
        if (inv.deleted || inv.revoked || inv.role !== inviteRole) return false;
        if (inv.expiresAt !== undefined && inv.expiresAt <= now) return false;
        return true;
      }) ?? null
    );
  }, [invites, inviteRole]);

  const inviteLinkUrl = useMemo(() => {
    if (!activeInviteForRole?.token) return '';
    return `${getPublicAppOrigin()}/join/${activeInviteForRole.token}`;
  }, [activeInviteForRole?.token]);

  useEffect(() => {
    setCopiedInvite(false);
  }, [inviteLinkUrl]);

  const handleCopyInviteLink = async () => {
    if (!inviteLinkUrl || typeof navigator === 'undefined') return;
    try {
      await navigator.clipboard.writeText(inviteLinkUrl);
      setCopiedInvite(true);
      setToast({ message: 'Invite link copied' });
      window.setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      setToast({ message: 'Could not copy link', isError: true });
    }
  };

  const handleCreateQuickInvite = async () => {
    if (!trip?.cloudId || !user || !owner || creatingInvite || revokingInvite) return;
    setCreatingInvite(true);
    try {
      const created = await createTripInviteCloud(
        trip.cloudId,
        {
          id: trip.id,
          name: trip.name,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          cover: trip.cover,
        },
        user,
        { role: inviteRole, expiresIn7Days: true }
      );
      setInvites((prev) => [created, ...prev.filter((i) => i.token !== created.token)]);
      setToast({
        message: `Created ${inviteRole === 'editor' ? 'Editor' : 'Viewer'} invite link`,
      });
    } catch {
      setToast({
        message: isOnline
          ? 'Could not create invite link. Please try again.'
          : 'Go online to create an invite link.',
        isError: true,
      });
    } finally {
      setCreatingInvite(false);
    }
  };

  const handleRevokeQuickInvite = async () => {
    if (
      !trip?.cloudId ||
      !user ||
      !owner ||
      !activeInviteForRole?.cloudId ||
      revokingInvite ||
      creatingInvite
    ) {
      return;
    }
    setRevokingInvite(true);
    try {
      await revokeTripInviteCloud(
        trip.cloudId,
        activeInviteForRole.cloudId,
        activeInviteForRole.token,
        user.uid
      );
      setInvites((prev) =>
        prev.filter(
          (i) =>
            i.cloudId !== activeInviteForRole.cloudId &&
            i.token !== activeInviteForRole.token
        )
      );
      setToast({ message: 'Invite link revoked' });
    } catch {
      setToast({
        message: isOnline
          ? 'Could not revoke invite link. Please try again.'
          : 'Go online to revoke this invite link.',
        isError: true,
      });
    } finally {
      setRevokingInvite(false);
    }
  };

  const handleToggleHideBudget = async (checked: boolean) => {
    if (!trip?.id || !owner || togglingBudget) return;
    setTogglingBudget(true);
    try {
      await updateTrip(trip.id, { hideBudgetFromViewers: checked });
      setToast({
        message: checked
          ? 'Budget hidden from viewers'
          : 'Budget visible to viewers',
      });
    } catch {
      setToast({
        message: 'Could not update budget visibility. Please try again.',
        isError: true,
      });
    } finally {
      setTogglingBudget(false);
    }
  };

  const handleRoleSegmentChange = async (
    targetUid: string,
    targetName: string,
    currentRole: TripRole,
    nextRole: MemberSegmentRole
  ) => {
    if (!trip?.id || !trip.cloudId || !user || !owner || busyUid || nextRole === currentRole) {
      return;
    }

    if (nextRole === 'owner') {
      setTransferTarget({ uid: targetUid, name: targetName, currentRole });
      return;
    }

    setBusyUid(targetUid);
    try {
      await changeTripMemberRoleCloud(
        trip.id,
        trip.cloudId,
        user.uid,
        targetUid,
        nextRole,
        actorName,
        targetName
      );
      setToast({
        message: `${targetName} is now ${nextRole === 'editor' ? 'an Editor' : 'a Viewer'}`,
      });
    } catch {
      setToast({
        message: 'Could not update member role. Please try again.',
        isError: true,
      });
    } finally {
      setBusyUid(null);
    }
  };

  const handleConfirmTransferOwnership = async () => {
    if (!trip?.id || !trip.cloudId || !user || !owner || !transferTarget || transferring) {
      return;
    }
    setTransferring(true);
    try {
      await transferTripOwnershipCloud(
        trip.id,
        trip.cloudId,
        user.uid,
        transferTarget.uid,
        actorName,
        transferTarget.name
      );
      const promotedName = transferTarget.name;
      setTransferTarget(null);
      setToast({
        message: `Transferred ownership to ${promotedName}`,
      });
    } catch {
      setToast({
        message: 'Could not transfer ownership. Check your connection and try again.',
        isError: true,
      });
    } finally {
      setTransferring(false);
    }
  };

  const handleConfirmRemoveMember = async () => {
    if (!trip?.id || !trip.cloudId || !user || !owner || !removeTarget || removing) {
      return;
    }
    setRemoving(true);
    try {
      await removeTripMemberCloud(
        trip.id,
        trip.cloudId,
        user.uid,
        removeTarget.uid,
        actorName,
        removeTarget.name
      );
      const removedName = removeTarget.name;
      setRemoveTarget(null);
      setToast({
        message: `Removed ${removedName} from trip`,
      });
    } catch {
      setToast({
        message: 'Could not remove member. Please try again.',
        isError: true,
      });
    } finally {
      setRemoving(false);
    }
  };

  const handleConfirmLeaveTrip = async () => {
    if (!trip?.id || !trip.cloudId || !user || !trip.ownerId || owner || leaving) {
      return;
    }
    setLeaving(true);
    try {
      await leaveSharedTripCloud(
        trip.id,
        trip.cloudId,
        user.uid,
        trip.ownerId,
        actorName
      );
      setLeaveConfirmOpen(false);
      navigate('/trips', { replace: true });
    } catch {
      setToast({
        message: 'Could not leave this trip. Check your connection and try again.',
        isError: true,
      });
      setLeaving(false);
    }
  };

  const handleShareLocalTrip = async () => {
    if (!trip?.id) return;
    if (!user) {
      const signedIn = await signInWithGoogle();
      if (!signedIn) return;
    }
    const cloudId = await shareTrip(trip.id);
    if (cloudId) {
      setToast({ message: `Shared "${trip.name}" to cloud` });
    }
  };

  if (tripLoading || !authReady) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
          role="status"
          aria-label="Loading trip members"
        />
      </div>
    );
  }

  if (!trip || trip.id === undefined) {
    return (
      <EL05Card className="mt-2 border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3 py-8">
        <EL14IconTile>
          <Users size={20} strokeWidth={2} />
        </EL14IconTile>
        <h2 className="label text-[var(--ct)]">Trip not found</h2>
        <p className="text-[14px] text-[var(--ct2)] max-w-[300px]">
          This trip may have been deleted or you no longer have access to it.
        </p>
        <EL01Button variant="primary" onClick={() => navigate('/trips')}>
          Back to Trips
        </EL01Button>
      </EL05Card>
    );
  }

  if (!trip.cloudId) {
    return (
      <div className="flex flex-col gap-4 max-w-[760px] w-full mx-auto">
        <EL05Card className="text-center flex flex-col items-center gap-3.5 py-8">
          <EL14IconTile>
            <Share2 size={20} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="label text-[var(--ct)]">{trip.name} is local only</h2>
          <p className="text-[14px] text-[var(--ct2)] max-w-[360px] leading-relaxed">
            Share this trip to Firestore first to invite collaborators, manage roles, and control budget visibility.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <EL01Button
              variant="glass"
              onClick={() => navigate(`/trips/${trip.id}`)}
            >
              Back to Trip
            </EL01Button>
            <EL01Button
              variant="primary"
              loading={signingIn || syncing}
              startIcon={<Share2 size={16} strokeWidth={2} />}
              onClick={() => void handleShareLocalTrip()}
            >
              {user ? 'Share trip' : 'Sign in & share'}
            </EL01Button>
          </div>
        </EL05Card>
      </div>
    );
  }

  const permissionRows: Array<{
    key: TripRole;
    label: string;
    view: 'yes' | 'no';
    edit: 'yes' | 'no';
    budget: 'yes' | 'hidden';
    invite: 'yes' | 'no';
  }> = [
    {
      key: 'owner',
      label: 'Owner',
      view: 'yes',
      edit: 'yes',
      budget: 'yes',
      invite: 'yes',
    },
    {
      key: 'editor',
      label: 'Editor',
      view: 'yes',
      edit: 'yes',
      budget: 'yes',
      invite: 'no',
    },
    {
      key: 'viewer',
      label: 'Viewer',
      view: 'yes',
      edit: 'no',
      budget: trip.hideBudgetFromViewers ? 'hidden' : 'yes',
      invite: 'no',
    },
  ];

  const renderPermissionCell = (
    state: 'yes' | 'no' | 'hidden',
    desc: string
  ): React.ReactElement => {
    if (state === 'yes') {
      return (
        <span
          aria-label={`${desc}: Allowed`}
          title="Allowed"
          className="inline-flex items-center justify-center w-6 h-6 rounded-full mx-auto"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--accent) 14%, transparent)',
            color: 'var(--accent)',
          }}
        >
          <Check size={13} strokeWidth={2.5} aria-hidden="true" />
        </span>
      );
    }
    if (state === 'hidden') {
      return (
        <span
          aria-label={`${desc}: Hidden from viewers`}
          title="Hidden from viewers"
          className="inline-flex items-center justify-center w-6 h-6 rounded-full mx-auto"
          style={{
            backgroundColor: 'color-mix(in srgb, #F2A33A 18%, transparent)',
            color: 'var(--warn-text)',
          }}
        >
          <EyeOff size={12.5} strokeWidth={2.2} aria-hidden="true" />
        </span>
      );
    }
    return (
      <span
        aria-label={`${desc}: Not allowed`}
        title="Not allowed"
        className="inline-flex items-center justify-center w-6 h-6 rounded-full mx-auto text-[var(--ct3)]"
      >
        <Minus size={13} strokeWidth={2.2} aria-hidden="true" />
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-5 max-w-[1060px] w-full mx-auto pb-8">
      {/* Header Summary Card */}
      <EL05Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 flex flex-col gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="label text-[var(--ct)] truncate">{trip.name}</h2>
              <span
                role="img"
                aria-label="Shared trip"
                title="Shared trip"
                className="inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 bg-[var(--tint)] text-[var(--accent)]"
              >
                <Cloud size={12} strokeWidth={2.1} aria-hidden="true" />
              </span>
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
              <MemberAvatarStack
                members={trip.members}
                ownerId={trip.ownerId}
                profiles={memberProfiles}
                currentUid={user?.uid}
                activeUids={activeUids}
                maxVisible={4}
                size={26}
                ringColor="var(--elevated)"
              />
            </div>
            <p className="text-[13.5px] font-medium text-[var(--ct2)]">
              {trip.destination} · {memberEntries.length}{' '}
              {memberEntries.length === 1 ? 'member' : 'members'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {owner && (
              <EL01Button
                variant="primary"
                size="sm"
                startIcon={<Share2 size={15} strokeWidth={2} />}
                onClick={() => setShareDialogOpen(true)}
              >
                Invite
              </EL01Button>
            )}
          </div>
        </div>
      </EL05Card>

      {/* Responsive 2-column layout (Tablet 700-1100: 300px right / Desktop >1100: 360px right) */}
      <div className="grid grid-cols-1 min-[700px]:grid-cols-[minmax(0,1fr)_300px] min-[1101px]:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        {/* Left Column: Members + Hide Budget + Transfer Ownership / Leave Trip */}
        <div className="flex flex-col gap-4 min-w-0">
          {/* Members List & Role Management (COL-06) */}
          <EL05Card>
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div>
                <h3 className="label text-[var(--ct)]">
                  Members ({memberEntries.length})
                </h3>
                <p className="caption mt-0.5">
                  {owner
                    ? 'Switch member roles, transfer ownership, or remove collaborators.'
                    : 'Only the trip owner can change roles or remove members.'}
                </p>
              </div>
            </div>

            {memberEntries.length === 0 ? (
              <div className="rounded-[var(--r-field)] bg-[var(--surface)] border-dashed border-2 border-[var(--divider)] p-6 text-center flex flex-col items-center gap-2.5">
                <EL14IconTile>
                  <Users size={20} strokeWidth={2} />
                </EL14IconTile>
                <div className="text-[14.5px] font-bold text-[var(--ct)]">No members yet</div>
                <p className="caption max-w-[260px]">
                  Invite travel companions with a link or QR code to collaborate on this trip.
                </p>
                {owner && (
                  <EL01Button
                    variant="tinted"
                    size="sm"
                    startIcon={<Share2 size={15} strokeWidth={2} />}
                    onClick={() => setShareDialogOpen(true)}
                  >
                    Invite collaborators
                  </EL01Button>
                )}
              </div>
            ) : (
              <>
                <div className="rounded-[var(--r-field)] bg-[var(--surface)] divide-y divide-[var(--divider)] overflow-hidden">
                  {memberEntries.map(([uid, memberRole]) => {
                    const displayName = getDisplayName(uid, memberRole);
                    const profile = memberProfiles[uid];
                    const isMe = uid === user?.uid;
                    const photoURL = isMe
                      ? profile?.photoURL || user?.photoURL || undefined
                      : profile?.photoURL;
                    const isRowOwner = memberRole === 'owner' || uid === trip.ownerId;
                    const rowBusy = busyUid === uid;

                    return (
                      <div
                        key={uid}
                        className="flex flex-col min-[1180px]:flex-row min-[1180px]:items-center justify-between gap-3 px-3.5 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <MemberAvatar
                            uid={uid}
                            name={displayName}
                            photoURL={photoURL}
                            size={38}
                            ringColor="var(--elevated)"
                            isOnline={activeUids.has(uid)}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-[14.5px] font-bold text-[var(--ct)] truncate">
                                {displayName}
                              </span>
                              {isMe && (
                                <span className="text-[11.5px] font-semibold text-[var(--ct2)] shrink-0">
                                  (You)
                                </span>
                              )}
                            </div>
                            <div className="caption">
                              {isRowOwner
                                ? 'Full access · manages members & settings'
                                : memberRole === 'editor'
                                  ? 'Can edit itinerary, packing & expenses'
                                  : 'View only access'}
                            </div>
                          </div>
                        </div>

                        {isRowOwner ? (
                          <div className="flex items-center justify-end shrink-0">
                            <EL02Chip
                              tone="accent"
                              className="!bg-[var(--tint)]"
                              icon={<Crown size={12} strokeWidth={2.2} />}
                              label="Owner"
                            />
                          </div>
                        ) : owner ? (
                          <div className="flex items-center justify-end gap-2 shrink-0 flex-wrap">
                            <div className="w-[224px] max-w-full">
                              <EL04Segmented<MemberSegmentRole>
                                compact
                                ariaLabel={`Role for ${displayName}`}
                                value={memberRole}
                                onChange={(nextRole) =>
                                  void handleRoleSegmentChange(
                                    uid,
                                    displayName,
                                    memberRole,
                                    nextRole
                                  )
                                }
                                options={[
                                  {
                                    value: 'owner',
                                    label: 'Owner',
                                    ariaLabel: `Transfer ownership to ${displayName}`,
                                  },
                                  {
                                    value: 'editor',
                                    label: 'Editor',
                                    ariaLabel: `Set ${displayName} as Editor`,
                                  },
                                  {
                                    value: 'viewer',
                                    label: 'Viewer',
                                    ariaLabel: `Set ${displayName} as Viewer`,
                                  },
                                ]}
                                className={rowBusy ? 'opacity-60 pointer-events-none' : ''}
                              />
                            </div>

                            <EL08IconButton
                              variant="glass"
                              aria-label={`Remove ${displayName}`}
                              title={`Remove ${displayName}`}
                              disabled={rowBusy}
                              onClick={() =>
                                setRemoveTarget({
                                  uid,
                                  name: displayName,
                                  currentRole: memberRole,
                                })
                              }
                            >
                              <UserMinus
                                size={16}
                                strokeWidth={2}
                                style={{ color: 'var(--danger)' }}
                              />
                            </EL08IconButton>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end shrink-0">
                            <EL02Chip
                              tone={memberRole === 'editor' ? 'success' : 'neutral'}
                              icon={
                                memberRole === 'editor' ? (
                                  <Pencil size={11} strokeWidth={2.2} />
                                ) : (
                                  <Eye size={11} strokeWidth={2.2} />
                                )
                              }
                              label={formatMemberChipLabel(memberRole)}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {memberEntries.length === 1 && (
                  <div className="mt-3 rounded-[var(--r-field)] bg-[var(--surface)] border-dashed border-2 border-[var(--divider)] p-4 text-center flex flex-col items-center gap-2">
                    <div className="text-[13.5px] font-bold text-[var(--ct)]">
                      No collaborators yet
                    </div>
                    <p className="caption max-w-[280px]">
                      Share an invite link or QR code so companions can join and plan together.
                    </p>
                    {owner && (
                      <EL01Button
                        variant="tinted"
                        size="sm"
                        startIcon={<Share2 size={14} strokeWidth={2} />}
                        onClick={() => setShareDialogOpen(true)}
                      >
                        Invite collaborators
                      </EL01Button>
                    )}
                  </div>
                )}
              </>
            )}
          </EL05Card>

          {/* Budget Visibility Card */}
          <EL05Card>
            <div className="flex items-center gap-2.5 mb-3">
              <EL14IconTile>
                {trip.hideBudgetFromViewers ? (
                  <EyeOff size={18} strokeWidth={2} />
                ) : (
                  <Lock size={18} strokeWidth={2} />
                )}
              </EL14IconTile>
              <div className="min-w-0">
                <h3 className="label text-[var(--ct)]">Viewer Permissions</h3>
                <p className="caption">
                  Viewers have read-only itinerary, packing, and notes access.
                </p>
              </div>
            </div>

            <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5">
              {owner ? (
                <EL10Switch
                  id="hide-budget-viewers-switch"
                  checked={Boolean(trip.hideBudgetFromViewers)}
                  disabled={togglingBudget}
                  onChange={(checked) => void handleToggleHideBudget(checked)}
                  label="Hide budget from viewers"
                  description="Prevent members with the Viewer role from seeing trip budget totals and expenses."
                />
              ) : (
                <div className="flex items-center justify-between gap-3 min-h-[40px]">
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-[var(--ct)]">
                      Hide budget from viewers
                    </div>
                    <div className="caption mt-0.5">
                      {trip.hideBudgetFromViewers
                        ? 'Enabled by trip owner — budget totals and expenses are hidden from viewers.'
                        : 'Off — viewers can inspect trip budget totals and expenses.'}
                    </div>
                  </div>
                  <EL02Chip
                    tone={trip.hideBudgetFromViewers ? 'warning' : 'neutral'}
                    label={trip.hideBudgetFromViewers ? 'Hidden' : 'Visible'}
                  />
                </div>
              )}
            </div>
          </EL05Card>

          {/* Transfer Ownership / Leave Trip Card */}
          <EL05Card>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                <div className="min-w-0">
                  <h3 className="label text-[var(--ct)]">
                    {owner ? 'Transfer Ownership / Leave Trip' : 'Leave Shared Trip'}
                  </h3>
                  <p className="text-[13px] text-[var(--ct2)] mt-1 leading-relaxed">
                    {owner
                      ? nonOwnerMembers.length > 0
                        ? 'Transfer ownership to another collaborator before leaving this trip. Your role will become Editor.'
                        : 'You are the only member on this shared trip. Invite another collaborator if you want to transfer ownership.'
                      : 'Leaving removes this trip from your device. You can rejoin later with an active invite link.'}
                  </p>
                </div>

                {!owner && (
                  <EL01Button
                    variant="danger"
                    startIcon={<LogOut size={16} strokeWidth={2} />}
                    onClick={() => setLeaveConfirmOpen(true)}
                    className="shrink-0"
                  >
                    Leave trip
                  </EL01Button>
                )}
              </div>

              {owner && nonOwnerMembers.length > 0 && (
                <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                  <span className="caption font-semibold">
                    Quick transfer ownership to:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {nonOwnerMembers.map(([uid, memberRole]) => {
                      const targetName = getDisplayName(uid, memberRole);
                      return (
                        <EL01Button
                          key={uid}
                          variant="glass"
                          size="sm"
                          startIcon={<Crown size={13} strokeWidth={2.2} />}
                          onClick={() =>
                            setTransferTarget({
                              uid,
                              name: targetName,
                              currentRole: memberRole,
                            })
                          }
                        >
                          {targetName}
                        </EL01Button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </EL05Card>
        </div>

        {/* Right Column: Role-Permission Grid + Invite-Link Card */}
        <aside className="flex flex-col gap-4 min-w-0 min-[700px]:sticky min-[700px]:top-2">
          {/* Role-Permission Grid (View, Edit, Budget, Invite) */}
          <EL05Card>
            <div className="flex items-center gap-2.5 mb-3.5">
              <EL14IconTile>
                <ShieldCheck size={18} strokeWidth={2} />
              </EL14IconTile>
              <div className="min-w-0">
                <h3 className="label text-[var(--ct)]">Role Permissions</h3>
                <p className="caption">Access levels across this trip</p>
              </div>
            </div>

            <div className="rounded-[var(--r-field)] bg-[var(--surface)] overflow-hidden">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--divider)]">
                    <th className="py-2.5 pl-3 pr-2 text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]">
                      Role
                    </th>
                    <th className="py-2.5 px-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]">
                      View
                    </th>
                    <th className="py-2.5 px-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]">
                      Edit
                    </th>
                    <th className="py-2.5 px-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]">
                      Budget
                    </th>
                    <th className="py-2.5 pl-1.5 pr-3 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]">
                      Invite
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {permissionRows.map((row) => {
                    const isCurrentUserRole = role === row.key;
                    return (
                      <tr
                        key={row.key}
                        style={
                          isCurrentUserRole
                            ? {
                                backgroundColor:
                                  'color-mix(in srgb, var(--accent) 8%, transparent)',
                              }
                            : undefined
                        }
                      >
                        <td className="py-2.5 pl-3 pr-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[13px] font-bold text-[var(--ct)]">
                              {row.label}
                            </span>
                            {isCurrentUserRole && (
                              <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--accent)]">
                                You
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-1.5 text-center">
                          {renderPermissionCell(row.view, `${row.label} view`)}
                        </td>
                        <td className="py-2.5 px-1.5 text-center">
                          {renderPermissionCell(row.edit, `${row.label} edit`)}
                        </td>
                        <td className="py-2.5 px-1.5 text-center">
                          {renderPermissionCell(row.budget, `${row.label} budget`)}
                        </td>
                        <td className="py-2.5 pl-1.5 pr-3 text-center">
                          {renderPermissionCell(row.invite, `${row.label} invite`)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {trip.hideBudgetFromViewers && (
              <p className="caption mt-2.5 flex items-center gap-1.5 text-[var(--warn-text)]">
                <EyeOff size={12} strokeWidth={2.2} className="shrink-0" />
                <span>Budget and expenses are hidden for Viewers.</span>
              </p>
            )}
          </EL05Card>

          {/* Invite-Link Card */}
          <EL05Card>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <EL14IconTile>
                  <Link2 size={18} strokeWidth={2} />
                </EL14IconTile>
                <div className="min-w-0">
                  <h3 className="label text-[var(--ct)]">Invite Link</h3>
                  <p className="caption truncate">
                    {owner
                      ? 'Share access link or QR code'
                      : 'Managed by trip owner'}
                  </p>
                </div>
              </div>
              {owner && (
                <EL08IconButton
                  variant="glass"
                  aria-label="Open QR code and share settings"
                  title="QR code & settings"
                  onClick={() => setShareDialogOpen(true)}
                >
                  <QrCode size={17} strokeWidth={2} />
                </EL08IconButton>
              )}
            </div>

            {owner ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <EL02Chip
                    label="Editor"
                    icon={<Pencil size={12} strokeWidth={2.2} />}
                    selected={inviteRole === 'editor'}
                    onClick={() => setInviteRole('editor')}
                  />
                  <EL02Chip
                    label="Viewer"
                    icon={<Eye size={12} strokeWidth={2.2} />}
                    selected={inviteRole === 'viewer'}
                    onClick={() => setInviteRole('viewer')}
                  />
                </div>

                {loadingInvites ? (
                  <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-5 flex items-center justify-center gap-2 text-[13px] text-[var(--ct2)]">
                    <RefreshCw size={15} strokeWidth={2} className="animate-spin text-[var(--accent)]" />
                    <span>Checking active links...</span>
                  </div>
                ) : activeInviteForRole && inviteLinkUrl ? (
                  <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-3 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <EL02Chip
                        tone={inviteRole === 'editor' ? 'success' : 'neutral'}
                        className="!h-[24px] !px-2.5 !text-[11px]"
                        label={inviteRole === 'editor' ? 'Editor link' : 'Viewer link'}
                      />
                      <span className="caption tabular-nums">
                        {formatInviteExpiryShort(activeInviteForRole.expiresAt)}
                      </span>
                    </div>

                    <div className="selectable px-2.5 py-2 rounded-[var(--r-small)] bg-[var(--field)] text-[12px] font-mono text-[var(--ct)] truncate select-all">
                      {inviteLinkUrl}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <EL01Button
                        variant={copiedInvite ? 'tinted' : 'primary'}
                        size="sm"
                        className="flex-1 min-w-[96px]"
                        startIcon={
                          copiedInvite ? (
                            <Check size={14} strokeWidth={2.3} />
                          ) : (
                            <Copy size={14} strokeWidth={2} />
                          )
                        }
                        onClick={() => void handleCopyInviteLink()}
                      >
                        {copiedInvite ? 'Copied' : 'Copy'}
                      </EL01Button>
                      <EL01Button
                        variant="danger"
                        size="sm"
                        loading={revokingInvite}
                        startIcon={<Link2Off size={14} strokeWidth={2} />}
                        onClick={() => void handleRevokeQuickInvite()}
                      >
                        Revoke
                      </EL01Button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-3.5 text-center flex flex-col items-center gap-2">
                    <p className="caption leading-relaxed">
                      No active{' '}
                      <strong className="text-[var(--ct)]">
                        {inviteRole === 'editor' ? 'Editor' : 'Viewer'}
                      </strong>{' '}
                      invite link yet.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <EL01Button
                        variant="tinted"
                        size="sm"
                        loading={creatingInvite}
                        startIcon={<Link2 size={14} strokeWidth={2} />}
                        onClick={() => void handleCreateQuickInvite()}
                      >
                        Create link
                      </EL01Button>
                      <EL01Button
                        variant="glass"
                        size="sm"
                        startIcon={<QrCode size={14} strokeWidth={2} />}
                        onClick={() => setShareDialogOpen(true)}
                      >
                        QR &amp; options
                      </EL01Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-3 text-[13px] text-[var(--ct2)] leading-relaxed">
                Only the trip owner can create, copy, or revoke invite links for this shared trip.
              </div>
            )}
          </EL05Card>
        </aside>
      </div>

      {/* Transfer Ownership Dialog (EL-15) */}
      <EL15GlassDialog
        open={Boolean(transferTarget)}
        onClose={() => {
          if (!transferring) setTransferTarget(null);
        }}
        headerIcon={
          <EL14IconTile>
            <Crown size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title="Transfer Ownership?"
        subtitle={transferTarget ? `Promote ${transferTarget.name} to Owner` : undefined}
        footer={
          <>
            <EL01Button
              variant="glass"
              disabled={transferring}
              onClick={() => setTransferTarget(null)}
            >
              Cancel
            </EL01Button>
            <EL01Button
              variant="primary"
              loading={transferring}
              startIcon={<Crown size={16} strokeWidth={2} />}
              onClick={() => void handleConfirmTransferOwnership()}
            >
              Transfer ownership
            </EL01Button>
          </>
        }
      >
        <p className="text-[14px] text-[var(--ct2)] leading-relaxed py-1">
          <strong className="text-[var(--ct)]">{transferTarget?.name}</strong> will become the new
          owner of <strong className="text-[var(--ct)]">{trip.name}</strong> and gain full
          control over members, invites, and deletion. Your role will change to{' '}
          <strong className="text-[var(--ct)]">Editor</strong>.
        </p>
      </EL15GlassDialog>

      {/* Remove Member Dialog (EL-15) */}
      <EL15GlassDialog
        open={Boolean(removeTarget)}
        onClose={() => {
          if (!removing) setRemoveTarget(null);
        }}
        headerIcon={
          <EL14IconTile style={{ background: 'var(--danger)', color: '#FFFFFF' }}>
            <UserMinus size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title="Remove Member?"
        subtitle={removeTarget?.name}
        footer={
          <>
            <EL01Button
              variant="glass"
              disabled={removing}
              onClick={() => setRemoveTarget(null)}
            >
              Cancel
            </EL01Button>
            <EL01Button
              variant="danger"
              loading={removing}
              onClick={() => void handleConfirmRemoveMember()}
            >
              Remove
            </EL01Button>
          </>
        }
      >
        <p className="text-[14px] text-[var(--ct2)] leading-relaxed py-1">
          <strong className="text-[var(--ct)]">{removeTarget?.name}</strong> will immediately lose
          access to <strong className="text-[var(--ct)]">{trip.name}</strong>. You can invite them
          again later with a new link if needed.
        </p>
      </EL15GlassDialog>

      {/* Leave Trip Dialog (EL-15) */}
      <EL15GlassDialog
        open={leaveConfirmOpen}
        onClose={() => {
          if (!leaving) setLeaveConfirmOpen(false);
        }}
        headerIcon={
          <EL14IconTile style={{ background: 'var(--danger)', color: '#FFFFFF' }}>
            <LogOut size={18} strokeWidth={2} />
          </EL14IconTile>
        }
        title={`Leave "${trip.name}"?`}
        subtitle="Remove shared trip from your account"
        footer={
          <>
            <EL01Button
              variant="glass"
              disabled={leaving}
              onClick={() => setLeaveConfirmOpen(false)}
            >
              Stay
            </EL01Button>
            <EL01Button
              variant="danger"
              loading={leaving}
              onClick={() => void handleConfirmLeaveTrip()}
            >
              Leave trip
            </EL01Button>
          </>
        }
      >
        <p className="text-[14px] text-[var(--ct2)] leading-relaxed py-1">
          This trip and its cached itinerary stops, expenses, and checklist items will be removed
          from your device. Other collaborators will keep access.
        </p>
      </EL15GlassDialog>

      {/* Invite Collaborators Dialog */}
      <ShareTripDialog
        open={shareDialogOpen}
        trip={trip}
        hideManageMembersLink
        onClose={() => {
          setShareDialogOpen(false);
          void loadOwnerInvites();
        }}
        onInvitesChanged={() => void loadOwnerInvites()}
        onNotify={(msg) => setToast({ message: msg })}
      />

      <EL16Toast
        open={Boolean(toast)}
        autoHideDuration={3200}
        onClose={() => setToast(null)}
        icon={
          toast?.isError ? (
            <AlertCircle size={18} strokeWidth={2} style={{ color: 'var(--danger)' }} />
          ) : (
            <Users size={18} strokeWidth={2} />
          )
        }
        message={toast?.message ?? ''}
      />
    </div>
  );
};
