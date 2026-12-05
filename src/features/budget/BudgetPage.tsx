import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Fab,
  IconButton,
  LinearProgress,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import {
  useExpenses,
  useTrips,
  type Expense,
  type NewExpense,
} from '../../db';
import { formatCurrency } from '../trips/tripCovers';
import {
  EXPENSE_CATEGORIES,
  convertToTripCurrency,
  getExpenseCategoryMeta,
} from '../expenses/expenseCategories';
import { QuickExpenseSheet } from '../expenses/QuickExpenseSheet';
import { ExchangeRatesDialog } from './ExchangeRatesDialog';
import {
  BudgetCharts,
  type CategoryChartDatum,
  type DailyChartDatum,
} from './BudgetCharts';

export const BudgetPage: React.FC = () => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { trips, isLoading: tripsLoading, updateTrip } = useTrips();

  const paramTripId = searchParams.get('tripId');
  const activeTripId = useMemo(() => {
    if (paramTripId && trips.some((t) => t.id === Number(paramTripId))) {
      return Number(paramTripId);
    }
    return trips[0]?.id;
  }, [paramTripId, trips]);

  const activeTrip = useMemo(
    () => trips.find((t) => t.id === activeTripId),
    [trips, activeTripId]
  );

  const {
    expenses,
    isLoading: expensesLoading,
    addExpense,
    updateExpense,
    deleteExpense,
  } = useExpenses(activeTripId);

  const [expenseSheetOpen, setExpenseSheetOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [ratesDialogOpen, setRatesDialogOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const usedForeignCurrencies = useMemo(() => {
    if (!activeTrip) return [];
    const set = new Set<string>();
    expenses.forEach((exp) => {
      if (exp.currency !== activeTrip.currency) {
        set.add(exp.currency);
      }
    });
    return Array.from(set);
  }, [expenses, activeTrip]);

  const unconfiguredCurrencies = useMemo(() => {
    if (!activeTrip) return [];
    return usedForeignCurrencies.filter(
      (code) => !(activeTrip.exchangeRates && activeTrip.exchangeRates[code] > 0)
    );
  }, [usedForeignCurrencies, activeTrip]);

  const { totalSpent, categoryData, dailyData } = useMemo(() => {
    if (!activeTrip) {
      return { totalSpent: 0, categoryData: [], dailyData: [] };
    }

    let total = 0;
    const catTotals: Record<string, number> = {};
    const dayTotals: Record<string, number> = {};

    expenses.forEach((exp) => {
      const converted = convertToTripCurrency(exp.amount, exp.currency, activeTrip);
      total += converted;
      catTotals[exp.category] = (catTotals[exp.category] ?? 0) + converted;
      dayTotals[exp.date] = (dayTotals[exp.date] ?? 0) + converted;
    });

    const catChart: CategoryChartDatum[] = EXPENSE_CATEGORIES.map((meta) => ({
      category: meta.value,
      label: meta.label,
      value: Number((catTotals[meta.value] ?? 0).toFixed(2)),
      color: meta.color,
    }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

    const dayChart: DailyChartDatum[] = Object.entries(dayTotals)
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, amount]) => {
        const parsed = new Date(`${date}T00:00:00`);
        const label = Number.isNaN(parsed.getTime())
          ? date
          : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return {
          date,
          label,
          amount: Number(amount.toFixed(2)),
        };
      });

    return {
      totalSpent: total,
      categoryData: catChart,
      dailyData: dayChart,
    };
  }, [expenses, activeTrip]);

  const configuredRateEntries = useMemo(
    () => Object.entries(activeTrip?.exchangeRates ?? {}).filter(([, val]) => val > 0),
    [activeTrip?.exchangeRates]
  );

  const budget = activeTrip?.budget ?? 0;
  const remaining = budget - totalSpent;
  const ratio = budget > 0 ? totalSpent / budget : 0;
  const progressPercent = Math.min(ratio * 100, 100);
  const isOverBudget = budget > 0 && ratio >= 1;
  const isNearBudget = budget > 0 && ratio >= 0.8 && ratio < 1;

  const handleSaveExpense = async (data: NewExpense, existingId?: number) => {
    if (existingId !== undefined) {
      await updateExpense(existingId, data);
      setToastMessage('Expense updated');
    } else {
      await addExpense(data);
      setToastMessage('Expense added');
    }
  };

  if (tripsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (trips.length === 0 || !activeTrip) {
    return (
      <Card
        sx={{
          mt: 2,
          borderStyle: 'dashed',
          borderWidth: 1.5,
          borderColor: alpha(theme.palette.primary.main, 0.28),
        }}
      >
        <CardContent
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 1.5,
          }}
        >
          <AccountBalanceWalletIcon sx={{ fontSize: 36, color: 'primary.main' }} />
          <Typography variant="h6" fontWeight={700}>
            No trips to budget yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 270 }}>
            Create a trip first to set a spending budget and log multi-currency expenses.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/trips')} sx={{ mt: 1 }}>
            Go to Trips
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, flex: 1, minWidth: 0, width: '100%' }}>
      {/* Unboxed Fluid Glass Active Trip & FX Rates Row */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, minWidth: 0 }}>
        <Stack direction="row" spacing={1.25} alignItems="stretch" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              borderRadius: 999,
              px: 2.25,
              py: 0.75,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              background: theme.glass.controlBg,
              backdropFilter: theme.glass.backdrop,
              WebkitBackdropFilter: theme.glass.backdrop,
              border: theme.glass.border,
              boxShadow: theme.glass.shadow,
            }}
          >
            <Typography
              component="label"
              htmlFor="budget-active-trip-select"
              variant="caption"
              color="text.secondary"
              fontWeight={500}
              sx={{ fontSize: '0.68rem', lineHeight: 1.15 }}
            >
              Active Trip
            </Typography>
            <Select
              id="budget-active-trip-select"
              variant="standard"
              disableUnderline
              value={activeTripId ?? ''}
              onChange={(e) => setSearchParams({ tripId: String(e.target.value) })}
              IconComponent={KeyboardArrowDownRoundedIcon}
              sx={{
                fontSize: '0.92rem',
                fontWeight: 700,
                lineHeight: 1.25,
                '& .MuiSelect-select': {
                  py: 0.15,
                  pr: '26px !important',
                },
                '& .MuiSelect-icon': {
                  color: 'text.secondary',
                  right: 0,
                },
              }}
            >
              {trips.map((trip) => (
                <MenuItem key={trip.id} value={trip.id}>
                  {trip.name} ({trip.currency})
                </MenuItem>
              ))}
            </Select>
          </Box>

          <Button
            startIcon={<RefreshRoundedIcon sx={{ fontSize: 18 }} />}
            onClick={() => setRatesDialogOpen(true)}
            sx={{
              flexShrink: 0,
              px: { xs: 1.75, sm: 2.25 },
              borderRadius: 999,
              color: 'text.primary',
              fontWeight: 600,
              fontSize: '0.84rem',
              whiteSpace: 'nowrap',
              background: theme.glass.controlBg,
              backdropFilter: theme.glass.backdrop,
              WebkitBackdropFilter: theme.glass.backdrop,
              border: theme.glass.border,
              boxShadow: theme.glass.shadow,
              '&:hover': {
                background: isLight
                  ? 'rgba(255, 255, 255, 0.92)'
                  : 'rgba(38, 48, 62, 0.8)',
              },
            }}
          >
            FX Rates
          </Button>
        </Stack>

        {configuredRateEntries.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {configuredRateEntries.map(([code, rate]) => (
              <Chip
                key={code}
                size="small"
                label={`1 ${activeTrip.currency} = ${rate} ${code}`}
                onClick={() => setRatesDialogOpen(true)}
                sx={{
                  height: 32,
                  px: 0.75,
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  color: 'text.primary',
                  background: theme.glass.controlBg,
                  backdropFilter: theme.glass.backdrop,
                  WebkitBackdropFilter: theme.glass.backdrop,
                  border: theme.glass.border,
                  boxShadow: isLight
                    ? '0 4px 14px rgba(15, 23, 42, 0.05)'
                    : '0 4px 16px rgba(0, 0, 0, 0.35)',
                }}
              />
            ))}
          </Box>
        )}
      </Box>

      {isOverBudget && (
        <Alert severity="error" sx={{ borderRadius: '18px', fontWeight: 500, wordBreak: 'break-word' }}>
          <strong>Over budget!</strong> You have exceeded your{' '}
          {formatCurrency(budget, activeTrip.currency)} budget by{' '}
          {formatCurrency(Math.abs(remaining), activeTrip.currency)} (
          {Math.round(ratio * 100)}%).
        </Alert>
      )}

      {isNearBudget && (
        <Alert severity="warning" sx={{ borderRadius: '18px', fontWeight: 500, wordBreak: 'break-word' }}>
          <strong>Heads up — {Math.round(ratio * 100)}% of budget used.</strong> Only{' '}
          {formatCurrency(remaining, activeTrip.currency)} remaining.
        </Alert>
      )}

      {unconfiguredCurrencies.length > 0 && (
        <Alert
          severity="info"
          sx={{ borderRadius: '18px', wordBreak: 'break-word' }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setRatesDialogOpen(true)}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Set Rate
            </Button>
          }
        >
          Missing exchange rate for {unconfiguredCurrencies.join(', ')} (currently counted 1:1).
        </Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 7fr)' },
          gap: 2,
          alignItems: 'start',
          width: '100%',
          minWidth: 0,
        }}
      >
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          {/* Total Spent Fluid Glass Card */}
          <Card sx={{ minWidth: 0, overflow: 'hidden', borderRadius: '26px' }}>
            <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  flexWrap: 'wrap',
                  gap: 0.75,
                  mb: 0.65,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                  sx={{ letterSpacing: '0.07em', fontSize: '0.7rem' }}
                >
                  TOTAL SPENT
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={600}
                  sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.78rem' }}
                >
                  Budget {formatCurrency(budget, activeTrip.currency)}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 1.5,
                  mb: 1.75,
                }}
              >
                <Typography
                  variant="h4"
                  fontWeight={800}
                  sx={{
                    fontSize: { xs: '1.78rem', sm: '2.125rem' },
                    lineHeight: 1.1,
                    letterSpacing: '-0.03em',
                    fontVariantNumeric: 'tabular-nums',
                    wordBreak: 'break-word',
                  }}
                >
                  {formatCurrency(totalSpent, activeTrip.currency)}
                </Typography>
                {budget > 0 && (
                  <Typography
                    variant="body2"
                    fontWeight={700}
                    color={
                      isOverBudget
                        ? 'error.main'
                        : isNearBudget
                          ? 'warning.main'
                          : 'primary.main'
                    }
                    sx={{
                      textAlign: 'right',
                      lineHeight: 1.2,
                      fontVariantNumeric: 'tabular-nums',
                      flexShrink: 0,
                      maxWidth: 112,
                    }}
                  >
                    {remaining >= 0
                      ? `${formatCurrency(remaining, activeTrip.currency)} left`
                      : `${formatCurrency(Math.abs(remaining), activeTrip.currency)} over`}
                  </Typography>
                )}
              </Box>

              <LinearProgress
                variant="determinate"
                value={progressPercent}
                color={isOverBudget ? 'error' : isNearBudget ? 'warning' : 'primary'}
                sx={{
                  height: 9,
                  borderRadius: 999,
                  bgcolor: alpha(theme.palette.primary.main, isLight ? 0.14 : 0.16),
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 999,
                  },
                }}
              />

              {budget > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.1 }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.78rem' }}
                  >
                    {Math.round(ratio * 100)}% used
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.78rem' }}
                  >
                    {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          <BudgetCharts
            currency={activeTrip.currency}
            totalSpent={totalSpent}
            categoryData={categoryData}
            dailyData={dailyData}
          />
        </Stack>

        <Stack spacing={1.5} sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 0.5 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              sx={{ letterSpacing: '0.07em', fontSize: '0.72rem' }}
            >
              RECENT EXPENSES ({expenses.length})
            </Typography>
          </Box>

          {expensesLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={28} />
            </Box>
          ) : expenses.length === 0 ? (
            <Card
              sx={{
                borderStyle: 'dashed',
                borderWidth: 1.5,
                borderColor: alpha(theme.palette.primary.main, 0.28),
              }}
            >
              <CardContent sx={{ p: 3.5, textAlign: 'center' }}>
                <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                  No expenses recorded yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Tap the + button to log meals, flights, transit, or shopping in any currency.
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingExpense(null);
                    setExpenseSheetOpen(true);
                  }}
                >
                  Add First Expense
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Stack spacing={1.25} sx={{ minWidth: 0 }}>
              {expenses.map((expense) => {
                const meta = getExpenseCategoryMeta(expense.category);
                const isForeign = expense.currency !== activeTrip.currency;
                const converted = convertToTripCurrency(
                  expense.amount,
                  expense.currency,
                  activeTrip
                );

                return (
                  <Card
                    key={expense.id}
                    onClick={() => {
                      setEditingExpense(expense);
                      setExpenseSheetOpen(true);
                    }}
                    sx={{
                      minWidth: 0,
                      overflow: 'hidden',
                      borderRadius: '22px',
                      cursor: 'pointer',
                      '&:hover': {
                        transform: 'translateY(-1px)',
                      },
                      '&:active': { transform: 'scale(0.99)' },
                    }}
                  >
                    <CardContent
                      sx={{
                        p: { xs: 1.65, sm: 2 },
                        '&:last-child': { pb: { xs: 1.65, sm: 2 } },
                        display: 'flex',
                        alignItems: 'center',
                        gap: { xs: 1.15, sm: 1.5 },
                      }}
                    >
                      <Box
                        sx={{
                          width: { xs: 38, sm: 42 },
                          height: { xs: 38, sm: 42 },
                          borderRadius: '14px',
                          bgcolor: alpha(meta.color, isLight ? 0.14 : 0.22),
                          border: `1px solid ${alpha(meta.color, 0.24)}`,
                          color: meta.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {meta.icon}
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="subtitle2" fontWeight={700} noWrap>
                          {expense.note || meta.label}
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={0.75}
                          alignItems="center"
                          sx={{ mt: 0.3 }}
                          flexWrap="wrap"
                          useFlexGap
                        >
                          <Chip
                            size="small"
                            label={meta.label}
                            sx={{
                              height: 20,
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              bgcolor: alpha(meta.color, isLight ? 0.12 : 0.2),
                              color: meta.color,
                            }}
                          />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                            sx={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            {expense.date}
                          </Typography>
                        </Stack>
                      </Box>

                      <Box
                        sx={{
                          textAlign: 'right',
                          flexShrink: 0,
                          maxWidth: { xs: '36%', sm: 'none' },
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          fontWeight={700}
                          noWrap
                          sx={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          {formatCurrency(expense.amount, expense.currency)}
                        </Typography>
                        {isForeign && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            noWrap
                            sx={{ fontVariantNumeric: 'tabular-nums' }}
                          >
                            ≈ {formatCurrency(converted, activeTrip.currency)}
                          </Typography>
                        )}
                      </Box>

                      <IconButton
                        size="small"
                        aria-label="Delete expense"
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (expense.id !== undefined) {
                            await deleteExpense(expense.id);
                            setToastMessage('Expense deleted');
                          }
                        }}
                        sx={{ color: 'text.secondary', flexShrink: 0, ml: { xs: -0.5, sm: 0 } }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          )}
        </Stack>
      </Box>

      {/* Minimal circular glass-styled Add New Expense FAB */}
      <Tooltip title="Add Expense" placement="left">
        <Fab
          aria-label="Add Expense"
          onClick={() => {
            setEditingExpense(null);
            setExpenseSheetOpen(true);
          }}
          sx={{
            position: 'fixed',
            bottom: { xs: 'calc(92px + env(safe-area-inset-bottom))', md: 28 },
            right: { xs: 20, md: 32 },
            zIndex: theme.zIndex.speedDial,
            width: 56,
            height: 56,
            minHeight: 56,
            borderRadius: '50%',
            transition: 'transform 0.18s ease, box-shadow 0.2s ease, background 0.2s ease',
            '&:hover': { transform: 'scale(1.06)' },
            '&:active': { transform: 'scale(0.94)' },
          }}
        >
          <AddIcon sx={{ fontSize: 26 }} />
        </Fab>
      </Tooltip>

      <QuickExpenseSheet
        open={expenseSheetOpen}
        trip={activeTrip}
        initialExpense={editingExpense}
        onClose={() => setExpenseSheetOpen(false)}
        onSave={handleSaveExpense}
      />

      <ExchangeRatesDialog
        open={ratesDialogOpen}
        trip={activeTrip}
        usedCurrencies={usedForeignCurrencies}
        onClose={() => setRatesDialogOpen(false)}
        onSaveRates={async (rates) => {
          if (activeTrip.id !== undefined) {
            await updateTrip(activeTrip.id, { exchangeRates: rates });
            setToastMessage('Exchange rates saved');
          }
        }}
      />

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        sx={{ bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 28 } }}
      />
    </Box>
  );
};
