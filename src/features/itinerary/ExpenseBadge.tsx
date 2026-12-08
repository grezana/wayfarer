import React from 'react';
import type { Expense } from '../../db';
import { GlassChip } from '../../components/glass';
import { formatCurrency } from '../trips/tripCovers';

interface ExpenseBadgeProps {
  expense?: Expense | null;
}

export const ExpenseBadge: React.FC<ExpenseBadgeProps> = ({ expense }) => {
  if (!expense || expense.amount <= 0) {
    return null;
  }

  return (
    <GlassChip
      tone="accent"
      label={
        <span className="tabular-nums">
          {formatCurrency(expense.amount, expense.currency)}
        </span>
      }
    />
  );
};
