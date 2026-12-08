import React, { useEffect, useState } from 'react';
import type { Expense, ExpenseCategory, NewExpense, Trip } from '../../db';
import { formatCurrency } from '../trips/tripCovers';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import { GlassButton, GlassDialog, GlassInput } from '../../components/glass';
import {
  EXPENSE_CATEGORIES,
  convertToTripCurrency,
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
  const today = new Date().toISOString().split('T')[0];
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
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(trip.currency);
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
      setCurrency(trip.currency || 'SGD');
      setCategory('food');
      setDate(getDefaultExpenseDate(trip));
      setNote('');
    }
  }, [open, initialExpense, trip]);

  const normalizedCurrency = currency.trim().toUpperCase();
  const numericAmount = Number(amount);
  const isValid =
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    Boolean(date) &&
    normalizedCurrency.length > 0;

  const effectiveCurrency = normalizedCurrency || trip.currency || 'SGD';
  const isForeign = effectiveCurrency !== trip.currency;
  const hasConfiguredRate = Boolean(trip.exchangeRates?.[effectiveCurrency]);
  const convertedAmount = isValid
    ? convertToTripCurrency(numericAmount, effectiveCurrency, trip)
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
    <GlassDialog
      open={open}
      onClose={onClose}
      title={initialExpense ? 'Edit Expense' : 'Quick Add Expense'}
      subtitle={trip.name}
      footer={
        <GlassButton
          variant="primary"
          type="submit"
          form={formId}
          fullWidth
          disabled={!isValid}
          loading={submitting}
        >
          {initialExpense ? 'Save Expense' : 'Add Expense'}
        </GlassButton>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4 py-1">
        {/* Currency + Amount */}
        <div className="grid grid-cols-[118px_minmax(0,1fr)] gap-3 items-start">
          <GlassCurrencyField
            value={currency}
            onChange={setCurrency}
            extraCodes={Object.keys(trip.exchangeRates ?? {})}
          />

          <GlassInput
            label="Amount"
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            autoFocus
            min={0.01}
            step="any"
            inputMode="decimal"
            className="text-[19px] font-bold tabular-nums"
            trailingElement={
              isForeign && isValid ? (
                <span className="text-[11px] font-semibold text-[var(--tm-text-secondary)] whitespace-nowrap tabular-nums">
                  {hasConfiguredRate
                    ? `≈ ${formatCurrency(convertedAmount, trip.currency)}`
                    : '1:1 (Set rate)'}
                </span>
              ) : undefined
            }
          />
        </div>

        {/* Category Chips */}
        <div className="flex flex-col gap-2">
          <span className="tm-label text-[var(--tm-text-secondary)] px-1">
            Category
          </span>
          <div className="flex flex-wrap gap-2">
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
                    'inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold border transition-all duration-150 cursor-pointer active:scale-[0.97]',
                    selected
                      ? 'shadow-sm'
                      : 'tm-glass-surface text-[var(--tm-text)] hover:bg-[var(--tm-glass-fill-hover)]',
                  ].join(' ')}
                >
                  <span style={{ color: selected ? '#FFFFFF' : cat.color }}>
                    {getExpenseCategoryLucideIcon(cat.value, 15)}
                  </span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date + Note */}
        <div className="grid grid-cols-1 sm:grid-cols-[164px_minmax(0,1fr)] gap-3">
          <GlassInput
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <GlassInput
            label="Note"
            placeholder="e.g., Ramen lunch, Subway pass..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </form>
    </GlassDialog>
  );
};
