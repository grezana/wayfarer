import type { Expense, Trip, TripRole, TripSettlement } from '../../db/types';
import {
  convertToTripCurrency,
  normalizeCurrencyCode,
} from '../expenses/expenseCategories';

const ROLE_SORT_ORDER: Record<TripRole, number> = {
  owner: 0,
  editor: 1,
  viewer: 2,
};

/**
 * Returns deterministic member UIDs for a trip (owner first, then editors, then viewers).
 */
export function getTripMemberUids(
  trip: Pick<Trip, 'cloudId' | 'ownerId' | 'members'> | undefined | null,
  fallbackUid?: string
): string[] {
  if (!trip?.cloudId) return [];
  const normalized: Record<string, TripRole> = { ...(trip.members ?? {}) };
  if (trip.ownerId && !normalized[trip.ownerId]) {
    normalized[trip.ownerId] = 'owner';
  }
  if (Object.keys(normalized).length === 0 && fallbackUid) {
    return [fallbackUid];
  }
  return Object.entries(normalized)
    .sort(([uidA, roleA], [uidB, roleB]) => {
      const roleDiff = ROLE_SORT_ORDER[roleA] - ROLE_SORT_ORDER[roleB];
      if (roleDiff !== 0) return roleDiff;
      return uidA.localeCompare(uidB);
    })
    .map(([uid]) => uid);
}

/**
 * Computes the locked FX rate to store when an expense is created or its amount/currency changes.
 * Rate follows trip.exchangeRates convention: 1 homeCurrency = lockedFxRate * expenseCurrency.
 */
export function computeExpenseLockedFx(
  expenseCurrency: string,
  trip: Pick<Trip, 'currency' | 'exchangeRates'>
): { lockedFxRate?: number; lockedHomeCurrency: string } {
  const homeCurrency = normalizeCurrencyCode(trip.currency, 'SGD');
  const expCurr = normalizeCurrencyCode(expenseCurrency, homeCurrency);
  if (expCurr === homeCurrency) {
    return {
      lockedFxRate: 1,
      lockedHomeCurrency: homeCurrency,
    };
  }
  const configuredRate = trip.exchangeRates?.[expCurr];
  if (
    configuredRate !== undefined &&
    Number.isFinite(configuredRate) &&
    configuredRate > 0
  ) {
    return {
      lockedFxRate: configuredRate,
      lockedHomeCurrency: homeCurrency,
    };
  }
  return {
    lockedHomeCurrency: homeCurrency,
  };
}

/**
 * Converts an expense to the trip's home currency (`trip.currency`), preferring its
 * locked FX rate at the time it was logged and falling back to trip exchange rates.
 */
export function resolveExpenseHomeAmount(
  expense: Pick<
    Expense,
    'amount' | 'currency' | 'lockedFxRate' | 'lockedHomeCurrency'
  >,
  trip: Pick<Trip, 'currency' | 'exchangeRates'>
): number {
  const homeCurrency = normalizeCurrencyCode(trip.currency, 'SGD');
  const expCurr = normalizeCurrencyCode(expense.currency, homeCurrency);
  if (expCurr === homeCurrency) {
    return expense.amount;
  }

  if (
    expense.lockedFxRate !== undefined &&
    Number.isFinite(expense.lockedFxRate) &&
    expense.lockedFxRate > 0
  ) {
    const lockedHome = expense.lockedHomeCurrency
      ? normalizeCurrencyCode(expense.lockedHomeCurrency, homeCurrency)
      : homeCurrency;
    const inLockedHome =
      expCurr === lockedHome ? expense.amount : expense.amount / expense.lockedFxRate;
    if (lockedHome === homeCurrency) {
      return inLockedHome;
    }
    return convertToTripCurrency(inLockedHome, lockedHome, trip);
  }

  return convertToTripCurrency(expense.amount, expCurr, trip);
}

export function getExpensePayerUid(
  expense: Pick<Expense, 'paidBy' | 'updatedBy'>,
  trip: Pick<Trip, 'cloudId' | 'ownerId' | 'members'>
): string {
  const explicit = expense.paidBy?.trim();
  if (explicit) return explicit;
  const fallbackUpdater = expense.updatedBy?.trim();
  if (fallbackUpdater && trip.members?.[fallbackUpdater]) return fallbackUpdater;
  if (trip.ownerId) return trip.ownerId;
  const members = getTripMemberUids(trip);
  return members[0] ?? '';
}

export function getExpenseSplitBetween(
  expense: Pick<Expense, 'splitBetween'>,
  trip: Pick<Trip, 'cloudId' | 'ownerId' | 'members'>,
  fallbackUid?: string
): string[] {
  if (Array.isArray(expense.splitBetween) && expense.splitBetween.length > 0) {
    const seen = new Set<string>();
    const clean: string[] = [];
    for (const raw of expense.splitBetween) {
      const uid = raw.trim();
      if (uid && !seen.has(uid)) {
        seen.add(uid);
        clean.push(uid);
      }
    }
    if (clean.length > 0) return clean;
  }
  return getTripMemberUids(trip, fallbackUid);
}

export interface MemberSplitLedger {
  uid: string;
  paidCents: number;
  shareCents: number;
  settlementsPaidCents: number;
  settlementsReceivedCents: number;
  /** Positive = member is owed money; negative = member owes money. */
  netBalanceCents: number;
  /** Relative to currentUid: > 0 means member owes you; < 0 means you owe member. */
  directWithCurrentUserCents: number;
}

export interface SimplifiedTransfer {
  fromUid: string;
  toUid: string;
  amountCents: number;
  amount: number;
}

