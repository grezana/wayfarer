import React from 'react';
import { Chip, alpha, useTheme } from '@mui/material';
import type { Expense } from '../../db';
import { formatCurrency } from '../trips/tripCovers';

interface ExpenseBadgeProps {
  expense?: Expense | null;
}

export const ExpenseBadge: React.FC<ExpenseBadgeProps> = ({ expense }) => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';

  if (!expense || expense.amount <= 0) {
    return null;
  }

  return (
    <Chip
      size="small"
      label={formatCurrency(expense.amount, expense.currency)}
      variant="outlined"
      sx={{
        height: 24,
        fontSize: '0.72rem',
        fontWeight: 700,
        fontVariantNumeric: 'tabular-nums',
        color: 'primary.main',
        borderColor: alpha(theme.palette.primary.main, isLight ? 0.55 : 0.65),
        bgcolor: alpha(theme.palette.primary.main, isLight ? 0.06 : 0.14),
      }}
    />
  );
};
