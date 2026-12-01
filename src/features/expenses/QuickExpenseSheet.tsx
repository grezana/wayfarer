import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Stack,
  SwipeableDrawer,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { Expense, ExpenseCategory, NewExpense, Trip } from '../../db';
import { formatCurrency } from '../trips/tripCovers';
import { CurrencyField } from '../../components/CurrencyField';
import {
  EXPENSE_CATEGORIES,
  convertToTripCurrency,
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

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      onOpen={() => {}}
      disableSwipeToOpen
      PaperProps={{
        sx: {
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          bgcolor: 'background.default',
          maxWidth: 'sm',
          mx: 'auto',
          px: 2.5,
          pt: 1.25,
          pb: 'calc(24px + env(safe-area-inset-bottom))',
        },
      }}
    >
      <form onSubmit={handleSubmit}>
        <Box
          sx={{
            width: 36,
            height: 4,
            borderRadius: 999,
            bgcolor: 'text.disabled',
            mx: 'auto',
            mb: 1.75,
            opacity: 0.45,
          }}
        />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            {initialExpense ? 'Edit Expense' : 'Quick Add Expense'}
          </Typography>
          <IconButton size="small" onClick={onClose} aria-label="Close">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Stack spacing={2.25}>
          <Stack direction="row" spacing={1.25}>
            <CurrencyField
              value={currency}
              onChange={setCurrency}
              extraCodes={Object.keys(trip.exchangeRates ?? {})}
              sx={{ width: { xs: 120, sm: 136 }, flexShrink: 0 }}
            />

            <TextField
              label="Amount"
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              fullWidth
              required
              autoFocus
              inputProps={{ min: 0.01, step: 'any', inputMode: 'decimal' }}
              InputProps={{
                sx: {
                  fontSize: '1.2rem',
                  fontWeight: 700,
                },
                endAdornment: isForeign && isValid && (
                  <InputAdornment position="end">
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {hasConfiguredRate
                        ? `≈ ${formatCurrency(convertedAmount, trip.currency)}`
                        : '1:1 (Set rate)'}
                    </Typography>
                  </InputAdornment>
                ),
              }}
            />
          </Stack>

          <Box>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={600}
              sx={{ display: 'block', mb: 1 }}
            >
              CATEGORY
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {EXPENSE_CATEGORIES.map((cat) => {
                const selected = category === cat.value;
                return (
                  <Chip
                    key={cat.value}
                    icon={cat.icon}
                    label={cat.label}
                    onClick={() => setCategory(cat.value)}
                    variant={selected ? 'filled' : 'outlined'}
                    sx={{
                      fontWeight: 600,
                      bgcolor: selected ? cat.color : 'transparent',
                      color: selected ? '#FFFFFF' : 'text.primary',
                      borderColor: selected ? cat.color : 'divider',
                      '& .MuiChip-icon': {
                        color: selected ? '#FFFFFF' : cat.color,
                      },
                      '&:hover': {
                        bgcolor: selected ? cat.color : undefined,
                      },
                    }}
                  />
                );
              })}
            </Box>
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
            <TextField
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              sx={{ minWidth: { sm: 155 } }}
              required
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Note"
              placeholder="e.g., Ramen lunch, Subway pass..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              fullWidth
            />
          </Stack>

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={!isValid || submitting}
            sx={{ mt: 0.5, py: 1.4 }}
          >
            {initialExpense ? 'Save Expense' : 'Add Expense'}
          </Button>
        </Stack>
      </form>
    </SwipeableDrawer>
  );
};
