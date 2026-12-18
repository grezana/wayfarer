import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Banknote,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Eye,
  Users,
  X,
} from 'lucide-react';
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
import {
  EL01Button,
  EL03Input,
  EL14IconTile,
  EL15GlassDialog,
} from '../../components/glass';
import { getLocalISODate } from '../../utils/localDate';
import {
  EXPENSE_CATEGORIES,
  convertExpenseToDisplayCurrency,
  getEffectiveExchangeRatesForTarget,
  getExpenseCategoryLucideIcon,
  getExpenseCategoryMeta,
  normalizeCurrencyCode,
} from './expenseCategories';
import {
  compressReceiptImageFile,
  resolveExpenseExtras,
  saveQuickAddPreferences,
  useExpenseExtrasMap,
  useQuickAddPreferences,
  type ExpenseReceiptThumbnail,
  type PaymentMethod,
} from './expenseExtras';
import {
  computeExpenseLockedFx,
  resolveExpenseHomeAmount,
} from '../budget/splitSettle';

export interface QuickExpenseExtrasInput {
  paymentMethod: PaymentMethod;
  receipt: ExpenseReceiptThumbnail | null;
}

interface QuickExpenseSheetProps {
  open: boolean;
  trip: Trip;
  initialExpense?: Expense | null;
  onClose: () => void;
  onSave: (
    data: NewExpense,
    existingId?: number,
    extras?: QuickExpenseExtrasInput
  ) => Promise<void>;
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
  const quickPrefs = useQuickAddPreferences();
  const extrasMap = useExpenseExtrasMap();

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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [date, setDate] = useState(getDefaultExpenseDate(trip));
  const [note, setNote] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [splitBetween, setSplitBetween] = useState<string[]>([]);
  const [splitExpanded, setSplitExpanded] = useState(false);
  const [receipt, setReceipt] = useState<ExpenseReceiptThumbnail | null>(null);
  const [processingReceipt, setProcessingReceipt] = useState(false);
  const [receiptPreviewOpen, setReceiptPreviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const initializedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) {
      initializedKeyRef.current = null;
      setReceiptPreviewOpen(false);
      return;
    }

    const sessionKey = `${trip.id ?? 'x'}:${initialExpense?.id ?? 'new'}`;
    if (initializedKeyRef.current === sessionKey) {
      return;
    }
    initializedKeyRef.current = sessionKey;
    setSplitExpanded(false);

