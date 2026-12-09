import React from 'react';
import type { Expense } from '../../db';
import { EL02Chip } from '../../components/glass';
import { formatCurrency } from '../trips/tripCovers';

interface ExpenseBadgeProps {
  expense?: Expense | null;
}

export const ExpenseBadge: React.FC<ExpenseBadgeProps> = ({ expense }) => {
  if (!expense || expense.amount <= 0) {
    return null;
  }

  return (
    <EL02Chip
      tone="accent"
      label={
        <span className="tabular-nums">
          {formatCurrency(expense.amount, expense.currency)}
        </span>
      }
    />
  );
};
