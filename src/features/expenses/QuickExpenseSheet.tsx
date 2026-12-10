import React, { useEffect, useState } from 'react';
import type { Expense, ExpenseCategory, NewExpense, Trip } from '../../db';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import { formatCurrency } from '../trips/tripCovers';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import { EL01Button, EL03Input, EL15GlassDialog } from '../../components/glass';
import { getLocalISODate } from '../../utils/localDate';
import {
  EXPENSE_CATEGORIES,
  convertExpenseToDisplayCurrency,
  getEffectiveExchangeRatesForTarget,
  getExpenseCategoryLucideIcon,
} from './expenseCategories';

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
  const { defaultCurrency } = useCurrencyPreference();
  const baseDisplayCurrency = defaultCurrency || trip.currency;
  const effectiveRates = getEffectiveExchangeRatesForTarget(trip, baseDisplayCurrency);

  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(baseDisplayCurrency);
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [date, setDate] = useState(getDefaultExpenseDate(trip));
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialExpense) {
      setAmount(String(initialExpense.amount));
      setCurrency(initialExpense.currency);
      setCategory(initialExpense.category);
      setDate(initialExpense.date);
      setNote(initialExpense.note);
    } else {
      setAmount('');
      setCurrency(baseDisplayCurrency);
      setCategory('food');
      setDate(getDefaultExpenseDate(trip));
      setNote('');
    }
  }, [open, initialExpense, trip, baseDisplayCurrency]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting || trip.id === undefined) return;

    setSubmitting(true);
    try {
      await onSave(
        {
          tripId: trip.id,
          amount: numericAmount,
          currency: effectiveCurrency,
          category,
          date,
          note: note.trim(),
          placeId: initialExpense?.placeId,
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
                <span className="text-[11px] font-semibold text-[var(--t2)] whitespace-nowrap tabular-nums">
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
          <span className="label px-1">Category</span>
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
                          borderColor: cat.color,
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={[
                    'chip inline-flex items-center gap-1.5 min-h-[34px] !px-3 !py-1 text-[12px] font-bold transition-all duration-150 cursor-pointer active:scale-[0.97]',
                    selected ? 'chip--status' : 'text-[var(--t)]',
                  ].join(' ')}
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
      </form>
    </EL15GlassDialog>
  );
};
