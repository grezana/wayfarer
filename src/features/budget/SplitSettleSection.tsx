import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  History,
  Scale,
  Trash2,
  Users,
} from 'lucide-react';
import {
  useSettlements,
  type Expense,
  type Trip,
  type TripSettlement,
} from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import { MemberAvatar } from '../../components/collab/MemberAvatarStack';
import { extractFirstName } from '../../components/collab/collabFormatters';
import {
  EL01Button,
  EL02Chip,
  EL05Card,
  EL08IconButton,
  EL14IconTile,
  EL16Toast,
} from '../../components/glass';
import { formatCurrency } from '../trips/tripCovers';
import { getLocalISODate } from '../../utils/localDate';
import {
  computeTripSplitSummary,
  getTripMemberUids,
  type SimplifiedTransfer,
} from './splitSettle';

interface SplitSettleSectionProps {
  trip: Trip;
  expenses: Expense[];
  canEdit: boolean;
  onNotify?: (message: string) => void;
}

export const SplitSettleSection: React.FC<SplitSettleSectionProps> = ({
  trip,
  expenses,
  canEdit,
  onNotify,
}) => {
  const { user } = useAuth();
  const { settlements, addSettlement, deleteSettlement, restoreSettlement } =
    useSettlements(trip.id);

  const [settlingKey, setSettlingKey] = useState<string | null>(null);
  const [deletedSettlementSnapshot, setDeletedSettlementSnapshot] =
    useState<TripSettlement | null>(null);

  const summary = useMemo(
    () =>
      computeTripSplitSummary({
        trip,
        expenses,
        settlements,
        currentUid: user?.uid,
      }),
    [trip, expenses, settlements, user?.uid]
  );

  const allReferencedUids = useMemo(() => {
    const set = new Set<string>(summary.memberUids);
    settlements.forEach((s) => {
      if (s.fromUid) set.add(s.fromUid);
      if (s.toUid) set.add(s.toUid);
    });
    return Array.from(set);
  }, [summary.memberUids, settlements]);

  const memberProfiles = useMemberProfiles(allReferencedUids);
  const currentTripMembers = useMemo(
    () => getTripMemberUids(trip, user?.uid),
    [trip, user?.uid]
  );

  if (!trip.cloudId) return null;

  const getPersonFirstName = (uid: string): string => {
    if (uid === user?.uid) return 'You';
    const profile = memberProfiles[uid];
    if (profile?.displayName) return extractFirstName(profile.displayName, 'Member');
    if (uid === trip.ownerId) return 'Owner';
    return 'Member';
  };

  const getPersonFullName = (uid: string): string => {
    if (uid === user?.uid) return 'You';
    const profile = memberProfiles[uid];
    if (profile?.displayName) return profile.displayName;
    if (uid === trip.ownerId) return 'Owner';
    return 'Member';
  };

  const otherMemberUids = summary.memberUids.filter((uid) => uid !== user?.uid);
  const myLedger = user?.uid ? summary.ledgersByUid[user.uid] : undefined;
  const myNetCents = myLedger?.netBalanceCents ?? 0;

  const handleMarkSettled = async (transfer: SimplifiedTransfer) => {
    if (!canEdit || trip.id === undefined) return;
    const key = `${transfer.fromUid}->${transfer.toUid}`;
    if (settlingKey === key) return;
    setSettlingKey(key);

    try {
      const fromName = getPersonFirstName(transfer.fromUid);
      const toName = getPersonFirstName(transfer.toUid);
      const formatted = formatCurrency(transfer.amount, summary.homeCurrency);
      const actorSummary = `${fromName === 'You' ? user?.displayName?.split(/\s+/)[0] || 'Member' : fromName} settled ${formatted} with ${toName === 'You' ? user?.displayName?.split(/\s+/)[0] || 'Member' : toName}`;

      await addSettlement(
        {
          tripId: trip.id,
          fromUid: transfer.fromUid,
          toUid: transfer.toUid,
          amount: Number(transfer.amount.toFixed(2)),
          currency: summary.homeCurrency,
          date: getLocalISODate(0),
          note: 'Settled balance',
        },
        actorSummary
      );
      onNotify?.(`Marked ${fromName} → ${toName} (${formatted}) settled`);
    } catch (err) {
      onNotify?.((err as Error).message || 'Could not record settlement');
    } finally {
      setSettlingKey(null);
    }
  };

  const handleDeleteSettlement = async (settlement: TripSettlement) => {
    if (!canEdit) return;
    const snapshot: TripSettlement = { ...settlement };
    const fromName = getPersonFirstName(settlement.fromUid);
    const toName = getPersonFirstName(settlement.toUid);
    const formatted = formatCurrency(settlement.amount, settlement.currency);
    await deleteSettlement(
      settlement,
      `Removed settlement ${fromName} → ${toName} (${formatted})`
    );
    setDeletedSettlementSnapshot(snapshot);
  };

  const handleUndoDeleteSettlement = async () => {
    if (!canEdit || !deletedSettlementSnapshot) return;
    const snapshot = deletedSettlementSnapshot;
    setDeletedSettlementSnapshot(null);
    const fromName = getPersonFirstName(snapshot.fromUid);
    const toName = getPersonFirstName(snapshot.toUid);
    const formatted = formatCurrency(snapshot.amount, snapshot.currency);
    await restoreSettlement(
      snapshot,
      `Restored settlement ${fromName} → ${toName} (${formatted})`
    );
    onNotify?.('Settlement restored');
  };

  return (
    <EL05Card className="flex flex-col gap-4 min-w-0 max-[699px]:!p-3.5 max-[699px]:!rounded-[var(--r-tile)]">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <EL14IconTile className="max-[699px]:!w-8 max-[699px]:!h-8 max-[699px]:!rounded-[10px]">
            <Scale className="w-4 h-4 min-[700px]:w-5 min-[700px]:h-5" strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="section text-[var(--t)] truncate leading-tight">
              Split &amp; Settle
            </h2>
            <p className="text-[11.5px] font-medium text-[var(--t2)] leading-snug">
              Balances in home currency ({summary.homeCurrency}) · Locked FX
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {myLedger && (
            <EL02Chip
              tone={
                myNetCents > 0
                  ? 'accent'
                  : myNetCents < 0
                    ? 'warning'
                    : 'neutral'
              }
              label={
                <span className="tabular-nums">
                  {myNetCents > 0
                    ? `Owed ${formatCurrency(myNetCents / 100, summary.homeCurrency)}`
                    : myNetCents < 0
                      ? `You owe ${formatCurrency(Math.abs(myNetCents) / 100, summary.homeCurrency)}`
                      : 'You are settled up'}
                </span>
              }
            />
          )}
        </div>
      </div>

      {/* Empty / Solo State if no other collaborators yet */}
      {currentTripMembers.length <= 1 && otherMemberUids.length === 0 ? (
        <div
          style={{ borderRadius: 'var(--r-tile)' }}
          className="glass p-4 flex items-center gap-3 text-[13px] text-[var(--t2)]"
        >
          <Users size={18} strokeWidth={2} className="text-[var(--a)] shrink-0" />
          <span>
            Invite travel companions to split shared expenses equally and settle up in{' '}
            <strong className="text-[var(--t)]">{summary.homeCurrency}</strong>.
          </span>
        </div>
      ) : (
        <>
          {/* One Card Per Person */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {otherMemberUids.map((uid) => {
              const ledger = summary.ledgersByUid[uid];
              if (!ledger) return null;
              const profile = memberProfiles[uid];
              const firstName = getPersonFirstName(uid);
              const fullName = getPersonFullName(uid);

              let statusText = 'Settled up';
              let statusToneClass = 'text-[var(--t2)]';
              let chipTone: 'accent' | 'warning' | 'neutral' = 'neutral';

              if (ledger.directWithCurrentUserCents > 0) {
                statusText = `${firstName} owes you ${formatCurrency(
                  ledger.directWithCurrentUserCents / 100,
                  summary.homeCurrency
                )}`;
                statusToneClass = 'text-[var(--a)]';
                chipTone = 'accent';
              } else if (ledger.directWithCurrentUserCents < 0) {
                statusText = `You owe ${firstName} ${formatCurrency(
                  Math.abs(ledger.directWithCurrentUserCents) / 100,
                  summary.homeCurrency
                )}`;
                statusToneClass = 'text-[var(--warn)]';
                chipTone = 'warning';
              } else if (ledger.netBalanceCents > 0) {
                statusText = `${firstName} is owed ${formatCurrency(
                  ledger.netBalanceCents / 100,
                  summary.homeCurrency
                )}`;
                statusToneClass = 'text-[var(--a)]';
                chipTone = 'accent';
              } else if (ledger.netBalanceCents < 0) {
                statusText = `${firstName} owes group ${formatCurrency(
                  Math.abs(ledger.netBalanceCents) / 100,
                  summary.homeCurrency
                )}`;
                statusToneClass = 'text-[var(--warn)]';
                chipTone = 'warning';
              }

              const isSettled =
                ledger.directWithCurrentUserCents === 0 && ledger.netBalanceCents === 0;

              return (
                <div
                  key={uid}
                  style={{ borderRadius: 'var(--r-tile)' }}
                  className="glass p-3.5 flex items-center gap-3 min-w-0"
                >
                  <MemberAvatar
                    uid={uid}
                    name={fullName}
                    photoURL={profile?.photoURL}
                    size={38}
                    ringColor="var(--bg)"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-bold text-[var(--t)] truncate">
                        {fullName}
                      </span>
                      {isSettled && (
                        <EL02Chip
                          tone={chipTone}
                          icon={<Check size={11} strokeWidth={2.5} />}
                          label="Settled"
                          className="!min-h-[22px] !px-2 !py-0.5 !text-[10.5px]"
                        />
                      )}
                    </div>
                    <div
                      className={[
                        'text-[13px] font-bold tabular-nums leading-snug mt-0.5 truncate',
                        statusToneClass,
                      ].join(' ')}
                    >
                      {statusText}
                    </div>
                    <div className="text-[11px] font-medium text-[var(--t2)] tabular-nums mt-0.5 truncate">
                      Paid {formatCurrency(ledger.paidCents / 100, summary.homeCurrency)} ·
                      Share {formatCurrency(ledger.shareCents / 100, summary.homeCurrency)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Simplified Who-Pays-Whom List */}
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <span className="label max-[699px]:!text-[10px]">
                Who Pays Whom ({summary.simplifiedTransfers.length})
              </span>
            </div>

            {summary.simplifiedTransfers.length === 0 ? (
              <div
                style={{ borderRadius: 'var(--r-tile)' }}
                className="glass px-3.5 py-3 flex items-center gap-2.5 text-[13px] font-semibold text-[var(--t2)]"
              >
                <CheckCircle2 size={17} strokeWidth={2} className="text-[var(--a)] shrink-0" />
                <span>
                  Everyone is settled up in{' '}
                  <strong className="text-[var(--t)]">{summary.homeCurrency}</strong>.
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {summary.simplifiedTransfers.map((transfer) => {
                  const key = `${transfer.fromUid}->${transfer.toUid}`;
                  const fromName = getPersonFirstName(transfer.fromUid);
                  const toName = getPersonFirstName(transfer.toUid);
                  const fromProfile = memberProfiles[transfer.fromUid];
                  const toProfile = memberProfiles[transfer.toUid];
                  const formattedAmount = formatCurrency(
                    transfer.amount,
                    summary.homeCurrency
                  );

                  return (
                    <div
                      key={key}
                      style={{ borderRadius: 'var(--r-tile)' }}
                      className="glass px-3.5 py-2.5 flex items-center justify-between gap-3 flex-wrap min-w-0"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <MemberAvatar
                          uid={transfer.fromUid}
                          name={getPersonFullName(transfer.fromUid)}
                          photoURL={fromProfile?.photoURL}
                          size={26}
                          ringColor="var(--bg)"
                        />
                        <span className="text-[13px] font-bold text-[var(--t)] truncate">
                          {fromName}
                        </span>
                        <ArrowRight
                          size={14}
                          strokeWidth={2.2}
                          className="text-[var(--t2)] shrink-0"
                        />
                        <MemberAvatar
                          uid={transfer.toUid}
                          name={getPersonFullName(transfer.toUid)}
                          photoURL={toProfile?.photoURL}
                          size={26}
                          ringColor="var(--bg)"
                        />
                        <span className="text-[13px] font-bold text-[var(--t)] truncate">
                          {toName}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-[14px] font-bold text-[var(--t)] tabular-nums">
                          {formattedAmount}
                        </span>
                        {canEdit && (
                          <EL01Button
                            variant="tinted"
                            size="sm"
                            loading={settlingKey === key}
                            startIcon={<CheckCircle2 size={14} strokeWidth={2.2} />}
                            onClick={() => void handleMarkSettled(transfer)}
                          >
                            Mark settled
                          </EL01Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* Settlement History */}
      {settlements.length > 0 && (
        <div className="flex flex-col gap-2 pt-2 border-t border-[var(--glass-b)]">
          <div className="flex items-center gap-1.5 px-0.5">
            <History size={13} strokeWidth={2.2} className="text-[var(--t2)]" />
            <span className="label max-[699px]:!text-[10px]">
              Settlement History ({settlements.length})
            </span>
          </div>

          <div className="flex flex-col divide-y divide-[var(--glass-b)]">
            {settlements.map((stl) => {
              const fromName = getPersonFirstName(stl.fromUid);
              const toName = getPersonFirstName(stl.toUid);
              const fromProfile = memberProfiles[stl.fromUid];
              const formattedAmount = formatCurrency(stl.amount, stl.currency);

              return (
                <div
                  key={stl.cloudId ?? stl.id}
                  className="py-2 first:pt-1 last:pb-0 flex items-center justify-between gap-2.5 min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <MemberAvatar
                      uid={stl.fromUid}
                      name={getPersonFullName(stl.fromUid)}
                      photoURL={fromProfile?.photoURL}
                      size={26}
                      ringColor="var(--bg)"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-semibold text-[var(--t)] truncate">
                        {fromName} settled{' '}
                        <strong className="tabular-nums">{formattedAmount}</strong> with{' '}
                        {toName}
                      </div>
                      <div className="text-[11px] font-medium text-[var(--t2)] tabular-nums truncate">
                        {stl.date}
                        {stl.note ? ` · ${stl.note}` : ''}
                      </div>
                    </div>
                  </div>

                  {canEdit && (
                    <EL08IconButton
                      variant="ghost"
                      aria-label={`Remove settlement ${fromName} to ${toName}`}
                      onClick={() => void handleDeleteSettlement(stl)}
                      className="hover:text-[var(--danger)] shrink-0"
                    >
                      <Trash2 size={15} strokeWidth={2} />
                    </EL08IconButton>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Undo Delete Settlement Toast */}
      <EL16Toast
        open={Boolean(deletedSettlementSnapshot)}
        onClose={() => setDeletedSettlementSnapshot(null)}
        autoHideDuration={5000}
        icon={<Trash2 size={18} strokeWidth={2} />}
        message="Settlement removed"
        action={
          <EL01Button
            variant="tinted"
            size="sm"
            onClick={() => void handleUndoDeleteSettlement()}
          >
            Undo
          </EL01Button>
        }
      />
    </EL05Card>
  );
};
