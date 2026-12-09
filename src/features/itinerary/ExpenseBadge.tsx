import React from 'react';
import type { Expense } from '../../db';
import { EL02Chip } from '../../components/glass';
import { formatCurrency } from '../trips/tripCovers';

interface ExpenseBadgeProps {
  expense?: Expense | null;
  className?: string;
}

export const ExpenseBadge: React.FC<ExpenseBadgeProps> = ({ expense, className = '' }) => {
  if (!expense || expense.amount <= 0) {
    return null;
  }

  return (
    <EL02Chip
      tone="accent"
      className={className}
      label={
        <span className="tabular-nums">
          {formatCurrency(expense.amount, expense.currency)}
        </span>
      }
    />
  );
};
