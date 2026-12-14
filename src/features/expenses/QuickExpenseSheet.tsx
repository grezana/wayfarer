import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Users } from 'lucide-react';
import type { Expense, ExpenseCategory, NewExpense, Trip } from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import {
  MemberAvatar,
  getSortedMemberEntries,
} from '../../components/collab/MemberAvatarStack';
import { extractFirstName } from '../../components/collab/collabFormatters';
import { formatCurrency } from '../trips/tripCovers';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import { EL01Button, EL02Chip, EL03Input, EL15GlassDialog } from '../../components/glass';
import { getLocalISODate } from '../../utils/localDate';
import {
  EXPENSE_CATEGORIES,
  convertExpenseToDisplayCurrency,
  getEffectiveExchangeRatesForTarget,
  getExpenseCategoryLucideIcon,
  normalizeCurrencyCode,
} from './expenseCategories';
import {
  computeExpenseLockedFx,
  resolveExpenseHomeAmount,
} from '../budget/splitSettle';

interface QuickExpenseSheetProps {
  open: boolean;
  trip: Trip;
  initialExpense?: Expense | null;
  onClose: () => void;
  onSave: (data: NewExpense, existingId?: number) => Promise<void>;
}

const getDefaultExpenseDate = (trip: Trip): string => {
  const today = getLocalISODate(0);
  if (today >= trip.startDate && today <= trip.endDate) return today;
  return trip.startDate;
};

