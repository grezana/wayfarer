import React from 'react';
import { Chip } from '@mui/material';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import type { Expense } from '../../db';
import { formatCurrency } from '../trips/tripCovers';

interface ExpenseBadgeProps {
  expense?: Expense | null;
}

export const ExpenseBadge: React.FC<ExpenseBadgeProps> = ({ expense }) => {
  if (!expense || expense.amount <= 0) {
    return null;
  }

  return (
    <Chip
      size="small"
      icon={<PaymentsOutlinedIcon sx={{ fontSize: 14 }} />}
      label={formatCurrency(expense.amount, expense.currency)}
      variant="outlined"
      sx={{
        height: 24,
        fontSize: '0.72rem',
        fontWeight: 600,
        color: 'primary.main',
        borderColor: 'primary.main',
      }}
    />
  );
};