    if (initialExpense) {
      const existingExtras = resolveExpenseExtras(extrasMap, initialExpense);
      setAmount(String(initialExpense.amount));
      setCurrency(initialExpense.currency);
      setCategory(initialExpense.category);
      setPaymentMethod(existingExtras?.paymentMethod ?? 'card');
      setReceipt(existingExtras?.receipt ?? null);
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
      setCurrency(quickPrefs.lastCurrency || baseDisplayCurrency);
      setCategory(quickPrefs.lastCategory || 'food');
      setPaymentMethod(quickPrefs.lastPaymentMethod || 'card');
      setReceipt(null);
      setDate(getDefaultExpenseDate(trip));
      setNote('');
      setPaidBy(user?.uid || trip.ownerId || memberUids[0] || '');
      setSplitBetween(memberUids);
    }
  }, [
    open,
    initialExpense,
    trip,
    baseDisplayCurrency,
    user?.uid,
    memberUids,
    quickPrefs.lastCurrency,
    quickPrefs.lastCategory,
    quickPrefs.lastPaymentMethod,
    extrasMap,
  ]);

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

  const handleReceiptSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || processingReceipt) return;
    setProcessingReceipt(true);
    try {
      const compressed = await compressReceiptImageFile(file);
      setReceipt(compressed);
    } finally {
      setProcessingReceipt(false);
    }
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

      await saveQuickAddPreferences({
        lastCurrency: effectiveCurrency,
        lastCategory: category,
        lastPaymentMethod: paymentMethod,
      });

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
        initialExpense?.id,
        {
          paymentMethod,
          receipt,
        }
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const formId = 'quick-expense-form';
  const activeCatMeta = getExpenseCategoryMeta(category);

  return (
    <>
      <EL15GlassDialog
        open={open}
        onClose={onClose}
        compact
        maxWidth={480}
        headerIcon={
          <EL14IconTile bgColor={activeCatMeta.color} fgColor="#FFFFFF">
            {getExpenseCategoryLucideIcon(category, 17)}
          </EL14IconTile>
        }
        title={initialExpense ? 'Edit Expense' : 'Quick Add Expense'}
        subtitle={`${trip.name} · ${baseDisplayCurrency}`}
        footer={
          <div className="grid grid-cols-2 gap-2.5 w-full">
            <EL01Button variant="glass" fullWidth onClick={onClose}>
              Cancel
            </EL01Button>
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
          </div>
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
            <span className="text-[11.5px] font-bold text-[var(--ct2)] px-1">
              Category
            </span>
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
                      selected
                        ? 'border border-solid border-transparent'
                        : 'border border-solid border-[var(--field-border)] bg-[var(--field)] text-[var(--ct)] hover:bg-[var(--variant)]',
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

          {/* Cash / Card + Receipt Photo Row */}
          <div className="grid grid-cols-1 sm:grid-cols-[176px_minmax(0,1fr)] gap-2.5 items-stretch">
            {/* Cash / Card Segmented Switch */}
            <div
              role="group"
              aria-label="Payment method"
              className="rounded-[var(--r-field)] border border-solid border-[var(--field-border)] bg-[var(--field)] p-1 grid grid-cols-2 gap-1 min-h-[44px]"
            >
              <button
                type="button"
                aria-pressed={paymentMethod === 'card'}
                onClick={() => setPaymentMethod('card')}
                className={[
                  'rounded-[12px] px-2.5 flex items-center justify-center gap-1.5 text-[12.5px] font-bold transition-all cursor-pointer whitespace-nowrap',
                  paymentMethod === 'card'
                    ? 'bg-[var(--elevated)] text-[var(--ct)] shadow-sm'
                    : 'text-[var(--ct2)] hover:text-[var(--ct)]',
                ].join(' ')}
              >
                <CreditCard size={14} strokeWidth={2} />
                <span>Card</span>
              </button>
              <button
                type="button"
                aria-pressed={paymentMethod === 'cash'}
                onClick={() => setPaymentMethod('cash')}
                className={[
                  'rounded-[12px] px-2.5 flex items-center justify-center gap-1.5 text-[12.5px] font-bold transition-all cursor-pointer whitespace-nowrap',
                  paymentMethod === 'cash'
                    ? 'bg-[var(--elevated)] text-[var(--ct)] shadow-sm'
                    : 'text-[var(--ct2)] hover:text-[var(--ct)]',
                ].join(' ')}
              >
                <Banknote size={14} strokeWidth={2} />
                <span>Cash</span>
              </button>
            </div>

            {/* Receipt Thumbnail Upload (IndexedDB) */}
            <div className="rounded-[var(--r-field)] border border-solid border-[var(--field-border)] bg-[var(--field)] px-2.5 py-1.5 flex items-center justify-between gap-2 min-h-[44px] min-w-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handleReceiptSelected(e)}
                className="hidden"
              />
              {receipt ? (
                <>
                  <button
                    type="button"
                    onClick={() => setReceiptPreviewOpen(true)}
                    className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <img
                      src={receipt.dataUrl}
                      alt="Receipt thumbnail"
                      className="w-8 h-8 rounded-[8px] object-cover shrink-0 bg-[var(--elevated)]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-bold text-[var(--ct)] truncate">
                        Receipt photo
                      </span>
                      <span className="block text-[10.5px] font-medium text-[var(--ct2)] truncate">
                        Saved offline · Tap to view
                      </span>
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="Preview receipt photo"
                      onClick={() => setReceiptPreviewOpen(true)}
                      className="touch-target-44 w-8 h-8 rounded-full flex items-center justify-center text-[var(--ct2)] hover:text-[var(--ct)] hover:bg-[var(--elevated)] transition-colors cursor-pointer"
                    >
                      <Eye size={14} strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove receipt photo"
                      onClick={() => setReceipt(null)}
                      className="touch-target-44 w-8 h-8 rounded-full flex items-center justify-center text-[var(--ct2)] hover:text-[var(--danger)] hover:bg-[var(--elevated)] transition-colors cursor-pointer"
                    >
                      <X size={14} strokeWidth={2} />
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={processingReceipt}
                  className="w-full h-full flex items-center justify-center gap-2 text-[12.5px] font-bold text-[var(--accent)] hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  <Camera size={15} strokeWidth={2} />
                  <span>{processingReceipt ? 'Compressing...' : 'Attach receipt'}</span>
                </button>
              )}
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

          {/* Paid by Chips + Split Controls */}
          {isSharedTrip && memberUids.length > 0 ? (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-bold text-[var(--ct2)]">
                  Paid by
                </span>
                <button
                  type="button"
                  onClick={() => setSplitExpanded((prev) => !prev)}
                  aria-expanded={splitExpanded}
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--accent)] cursor-pointer"
                >
                  <Users size={13} strokeWidth={2.1} />
                  <span>
                    {allMembersSelected
                      ? `Split equally (${activeSplitUids.length})`
                      : `Split ${activeSplitUids.length}/${memberUids.length}`}
                  </span>
                  {isValid && perPersonHomeShare > 0 && (
                    <span className="tabular-nums text-[var(--ct2)]">
                      · {formatCurrency(perPersonHomeShare, homeCurrency)}/ea
                    </span>
                  )}
                  {splitExpanded ? (
                    <ChevronUp size={14} strokeWidth={2} />
                  ) : (
                    <ChevronDown size={14} strokeWidth={2} />
                  )}
                </button>
              </div>

              {/* Always-visible Paid by chips */}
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

              {splitExpanded && (
                <div className="pt-2 border-t border-[var(--divider)] flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[var(--ct2)]">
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
              )}
            </div>
          ) : (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-[11.5px] font-bold text-[var(--ct2)]">Paid by</span>
                <span className="chip !h-7 !px-2.5 !text-[12px] bg-[var(--accent)] text-[var(--on-accent)] gap-1.5">
                  <Check size={12} strokeWidth={2.5} />
                  <span>You</span>
                </span>
              </div>
              <span className="text-[11.5px] font-medium text-[var(--ct2)]">
                Local trip · Solo expense
              </span>
            </div>
          )}
        </form>
      </EL15GlassDialog>

      {receipt && (
        <EL15GlassDialog
          open={receiptPreviewOpen}
          onClose={() => setReceiptPreviewOpen(false)}
          maxWidth={480}
          title="Receipt Photo"
          subtitle={receipt.fileName}
          footer={
            <EL01Button
              variant="glass"
              fullWidth
              onClick={() => setReceiptPreviewOpen(false)}
            >
              Close
            </EL01Button>
          }
        >
          <div className="rounded-[var(--r-field)] overflow-hidden bg-[var(--field)] flex items-center justify-center max-h-[60vh]">
            <img
              src={receipt.dataUrl}
              alt={receipt.fileName || 'Expense receipt'}
              className="max-h-[60vh] w-auto object-contain"
            />
          </div>
        </EL15GlassDialog>
      )}
    </>
  );
};