export const QuickExpenseSheet: React.FC<QuickExpenseSheetProps> = ({
  open,
  trip,
  initialExpense,
  onClose,
  onSave,
}) => {
  const { user } = useAuth();
  const { defaultCurrency } = useCurrencyPreference();
  const baseDisplayCurrency = defaultCurrency || trip.currency;
  const homeCurrency = normalizeCurrencyCode(trip.currency, 'SGD');
  const effectiveRates = getEffectiveExchangeRatesForTarget(trip, baseDisplayCurrency);

  const isSharedTrip = Boolean(trip.cloudId);
  const memberEntries = useMemo(
    () =>
      isSharedTrip
        ? getSortedMemberEntries(trip.members, trip.ownerId, user?.uid)
        : [],
    [isSharedTrip, trip.members, trip.ownerId, user?.uid]
  );
  const memberUids = useMemo(() => memberEntries.map(([uid]) => uid), [memberEntries]);
  const memberProfiles = useMemberProfiles(memberUids);

  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(baseDisplayCurrency);
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [date, setDate] = useState(getDefaultExpenseDate(trip));
  const [note, setNote] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [splitBetween, setSplitBetween] = useState<string[]>([]);
  const [splitExpanded, setSplitExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSplitExpanded(false);
    if (initialExpense) {
      setAmount(String(initialExpense.amount));
      setCurrency(initialExpense.currency);
      setCategory(initialExpense.category);
      setDate(initialExpense.date);
      setNote(initialExpense.note);
      setPaidBy(initialExpense.paidBy?.trim() || user?.uid || memberUids[0] || '');
      const initialSplit =
        Array.isArray(initialExpense.splitBetween) && initialExpense.splitBetween.length > 0
          ? initialExpense.splitBetween
          : memberUids;
      setSplitBetween(initialSplit);
    } else {
      setAmount('');
      setCurrency(baseDisplayCurrency);
      setCategory('food');
      setDate(getDefaultExpenseDate(trip));
      setNote('');
      setPaidBy(user?.uid || trip.ownerId || memberUids[0] || '');
      setSplitBetween(memberUids);
    }
  }, [open, initialExpense, trip, baseDisplayCurrency, user?.uid, memberUids]);

  const normalizedCurrency = currency.trim().toUpperCase();
  const trimmedAmount = amount.trim();
  const numericAmount = Number(trimmedAmount);
  const amountInRange =
    trimmedAmount !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <= 1_000_000_000;
  const isValid =
    amountInRange &&
    Boolean(date) &&
    normalizedCurrency.length > 0;

  const effectiveCurrency = normalizedCurrency || baseDisplayCurrency;
  const isForeign = effectiveCurrency !== baseDisplayCurrency;
  const hasConfiguredRate = Boolean(effectiveRates[effectiveCurrency]);
  const convertedAmount = isValid
    ? convertExpenseToDisplayCurrency(
        numericAmount,
        effectiveCurrency,
        trip,
        baseDisplayCurrency
      )
    : 0;

  const getMemberLabel = (uid: string): string => {
    if (uid === user?.uid) return 'You';
    const profile = memberProfiles[uid];
    if (profile?.displayName) return extractFirstName(profile.displayName, 'Member');
    if (uid === trip.ownerId) return 'Owner';
    return 'Member';
  };

  const activeSplitUids = splitBetween.length > 0 ? splitBetween : memberUids;
  const allMembersSelected =
    memberUids.length > 0 &&
    memberUids.every((uid) => activeSplitUids.includes(uid));

  const perPersonHomeShare = useMemo(() => {
    if (!isValid || activeSplitUids.length === 0) return 0;
    const fx = computeExpenseLockedFx(effectiveCurrency, trip);
    const homeTotal = resolveExpenseHomeAmount(
      {
        amount: numericAmount,
        currency: effectiveCurrency,
        lockedFxRate: fx.lockedFxRate,
        lockedHomeCurrency: fx.lockedHomeCurrency,
      },
      trip
    );
    return homeTotal / activeSplitUids.length;
  }, [isValid, activeSplitUids.length, effectiveCurrency, trip, numericAmount]);

  const toggleSplitMember = (uid: string) => {
    setSplitBetween((prev) => {
      const base = prev.length > 0 ? prev : memberUids;
      if (base.includes(uid)) {
        if (base.length <= 1) return base;
        return base.filter((item) => item !== uid);
      }
      return [...base, uid];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting || trip.id === undefined) return;

    setSubmitting(true);
    try {
      const preserveExistingFx =
        initialExpense &&
        initialExpense.lockedFxRate !== undefined &&
        initialExpense.amount === numericAmount &&
        normalizeCurrencyCode(initialExpense.currency) === effectiveCurrency;

      const fx = preserveExistingFx
        ? {
            lockedFxRate: initialExpense.lockedFxRate,
            lockedHomeCurrency: initialExpense.lockedHomeCurrency ?? homeCurrency,
          }
        : computeExpenseLockedFx(effectiveCurrency, trip);

      await onSave(
        {
          tripId: trip.id,
          amount: numericAmount,
          currency: effectiveCurrency,
          category,
          date,
          note: note.trim(),
          placeId: initialExpense?.placeId,
          paidBy: isSharedTrip ? paidBy || user?.uid || memberUids[0] : undefined,
          splitBetween: isSharedTrip ? activeSplitUids : undefined,
          lockedFxRate: fx.lockedFxRate,
          lockedHomeCurrency: fx.lockedHomeCurrency,
        },
        initialExpense?.id
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const formId = 'quick-expense-form';

  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      compact
      title={initialExpense ? 'Edit Expense' : 'Quick Add Expense'}
      footer={
        <EL01Button
          variant="primary"
          type="submit"
          form={formId}
          fullWidth
          disabled={!isValid}
          loading={submitting}
        >
          {initialExpense ? 'Save Expense' : 'Add Expense'}
        </EL01Button>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-2.5 py-0.5">
        {/* Currency + Amount */}
        <div className="grid grid-cols-[98px_minmax(0,1fr)] gap-2.5 items-start">
          <GlassCurrencyField
            compact
            label=""
            value={currency}
            onChange={setCurrency}
            extraCodes={Object.keys(effectiveRates)}
          />

          <EL03Input
            compact
            aria-label="Amount"
            type="number"
            placeholder="Amount *"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            autoFocus
            min={0.01}
            max={1000000000}
            step="any"
            inputMode="decimal"
            error={trimmedAmount !== '' && !amountInRange}
            helperText={
              trimmedAmount !== '' && !amountInRange
                ? 'Enter a valid amount up to 1,000,000,000'
                : undefined
            }
            className="text-[16px] font-bold tabular-nums"
            trailingElement={
              isForeign && isValid ? (
                <span className="text-[11px] font-semibold text-[var(--ct2)] whitespace-nowrap tabular-nums">
                  {hasConfiguredRate
                    ? `≈ ${formatCurrency(convertedAmount, baseDisplayCurrency)}`
                    : '1:1'}
                </span>
              ) : undefined
            }
          />
        </div>

        {/* Category Chips */}
        <div className="flex flex-col gap-1.5">
          <span className="caption font-bold uppercase tracking-wide px-1">Category</span>
          <div className="flex flex-wrap gap-1.5">
            {EXPENSE_CATEGORIES.map((cat) => {
              const selected = category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  aria-pressed={selected}
                  style={
                    selected
                      ? {
                          backgroundColor: cat.color,
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={[
                    'chip gap-1.5 transition-transform duration-150 cursor-pointer active:scale-[0.96]',
                    selected ? '' : 'bg-[var(--surface)] text-[var(--ct)]',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span style={{ color: selected ? '#FFFFFF' : cat.color }}>
                    {getExpenseCategoryLucideIcon(cat.value, 13)}
                  </span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date + Note */}
        <div className="grid grid-cols-1 sm:grid-cols-[156px_minmax(0,1fr)] gap-2.5">
          <EL03Input
            compact
            aria-label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <EL03Input
            compact
            aria-label="Note"
            placeholder="Note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {/* Split Row */}
        {isSharedTrip && memberUids.length > 0 ? (
          <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3 py-2.5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setSplitExpanded((prev) => !prev)}
              aria-expanded={splitExpanded}
              className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Users size={14} strokeWidth={2.1} className="text-[var(--accent)] shrink-0" />
                <span className="text-[12px] font-bold text-[var(--ct)] shrink-0">
                  Split
                </span>
                <span className="text-[11.5px] font-medium text-[var(--ct2)] truncate">
                  Paid by <strong className="text-[var(--ct)]">{getMemberLabel(paidBy)}</strong> ·{' '}
                  {allMembersSelected
                    ? `Equal (${activeSplitUids.length})`
                    : `${activeSplitUids.length} of ${memberUids.length}`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {isValid && perPersonHomeShare > 0 && (
                  <span className="text-[11px] font-bold text-[var(--accent)] tabular-nums">
                    {formatCurrency(perPersonHomeShare, homeCurrency)}/ea
                  </span>
                )}
                {splitExpanded ? (
                  <ChevronUp size={15} strokeWidth={2} className="text-[var(--ct2)]" />
                ) : (
                  <ChevronDown size={15} strokeWidth={2} className="text-[var(--ct2)]" />
                )}
              </div>
            </button>

            {splitExpanded && (
              <div className="pt-2 border-t border-[var(--divider)] flex flex-col gap-2.5">
                <div className="flex flex-col gap-1">
                  <span className="caption font-bold uppercase tracking-wide !text-[10px]">
                    Paid by
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {memberUids.map((uid) => {
                      const selected = paidBy === uid;
                      const label = getMemberLabel(uid);
                      const profile = memberProfiles[uid];
                      return (
                        <button
                          key={uid}
                          type="button"
                          onClick={() => setPaidBy(uid)}
                          aria-pressed={selected}
                          className={[
                            'chip gap-1.5 !px-2.5 !text-[12px] transition-transform cursor-pointer active:scale-[0.96]',
                            selected
                              ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                              : 'bg-[var(--elevated)] text-[var(--ct)]',
                          ].join(' ')}
                        >
                          <MemberAvatar
                            uid={uid}
                            name={profile?.displayName || label}
                            photoURL={profile?.photoURL}
                            size={16}
                            ringColor={selected ? 'var(--accent)' : 'var(--elevated)'}
                          />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="caption font-bold uppercase tracking-wide !text-[10px]">
                      Split equally between
                    </span>
                    {!allMembersSelected && (
                      <button
                        type="button"
                        onClick={() => setSplitBetween(memberUids)}
                        className="text-[11px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        Select all ({memberUids.length})
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {memberUids.map((uid) => {
                      const included = activeSplitUids.includes(uid);
                      const label = getMemberLabel(uid);
                      const profile = memberProfiles[uid];
                      return (
                        <button
                          key={uid}
                          type="button"
                          onClick={() => toggleSplitMember(uid)}
                          aria-pressed={included}
                          style={
                            included
                              ? { boxShadow: 'inset 0 0 0 1.5px var(--accent)' }
                              : undefined
                          }
                          className={[
                            'chip gap-1.5 !px-2.5 !text-[12px] transition-all cursor-pointer active:scale-[0.96]',
                            included
                              ? 'bg-[var(--elevated)] text-[var(--accent)]'
                              : 'bg-[var(--elevated)] text-[var(--ct2)] opacity-70',
                          ].join(' ')}
                        >
                          <MemberAvatar
                            uid={uid}
                            name={profile?.displayName || label}
                            photoURL={profile?.photoURL}
                            size={16}
                            ringColor="var(--elevated)"
                          />
                          <span>{label}</span>
                          {included && <Check size={12} strokeWidth={2.5} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-[var(--r-field)] bg-[var(--surface)] px-3 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Users size={14} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
              <span className="text-[12px] font-bold text-[var(--ct)]">Split</span>
            </div>
            <EL02Chip
              tone="neutral"
              label="Just you · Local trip"
              className="!h-6 !px-2.5 !text-[11px]"
            />
          </div>
        )}
      </form>
    </EL15GlassDialog>
  );
};
