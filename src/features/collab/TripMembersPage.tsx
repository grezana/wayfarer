import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Cloud,
  Crown,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Pencil,
  Share2,
  UserMinus,
  Users,
} from 'lucide-react';
import { isTripOwner, useTrip, useTrips, type TripRole } from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import {
  changeTripMemberRoleCloud,
  leaveSharedTripCloud,
  removeTripMemberCloud,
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
import { MemberAvatar, getSortedMemberEntries } from '../../components/collab/MemberAvatarStack';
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

export const TripMembersPage: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const numericTripId = tripId ? Number(tripId) : undefined;
  const navigate = useNavigate();

  const { user, authReady, signingIn, syncing, signInWithGoogle, shareTrip } = useAuth();
  const { trip, role, isLoading: tripLoading } = useTrip(numericTripId);
  const { updateTrip } = useTrips();

  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [togglingBudget, setTogglingBudget] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [leaving, setLeaving] = useState(false);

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
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--a)] border-t-transparent"
          role="status"
          aria-label="Loading trip members"
        />
      </div>
    );
  }

  if (!trip || trip.id === undefined) {
    return (
      <EL05Card className="mt-2 border-dashed border-2 text-center flex flex-col items-center gap-3 py-8">
        <EL14IconTile>
          <Users size={22} strokeWidth={2} />
        </EL14IconTile>
        <h2 className="section text-[var(--t)]">Trip not found</h2>
        <p className="text-[14px] text-[var(--t2)] max-w-[300px]">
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
            <Share2 size={22} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="card-title text-[var(--t)]">{trip.name} is local only</h2>
          <p className="text-[14px] text-[var(--t2)] max-w-[360px] leading-relaxed">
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

  return (
    <div className="flex flex-col gap-4 max-w-[820px] w-full mx-auto pb-8">
      {/* Header Summary Card */}
      <EL05Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 flex flex-col gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="card-title text-[var(--t)] truncate">{trip.name}</h2>
              <EL02Chip
                tone="accent"
                icon={<Cloud size={12} strokeWidth={2} />}
                label="Shared"
              />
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
            <p className="text-[13.5px] font-medium text-[var(--t2)]">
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
            <h3 className="section text-[var(--t)]">Viewer Permissions</h3>
            <p className="text-[12.5px] text-[var(--t2)]">
              Viewers have read-only itinerary, packing, and notes access.
            </p>
          </div>
        </div>

        <div
          className="glass px-3.5 py-2.5"
          style={{ borderRadius: 'var(--r-tile)' }}
        >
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
                <div className="text-[14px] font-bold text-[var(--t)]">
                  Hide budget from viewers
                </div>
                <div className="text-[12px] text-[var(--t2)] mt-0.5">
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

      {/* Members List & Role Management (COL-06) */}
      <EL05Card>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div>
            <h3 className="section text-[var(--t)]">
              Members ({memberEntries.length})
            </h3>
            <p className="text-[12.5px] text-[var(--t2)] mt-0.5">
              {owner
                ? 'Switch member roles, transfer ownership, or remove collaborators.'
                : 'Only the trip owner can change roles or remove members.'}
            </p>
          </div>
        </div>

        {memberEntries.length === 0 ? (
          <div
            className="glass border-dashed border-2 border-[var(--glass-b)] p-6 text-center flex flex-col items-center gap-2.5"
            style={{ borderRadius: 'var(--r-tile)' }}
          >
            <EL14IconTile>
              <Users size={20} strokeWidth={2} />
            </EL14IconTile>
            <div className="text-[14.5px] font-bold text-[var(--t)]">No members yet</div>
            <p className="text-[12.5px] text-[var(--t2)] max-w-[260px]">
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
            <div
              className="glass divide-y divide-[var(--glass-b)] overflow-hidden"
              style={{ borderRadius: 'var(--r-tile)' }}
            >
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
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MemberAvatar
                        uid={uid}
                        name={displayName}
                        photoURL={photoURL}
                        size={38}
                        ringColor="var(--glass)"
                        isOnline={activeUids.has(uid)}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[14.5px] font-bold text-[var(--t)] truncate">
                            {displayName}
                          </span>
                          {isMe && (
                            <span className="text-[11.5px] font-semibold text-[var(--t2)] shrink-0">
                              (You)
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] text-[var(--t2)]">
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
                          icon={<Crown size={12} strokeWidth={2.2} />}
                          label="Owner"
                        />
                      </div>
                    ) : owner ? (
                      <div className="flex items-center justify-end gap-2 shrink-0">
                        <div className="w-[216px] sm:w-[228px]">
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
              <div
                className="mt-3 glass border-dashed border-2 border-[var(--glass-b)] p-4 text-center flex flex-col items-center gap-2"
                style={{ borderRadius: 'var(--r-tile)' }}
              >
                <div className="text-[13.5px] font-bold text-[var(--t)]">
                  No collaborators yet
                </div>
                <p className="text-[12px] text-[var(--t2)] max-w-[280px]">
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

      {/* Leave Trip Card */}
      <EL05Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="min-w-0">
            <h3 className="section text-[var(--t)]">
              {owner ? 'Ownership & Leaving' : 'Leave Shared Trip'}
            </h3>
            <p className="text-[13px] text-[var(--t2)] mt-1 leading-relaxed">
              {owner
                ? memberEntries.length > 1
                  ? 'Select "Owner" on another member above to transfer ownership before leaving this trip.'
                  : 'You are the only member on this shared trip. Invite another collaborator if you want to transfer ownership.'
                : 'Leaving removes this trip from your device. You can rejoin later with an active invite link.'}
            </p>
          </div>

          {!owner && (
            <EL01Button
              variant="glass"
              startIcon={<LogOut size={16} strokeWidth={2} />}
              onClick={() => setLeaveConfirmOpen(true)}
              style={{ color: 'var(--danger)' }}
              className="shrink-0"
            >
              Leave trip
            </EL01Button>
          )}
        </div>
      </EL05Card>

      {/* Transfer Ownership Dialog (EL-15) */}
      <EL15GlassDialog
        open={Boolean(transferTarget)}
        onClose={() => {
          if (!transferring) setTransferTarget(null);
        }}
        headerIcon={
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-full"
            style={{ backgroundColor: 'var(--tint)', color: 'var(--a)' }}
          >
            <Crown size={18} strokeWidth={2} />
          </span>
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
        <p className="text-[14px] text-[var(--t2)] leading-relaxed py-1">
          <strong className="text-[var(--t)]">{transferTarget?.name}</strong> will become the new
          owner of <strong className="text-[var(--t)]">{trip.name}</strong> and gain full
          control over members, invites, and deletion. Your role will change to{' '}
          <strong className="text-[var(--t)]">Editor</strong>.
        </p>
      </EL15GlassDialog>

      {/* Remove Member Dialog (EL-15) */}
      <EL15GlassDialog
        open={Boolean(removeTarget)}
        onClose={() => {
          if (!removing) setRemoveTarget(null);
        }}
        headerIcon={
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--danger) 14%, transparent)',
              color: 'var(--danger)',
            }}
          >
            <UserMinus size={18} strokeWidth={2} />
          </span>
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
              variant="primary"
              loading={removing}
              style={{ background: 'var(--danger)', color: '#fff' }}
              onClick={() => void handleConfirmRemoveMember()}
            >
              Remove
            </EL01Button>
          </>
        }
      >
        <p className="text-[14px] text-[var(--t2)] leading-relaxed py-1">
          <strong className="text-[var(--t)]">{removeTarget?.name}</strong> will immediately lose
          access to <strong className="text-[var(--t)]">{trip.name}</strong>. You can invite them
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
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--danger) 14%, transparent)',
              color: 'var(--danger)',
            }}
          >
            <LogOut size={18} strokeWidth={2} />
          </span>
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
              variant="primary"
              loading={leaving}
              style={{ background: 'var(--danger)', color: '#fff' }}
              onClick={() => void handleConfirmLeaveTrip()}
            >
              Leave trip
            </EL01Button>
          </>
        }
      >
        <p className="text-[14px] text-[var(--t2)] leading-relaxed py-1">
          This trip and its cached itinerary stops, expenses, and checklist items will be removed
          from your device. Other collaborators will keep access.
        </p>
      </EL15GlassDialog>

      {/* Invite Collaborators Dialog */}
      <ShareTripDialog
        open={shareDialogOpen}
        trip={trip}
        hideManageMembersLink
        onClose={() => setShareDialogOpen(false)}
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
