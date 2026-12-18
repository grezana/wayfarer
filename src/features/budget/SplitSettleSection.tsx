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
import {
  formatDatePreference,
  useDisplayPreferences,
  usePrivacyMode,
} from '../../db/settingsStorage';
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
  useDisplayPreferences();
  const { maskMoney } = usePrivacyMode();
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

  const totalUnsettledCents = summary.simplifiedTransfers.reduce(
    (sum, t) => sum + t.amountCents,
    0
  );
  const maxPaidCents = Math.max(
    1,
    ...summary.memberUids.map((uid) => summary.ledgersByUid[uid]?.paidCents ?? 0)
  );
  const totalPaidCents = Math.max(
    1,
    summary.memberUids.reduce(
      (sum, uid) => sum + (summary.ledgersByUid[uid]?.paidCents ?? 0),
      0
    )
  );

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
    <EL05Card className="flex flex-col gap-4 min-w-0 max-[699px]:!p-3.5">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <EL14IconTile>
            <Scale size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] truncate">
              Who-Owes-Who Summary
            </h2>
            <p className="caption leading-snug">
              Split &amp; settle in {summary.homeCurrency} · Locked FX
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
                    ? `Owed ${maskMoney(formatCurrency(myNetCents / 100, summary.homeCurrency))}`
                    : myNetCents < 0
                      ? `You owe ${maskMoney(
                          formatCurrency(Math.abs(myNetCents) / 100, summary.homeCurrency)
                        )}`
                      : 'You are settled up'}
                </span>
              }
            />
          )}
        </div>
      </div>

      {/* Empty / Solo State if no other collaborators yet */}
      {currentTripMembers.length <= 1 && otherMemberUids.length === 0 ? (
        <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-4 flex items-center gap-3 text-[13px] text-[var(--ct2)]">
          <Users size={18} strokeWidth={2} className="text-[var(--accent)] shrink-0" />
          <span>
            Invite travel companions to split shared expenses equally and settle up in{' '}
            <strong className="text-[var(--ct)]">{summary.homeCurrency}</strong>.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-4 items-start min-w-0">
          {/* Left Column: Owed Total + Per-Person Balance Cards with "Mark settled" */}
          <div className="flex flex-col gap-3 min-w-0">
            <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-3.5 flex items-center justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <span className="caption font-bold uppercase tracking-wide block">
                  Owed Total
                </span>
                <div className="text-[22px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5">
                  {maskMoney(formatCurrency(totalUnsettledCents / 100, summary.homeCurrency))}
                </div>
                <span className="text-[11.5px] font-medium text-[var(--ct2)] tabular-nums block mt-0.5">
                  {summary.simplifiedTransfers.length === 0
                    ? 'All balances settled'
                    : `${summary.simplifiedTransfers.length} ${summary.simplifiedTransfers.length === 1 ? 'transfer' : 'transfers'} remaining`}
                </span>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[11px] font-bold text-[var(--ct2)] block">
                  Group Split Spend
                </span>
                <span className="text-[14px] font-bold text-[var(--ct)] tabular-nums block mt-0.5">
                  {maskMoney(formatCurrency(summary.totalExpensesHomeCents / 100, summary.homeCurrency))}
                </span>
                <span className="text-[11px] font-medium text-[var(--ct2)] tabular-nums block mt-0.5">
                  {summary.memberUids.length} members
                </span>
              </div>
            </div>

            {/* Per-person balance cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 min-[900px]:grid-cols-1 gap-2.5">
              {otherMemberUids.map((uid) => {
                const ledger = summary.ledgersByUid[uid];
                if (!ledger) return null;
                const profile = memberProfiles[uid];
                const firstName = getPersonFirstName(uid);
                const fullName = getPersonFullName(uid);

                let statusText = 'Settled up';
                let statusToneClass = 'text-[var(--ct2)]';

                if (ledger.directWithCurrentUserCents > 0) {
                  statusText = `${firstName} owes you ${maskMoney(
                    formatCurrency(
                      ledger.directWithCurrentUserCents / 100,
                      summary.homeCurrency
                    )
                  )}`;
                  statusToneClass = 'text-[var(--accent)]';
                } else if (ledger.directWithCurrentUserCents < 0) {
                  statusText = `You owe ${firstName} ${maskMoney(
                    formatCurrency(
                      Math.abs(ledger.directWithCurrentUserCents) / 100,
                      summary.homeCurrency
                    )
                  )}`;
                  statusToneClass = 'text-[var(--warn-text)]';
                } else if (ledger.netBalanceCents > 0) {
                  statusText = `${firstName} is owed ${maskMoney(
                    formatCurrency(ledger.netBalanceCents / 100, summary.homeCurrency)
                  )}`;
                  statusToneClass = 'text-[var(--accent)]';
                } else if (ledger.netBalanceCents < 0) {
                  statusText = `${firstName} owes group ${maskMoney(
                    formatCurrency(
                      Math.abs(ledger.netBalanceCents) / 100,
                      summary.homeCurrency
                    )
                  )}`;
                  statusToneClass = 'text-[var(--warn-text)]';
                }

                const isSettled =
                  ledger.directWithCurrentUserCents === 0 && ledger.netBalanceCents === 0;

                const directTransfer = summary.simplifiedTransfers.find(
                  (t) =>
                    (t.fromUid === uid && t.toUid === user?.uid) ||
                    (t.fromUid === user?.uid && t.toUid === uid)
                ) ?? summary.simplifiedTransfers.find((t) => t.fromUid === uid || t.toUid === uid);

                const transferKey = directTransfer
                  ? `${directTransfer.fromUid}->${directTransfer.toUid}`
                  : null;

                return (
                  <div
                    key={uid}
                    className="rounded-[var(--r-field)] bg-[var(--surface)] p-3.5 flex items-center justify-between gap-3 min-w-0"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <MemberAvatar
                        uid={uid}
                        name={fullName}
                        photoURL={profile?.photoURL}
                        size={38}
                        ringColor="var(--elevated)"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-bold text-[var(--ct)] truncate">
                          {fullName}
                        </div>
                        <div
                          className={[
                            'text-[13px] font-bold tabular-nums leading-snug mt-0.5 truncate',
                            statusToneClass,
                          ].join(' ')}
                        >
                          {statusText}
                        </div>
                        <div className="text-[11px] font-medium text-[var(--ct2)] tabular-nums mt-0.5 truncate">
                          Paid {maskMoney(formatCurrency(ledger.paidCents / 100, summary.homeCurrency))} ·
                          Share {maskMoney(formatCurrency(ledger.shareCents / 100, summary.homeCurrency))}
                        </div>
                      </div>
                    </div>

                    {isSettled ? (
                      <EL02Chip
                        tone="neutral"
                        icon={<Check size={11} strokeWidth={2.5} />}
                        label="Settled"
                        className="!h-7 !px-2.5 !text-[11px] shrink-0"
                      />
                    ) : (
                      canEdit &&
                      directTransfer && (
                        <EL01Button
                          variant="tinted"
                          size="sm"
                          loading={settlingKey === transferKey}
                          onClick={() => void handleMarkSettled(directTransfer)}
                          className="shrink-0"
                        >
                          Mark settled
                        </EL01Button>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Paid-By Bars + Simplified Payments + Settlement History */}
          <div className="flex flex-col gap-3.5 min-w-0">
            {/* Paid-by Bars */}
            <div className="rounded-[var(--r-field)] bg-[var(--surface)] p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="caption font-bold uppercase tracking-wide">
                  Paid by
                </span>
                <span className="text-[11px] font-semibold text-[var(--ct2)] tabular-nums">
                  {maskMoney(formatCurrency(summary.totalExpensesHomeCents / 100, summary.homeCurrency))} total
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {summary.memberUids.map((uid) => {
                  const ledger = summary.ledgersByUid[uid];
                  if (!ledger) return null;
                  const profile = memberProfiles[uid];
                  const label = getPersonFirstName(uid);
                  const barPct =
                    summary.totalExpensesHomeCents > 0
                      ? Math.round((ledger.paidCents / maxPaidCents) * 100)
                      : 0;
                  const shareOfTotalPct =
                    summary.totalExpensesHomeCents > 0
                      ? Math.round((ledger.paidCents / totalPaidCents) * 100)
                      : 0;

                  return (
                    <div key={uid} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2 text-[12.5px]">
                        <span className="inline-flex items-center gap-2 min-w-0 font-bold text-[var(--ct)]">
                          <MemberAvatar
                            uid={uid}
                            name={getPersonFullName(uid)}
                            photoURL={profile?.photoURL}
                            size={20}
                            ringColor="var(--elevated)"
                          />
                          <span className="truncate">{label}</span>
                        </span>
                        <span className="tabular-nums font-bold text-[var(--ct)] shrink-0">
                          {maskMoney(formatCurrency(ledger.paidCents / 100, summary.homeCurrency))}{' '}
                          <span className="text-[11px] font-medium text-[var(--ct2)]">
                            ({shareOfTotalPct}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--divider)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
                          style={{ width: `${Math.max(ledger.paidCents > 0 ? 4 : 0, barPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Simplified Payments (Who Pays Whom) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <span className="caption font-bold uppercase tracking-wide">
                  Simplified Payments ({summary.simplifiedTransfers.length})
                </span>
              </div>

              {summary.simplifiedTransfers.length === 0 ? (
                <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-3 flex items-center gap-2.5 text-[13px] font-semibold text-[var(--ct2)]">
                  <CheckCircle2 size={17} strokeWidth={2} className="text-[var(--accent)] shrink-0" />
                  <span>
                    Everyone is settled up in{' '}
                    <strong className="text-[var(--ct)]">{summary.homeCurrency}</strong>.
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
                    const formattedAmount = maskMoney(
                      formatCurrency(transfer.amount, summary.homeCurrency)
                    );

                    return (
                      <div
                        key={key}
                        className="rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5 flex items-center justify-between gap-3 flex-wrap min-w-0"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <MemberAvatar
                            uid={transfer.fromUid}
                            name={getPersonFullName(transfer.fromUid)}
                            photoURL={fromProfile?.photoURL}
                            size={26}
                            ringColor="var(--elevated)"
                          />
                          <span className="text-[13px] font-bold text-[var(--ct)] truncate">
                            {fromName}
                          </span>
                          <ArrowRight
                            size={14}
                            strokeWidth={2.2}
                            className="text-[var(--ct2)] shrink-0"
                          />
                          <MemberAvatar
                            uid={transfer.toUid}
                            name={getPersonFullName(transfer.toUid)}
                            photoURL={toProfile?.photoURL}
                            size={26}
                            ringColor="var(--elevated)"
                          />
                          <span className="text-[13px] font-bold text-[var(--ct)] truncate">
                            {toName}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-[14px] font-bold text-[var(--ct)] tabular-nums">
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

            {/* Settlement History */}
            {settlements.length > 0 && (
              <div className="flex flex-col gap-2 pt-2 border-t border-[var(--divider)]">
                <div className="flex items-center gap-1.5 px-0.5">
                  <History size={13} strokeWidth={2.2} className="text-[var(--ct2)]" />
                  <span className="caption font-bold uppercase tracking-wide">
                    Settlement History ({settlements.length})
                  </span>
                </div>

                <div className="flex flex-col divide-y divide-[var(--divider)]">
                  {settlements.map((stl) => {
                    const fromName = getPersonFirstName(stl.fromUid);
                    const toName = getPersonFirstName(stl.toUid);
                    const fromProfile = memberProfiles[stl.fromUid];
                    const formattedAmount = maskMoney(
                      formatCurrency(stl.amount, stl.currency)
                    );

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
                            ringColor="var(--elevated)"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[12.5px] font-semibold text-[var(--ct)] truncate">
                              {fromName} settled{' '}
                              <strong className="tabular-nums">{formattedAmount}</strong> with{' '}
                              {toName}
                            </div>
                            <div className="text-[11px] font-medium text-[var(--ct2)] tabular-nums truncate">
                              {formatDatePreference(stl.date, { includeYear: true })}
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