export interface TripSplitSummary {
  homeCurrency: string;
  totalExpensesHomeCents: number;
  memberUids: string[];
  ledgersByUid: Record<string, MemberSplitLedger>;
  simplifiedTransfers: SimplifiedTransfer[];
  isAllSettled: boolean;
}

function createEmptyLedger(uid: string): MemberSplitLedger {
  return {
    uid,
    paidCents: 0,
    shareCents: 0,
    settlementsPaidCents: 0,
    settlementsReceivedCents: 0,
    netBalanceCents: 0,
    directWithCurrentUserCents: 0,
  };
}

export function computeTripSplitSummary(params: {
  trip: Pick<Trip, 'cloudId' | 'ownerId' | 'members' | 'currency' | 'exchangeRates'>;
  expenses: Expense[];
  settlements: TripSettlement[];
  currentUid?: string;
}): TripSplitSummary {
  const { trip, expenses, settlements, currentUid } = params;
  const homeCurrency = normalizeCurrencyCode(trip.currency, 'SGD');

  const knownUids = new Set<string>(getTripMemberUids(trip, currentUid));
  const ledgersByUid: Record<string, MemberSplitLedger> = {};

  const ensureLedger = (uid: string): MemberSplitLedger => {
    if (!ledgersByUid[uid]) {
      ledgersByUid[uid] = createEmptyLedger(uid);
    }
    knownUids.add(uid);
    return ledgersByUid[uid];
  };

  for (const uid of knownUids) {
    ensureLedger(uid);
  }

  let totalExpensesHomeCents = 0;

  for (const exp of expenses) {
    if (exp.deleted || !(exp.amount > 0)) continue;
    const homeAmount = resolveExpenseHomeAmount(exp, trip);
    const totalCents = Math.round(homeAmount * 100);
    if (totalCents <= 0) continue;

    const payerUid = getExpensePayerUid(exp, trip);
    const participants = getExpenseSplitBetween(exp, trip, payerUid || currentUid);
    if (!payerUid || participants.length === 0) continue;

    totalExpensesHomeCents += totalCents;

    const payerLedger = ensureLedger(payerUid);
    payerLedger.paidCents += totalCents;

    // Deterministic integer-cent split so all shares sum exactly to totalCents
    const orderedParticipants = [...participants].sort((a, b) => a.localeCompare(b));
    const count = orderedParticipants.length;
    const baseShare = Math.floor(totalCents / count);
    const remainder = totalCents % count;

    orderedParticipants.forEach((participantUid, idx) => {
      const share = baseShare + (idx < remainder ? 1 : 0);
      const participantLedger = ensureLedger(participantUid);
      participantLedger.shareCents += share;
    });
  }

  for (const stl of settlements) {
    if (stl.deleted || !(stl.amount > 0)) continue;
    const fromUid = stl.fromUid?.trim();
    const toUid = stl.toUid?.trim();
    if (!fromUid || !toUid || fromUid === toUid) continue;

    const stlCurrency = normalizeCurrencyCode(stl.currency, homeCurrency);
    const homeAmount =
      stlCurrency === homeCurrency
        ? stl.amount
        : convertToTripCurrency(stl.amount, stlCurrency, trip);
    const cents = Math.round(homeAmount * 100);
    if (cents <= 0) continue;

    const fromLedger = ensureLedger(fromUid);
    const toLedger = ensureLedger(toUid);
    fromLedger.settlementsPaidCents += cents;
    toLedger.settlementsReceivedCents += cents;
  }

  for (const ledger of Object.values(ledgersByUid)) {
    ledger.netBalanceCents =
      ledger.paidCents -
      ledger.shareCents +
      ledger.settlementsPaidCents -
      ledger.settlementsReceivedCents;
  }

  const creditors = Object.values(ledgersByUid)
    .filter((l) => l.netBalanceCents > 0)
    .map((l) => ({ uid: l.uid, cents: l.netBalanceCents }))
    .sort((a, b) => b.cents - a.cents || a.uid.localeCompare(b.uid));

  const debtors = Object.values(ledgersByUid)
    .filter((l) => l.netBalanceCents < 0)
    .map((l) => ({ uid: l.uid, cents: Math.abs(l.netBalanceCents) }))
    .sort((a, b) => b.cents - a.cents || a.uid.localeCompare(b.uid));

  const simplifiedTransfers: SimplifiedTransfer[] = [];
  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci];
    const debtor = debtors[di];
    const transferCents = Math.min(creditor.cents, debtor.cents);

    if (transferCents > 0) {
      simplifiedTransfers.push({
        fromUid: debtor.uid,
        toUid: creditor.uid,
        amountCents: transferCents,
        amount: transferCents / 100,
      });

      if (currentUid) {
        if (creditor.uid === currentUid && debtor.uid !== currentUid) {
          ledgersByUid[debtor.uid].directWithCurrentUserCents += transferCents;
        } else if (debtor.uid === currentUid && creditor.uid !== currentUid) {
          ledgersByUid[creditor.uid].directWithCurrentUserCents -= transferCents;
        }
      }
    }

    creditor.cents -= transferCents;
    debtor.cents -= transferCents;

    if (creditor.cents === 0) ci += 1;
    if (debtor.cents === 0) di += 1;
  }

  const baseMemberOrder = getTripMemberUids(trip, currentUid);
  const extraUids = Array.from(knownUids).filter((u) => !baseMemberOrder.includes(u));
  const memberUids = [...baseMemberOrder, ...extraUids.sort((a, b) => a.localeCompare(b))];

  return {
    homeCurrency,
    totalExpensesHomeCents,
    memberUids,
    ledgersByUid,
    simplifiedTransfers,
    isAllSettled: simplifiedTransfers.length === 0,
  };
}
