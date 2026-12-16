import React from 'react';
import type { Expense } from '../../db';
import { usePrivacyMode } from '../../db/settingsStorage';
import { EL02Chip } from '../../components/glass';
import { formatCurrency } from '../trips/tripCovers';

interface ExpenseBadgeProps {
  expense?: Expense | null;
  className?: string;
}

export const ExpenseBadge: React.FC<ExpenseBadgeProps> = ({ expense, className = '' }) => {
  const { maskMoney } = usePrivacyMode();
  if (!expense || expense.amount <= 0) {
    return null;
  }

  return (
    <EL02Chip
      tone="accent"
      className={['!bg-[var(--tint)]', className].filter(Boolean).join(' ')}
      label={
        <span className="tabular-nums">
          {maskMoney(formatCurrency(expense.amount, expense.currency))}
        </span>
      }
    />
  );
};
