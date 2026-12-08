import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, CircularProgress, Snackbar } from '@mui/material';
import {
  Check,
  ChevronDown,
  Filter,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  useExpenses,
  usePlaces,
  useTrips,
  type Expense,
  type ExpenseCategory,
  type NewExpense,
  type NewPlace,
  type Place,
} from '../../db';
import {
  GlassButton,
  GlassCard,
  GlassChip,
  GlassFab,
  GlassIconButton,
  GlassMenuPortal,
  GlassProgressBar,
} from '../../components/glass';
import { formatCurrency, getTripDurationDays } from '../trips/tripCovers';
import {
  EXPENSE_CATEGORIES,
  convertToTripCurrency,
  getExpenseCategoryLucideIcon,
  getExpenseCategoryMeta,
} from '../expenses/expenseCategories';
import { QuickExpenseSheet } from '../expenses/QuickExpenseSheet';
import {
  PlaceFormDialog,
  type PlaceExpenseInput,
} from '../itinerary/PlaceFormDialog';
import {
  getISODateForTripDay,
  mapPlaceCategoryToExpenseCategory,
} from '../itinerary/placeCategories';
import { ExchangeRatesDialog } from './ExchangeRatesDialog';
import {
  BudgetCharts,
  type CategoryChartDatum,
  type DailyChartDatum,
} from './BudgetCharts';

export const BudgetPage: React.FC = () => {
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

  const { places, updatePlace } = usePlaces(activeTripId);

  const [expenseSheetOpen, setExpenseSheetOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [placeDialogOpen, setPlaceDialogOpen] = useState(false);
  const [editingLinkedPlace, setEditingLinkedPlace] = useState<Place | null>(null);
  const [editingLinkedExpense, setEditingLinkedExpense] = useState<Expense | null>(null);
  const [ratesDialogOpen, setRatesDialogOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<'all' | ExpenseCategory>('all');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [showAllTabletRows, setShowAllTabletRows] = useState(false);
  const [isTabletRange, setIsTabletRange] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 700px) and (max-width: 1100px)').matches
      : false
  );

  const filterMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 700px) and (max-width: 1100px)');
    const update = () => setIsTabletRange(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setSelectedCategory('all');
    setFilterMenuOpen(false);
    setShowAllTabletRows(false);
  }, [activeTripId]);

  const placeById = useMemo(() => {
    const map = new Map<number, Place>();
    places.forEach((place) => {
      if (place.id !== undefined) {
        map.set(place.id, place);
      }
    });
    return map;
  }, [places]);

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<ExpenseCategory, number>> = {};
    expenses.forEach((exp) => {
      counts[exp.category] = (counts[exp.category] ?? 0) + 1;
    });
    return counts;
  }, [expenses]);

  const filteredExpenses = useMemo(
    () =>
      selectedCategory === 'all'
        ? expenses
        : expenses.filter((exp) => exp.category === selectedCategory),
    [expenses, selectedCategory]
  );

  const visibleTableExpenses = useMemo(() => {
    if (isTabletRange && !showAllTabletRows) {
      return filteredExpenses.slice(0, 3);
    }
    return filteredExpenses;
  }, [filteredExpenses, isTabletRange, showAllTabletRows]);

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

  const handleOpenEditExpense = (expense: Expense) => {
    const linkedPlace =
      expense.placeId !== undefined ? placeById.get(expense.placeId) : undefined;
    if (linkedPlace) {
      setEditingLinkedPlace(linkedPlace);
      setEditingLinkedExpense(expense);
      setPlaceDialogOpen(true);
    } else {
      setEditingExpense(expense);
      setExpenseSheetOpen(true);
    }
  };

  const handleSaveLinkedPlace = async (
    data: NewPlace,
    existingPlaceId?: number,
    expenseInput?: PlaceExpenseInput | null
  ) => {
    if (!activeTrip || existingPlaceId === undefined) return;
    await updatePlace(existingPlaceId, data);

    const expenseDate = getISODateForTripDay(activeTrip.startDate, data.day);
    const expenseCategory = mapPlaceCategoryToExpenseCategory(data.category);

    if (expenseInput && expenseInput.amount > 0) {
      if (editingLinkedExpense?.id !== undefined) {
        await updateExpense(editingLinkedExpense.id, {
          amount: expenseInput.amount,
          currency: expenseInput.currency,
          category: expenseCategory,
          date: expenseDate,
          note: data.name,
          placeId: existingPlaceId,
        });
      } else {
        await addExpense({
          tripId: data.tripId,
          amount: expenseInput.amount,
          currency: expenseInput.currency,
          category: expenseCategory,
          date: expenseDate,
          note: data.name,
          placeId: existingPlaceId,
        });
      }
      setToastMessage(`Updated "${data.name}" & synced itinerary`);
    } else if (editingLinkedExpense?.id !== undefined) {
      await deleteExpense(editingLinkedExpense.id);
      setToastMessage(`Updated "${data.name}" & removed cost`);
    }
  };

  const handleDeleteExpense = async (expense: Expense) => {
    if (expense.id !== undefined) {
      await deleteExpense(expense.id);
      setToastMessage('Expense deleted');
    }
  };

  if (tripsLoading) {
    return (
      <div className="flex justify-center items-center flex-1 py-16">
        <CircularProgress />
      </div>
    );
  }

  if (trips.length === 0 || !activeTrip) {
    return (
      <GlassCard
        padding="lg"
        className="mt-4 border-dashed border-[var(--tm-accent-tint-border)] text-center flex flex-col items-center gap-3 py-12"
      >
        <span
          className="inline-flex items-center justify-center w-14 h-14 rounded-[20px]"
          style={{
            backgroundColor: 'var(--tm-accent-tint)',
            color: 'var(--tm-accent)',
          }}
        >
          <Wallet size={28} strokeWidth={2} />
        </span>
        <h2
          className="text-[20px] font-extrabold text-[var(--tm-text)]"
          style={{ fontFamily: 'var(--tm-font-heading)' }}
        >
          No trips to budget yet
        </h2>
        <p className="text-[14px] text-[var(--tm-text-secondary)] max-w-[280px] leading-relaxed">
          Create a trip first to set a spending budget and log multi-currency expenses.
        </p>
        <GlassButton variant="primary" onClick={() => navigate('/trips')} className="mt-1">
          Go to Trips
        </GlassButton>
      </GlassCard>
    );
  }

  return (
    <div className="flex flex-col gap-4 flex-1 min-w-0 w-full">
      {/* Top Bar: Trip Selector + FX Rates Button */}
      <div className="flex flex-col gap-2.5 min-w-0">
        <div className="flex items-stretch gap-2.5 min-w-0">
          <div className="tm-glass-surface rounded-full flex-1 min-w-0 px-4 py-2 flex flex-col justify-center relative">
            <label
              htmlFor="budget-active-trip-select"
              className="tm-label text-[var(--tm-text-secondary)] leading-none mb-0.5"
            >
              Active Trip
            </label>
            <div className="relative flex items-center">
              <select
                id="budget-active-trip-select"
                value={activeTripId ?? ''}
                onChange={(e) => setSearchParams({ tripId: String(e.target.value) })}
                className="w-full appearance-none bg-transparent text-[14px] font-bold text-[var(--tm-text)] pr-6 outline-none cursor-pointer truncate"
              >
                {trips.map((trip) => (
                  <option
                    key={trip.id}
                    value={trip.id}
                    className="bg-[var(--tm-surface)] text-[var(--tm-text)]"
                  >
                    {trip.name} ({trip.currency})
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                strokeWidth={2}
                className="pointer-events-none absolute right-0 text-[var(--tm-text-secondary)]"
              />
            </div>
          </div>

          <GlassButton
            variant="glass"
            onClick={() => setRatesDialogOpen(true)}
            startIcon={<RefreshCw size={16} strokeWidth={2} />}
            className="shrink-0"
          >
            FX Rates
          </GlassButton>
        </div>

        {/* Phone/Mobile quick rate pills */}
        {configuredRateEntries.length > 0 && (
          <div className="flex flex-wrap gap-1.5 min-[1101px]:hidden">
            {configuredRateEntries.map(([code, rate]) => (
              <GlassChip
                key={code}
                tone="neutral"
                onClick={() => setRatesDialogOpen(true)}
                label={
                  <span className="tabular-nums">
                    1 {activeTrip.currency} = {rate} {code}
                  </span>
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Budget Alerts */}
      {isOverBudget && (
        <Alert severity="error" sx={{ borderRadius: '20px', fontWeight: 500, wordBreak: 'break-word' }}>
          <strong>Over budget!</strong> You have exceeded your{' '}
          {formatCurrency(budget, activeTrip.currency)} budget by{' '}
          {formatCurrency(Math.abs(remaining), activeTrip.currency)} (
          {Math.round(ratio * 100)}%).
        </Alert>
      )}

      {isNearBudget && (
        <Alert severity="warning" sx={{ borderRadius: '20px', fontWeight: 500, wordBreak: 'break-word' }}>
          <strong>Heads up — {Math.round(ratio * 100)}% of budget used.</strong> Only{' '}
          {formatCurrency(remaining, activeTrip.currency)} remaining.
        </Alert>
      )}

      {unconfiguredCurrencies.length > 0 && (
        <Alert
          severity="info"
          sx={{ borderRadius: '20px', wordBreak: 'break-word' }}
          action={
            <GlassButton
              variant="tinted"
              size="sm"
              onClick={() => setRatesDialogOpen(true)}
            >
              Set Rate
            </GlassButton>
          }
        >
          Missing exchange rate for {unconfiguredCurrencies.join(', ')} (currently counted 1:1).
        </Alert>
      )}

      {/* Row 1: Total Card (+ Desktop FX Card; Tablet hides FX Card) */}
      <div className="grid grid-cols-1 min-[1101px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-4 items-stretch min-w-0">
        {/* Total Spent Liquid Glass Card */}
        <GlassCard padding="lg" className="min-w-0 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <span className="tm-label text-[var(--tm-text-secondary)] block mb-1.5">
                Total Spent
              </span>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="tm-numeral-hero text-[var(--tm-text)]">
                  {formatCurrency(totalSpent, activeTrip.currency)}
                </span>
                {budget > 0 && (
                  <span className="text-[14px] font-semibold text-[var(--tm-text-secondary)] tabular-nums">
                    of budget {formatCurrency(budget, activeTrip.currency)}
                  </span>
                )}
              </div>
            </div>

            {budget > 0 && (
              <GlassChip
                tone={isOverBudget ? 'danger' : isNearBudget ? 'warning' : 'accent'}
                label={
                  <span className="tabular-nums">
                    {remaining >= 0
                      ? `${formatCurrency(remaining, activeTrip.currency)} left`
                      : `${formatCurrency(Math.abs(remaining), activeTrip.currency)} over`}
                  </span>
                }
              />
            )}
          </div>

          <div>
            <GlassProgressBar
              value={progressPercent}
              tone={isOverBudget ? 'danger' : isNearBudget ? 'warning' : 'accent'}
              height="md"
            />
            <div className="flex items-center justify-between mt-2.5 text-[12px] font-semibold text-[var(--tm-text-secondary)] tabular-nums">
              <span>
                {budget > 0 ? `${Math.round(ratio * 100)}% used` : 'No budget cap set'}
              </span>
              <span>
                {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
              </span>
            </div>
          </div>
        </GlassCard>

        {/* Desktop-only FX Card in Row 1 (Hidden on Tablet 700-1100px & Phone) */}
        <GlassCard
          padding="lg"
          className="hidden min-[1101px]:flex flex-col justify-between gap-4 min-w-0"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="tm-label text-[var(--tm-text-secondary)] block mb-1">
                FX Rates
              </span>
              <h3
                className="text-[18px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)] truncate"
                style={{ fontFamily: 'var(--tm-font-heading)' }}
              >
                Base currency: {activeTrip.currency}
              </h3>
            </div>
            <GlassButton
              variant="tinted"
              size="sm"
              startIcon={<RefreshCw size={14} strokeWidth={2} />}
              onClick={() => setRatesDialogOpen(true)}
            >
              Manage
            </GlassButton>
          </div>

          {configuredRateEntries.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5">
              {configuredRateEntries.slice(0, 4).map(([code, rate]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setRatesDialogOpen(true)}
                  className="tm-glass-surface rounded-[20px] px-3.5 py-2.5 text-left hover:bg-[var(--tm-accent-tint)] transition-colors cursor-pointer"
                >
                  <div className="tm-label text-[var(--tm-text-secondary)]">{code}</div>
                  <div className="tm-numeral text-[18px] font-semibold text-[var(--tm-text)] mt-0.5 truncate">
                    {rate}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="tm-glass-surface rounded-[22px] p-4 flex items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-[var(--tm-text-secondary)] leading-snug">
                Add manual exchange rates to convert foreign spend automatically.
              </p>
              <GlassButton
                variant="glass"
                size="sm"
                onClick={() => setRatesDialogOpen(true)}
                className="shrink-0"
              >
                Set Rates
              </GlassButton>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Row 2: Donut + Daily Spending Bars */}
      <BudgetCharts
        currency={activeTrip.currency}
        totalSpent={totalSpent}
        categoryData={categoryData}
        dailyData={dailyData}
      />

      {/* Row 3: Expenses List (Phone) / Table (Tablet 3 rows & Desktop) */}
      <section className="flex flex-col gap-3 min-w-0">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="tm-label text-[var(--tm-text-secondary)]">
            Recent Expenses ({filteredExpenses.length})
          </span>

          <div ref={filterMenuRef} className="relative">
            <GlassButton
              variant={selectedCategory === 'all' ? 'glass' : 'tinted'}
              size="sm"
              startIcon={<Filter size={15} strokeWidth={2} />}
              onClick={() => setFilterMenuOpen((prev) => !prev)}
            >
              {selectedCategory === 'all'
                ? 'Filter'
                : getExpenseCategoryMeta(selectedCategory).label}
            </GlassButton>

            <GlassMenuPortal
              open={filterMenuOpen}
              anchorRef={filterMenuRef}
              onClose={() => setFilterMenuOpen(false)}
              align="right"
              width={186}
              maxHeight={260}
              ariaLabel="Filter expenses by category"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setSelectedCategory('all');
                  setFilterMenuOpen(false);
                }}
                className={[
                  'flex items-center justify-between gap-2 w-full min-h-[34px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold transition-colors cursor-pointer',
                  selectedCategory === 'all'
                    ? 'bg-[var(--tm-accent-tint)] text-[var(--tm-accent)]'
                    : 'text-[var(--tm-text)] hover:bg-[var(--tm-accent-tint)]',
                ].join(' ')}
              >
                <span>All Categories</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--tm-text-secondary)] tabular-nums">
                  {expenses.length}
                  {selectedCategory === 'all' && <Check size={13} strokeWidth={2.5} className="text-[var(--tm-accent)]" />}
                </span>
              </button>

              {EXPENSE_CATEGORIES.map((cat) => {
                const count = categoryCounts[cat.value] ?? 0;
                const isSelected = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSelectedCategory(cat.value);
                      setFilterMenuOpen(false);
                    }}
                    className={[
                      'flex items-center justify-between gap-2 w-full min-h-[34px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-[var(--tm-accent-tint)] text-[var(--tm-accent)]'
                        : 'text-[var(--tm-text)] hover:bg-[var(--tm-accent-tint)]',
                    ].join(' ')}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span style={{ color: cat.color }} className="shrink-0">
                        {getExpenseCategoryLucideIcon(cat.value, 14)}
                      </span>
                      <span className="truncate">{cat.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--tm-text-secondary)] tabular-nums shrink-0">
                      {count}
                      {isSelected && <Check size={13} strokeWidth={2.5} className="text-[var(--tm-accent)]" />}
                    </span>
                  </button>
                );
              })}
            </GlassMenuPortal>
          </div>
        </div>

        {expensesLoading ? (
          <div className="flex justify-center py-8">
            <CircularProgress size={28} />
          </div>
        ) : expenses.length === 0 ? (
          <GlassCard
            padding="lg"
            className="border-dashed border-[var(--tm-accent-tint-border)] text-center flex flex-col items-center gap-3 py-8"
          >
            <h3
              className="text-[17px] font-extrabold text-[var(--tm-text)]"
              style={{ fontFamily: 'var(--tm-font-heading)' }}
            >
              No expenses recorded yet
            </h3>
            <p className="text-[13px] text-[var(--tm-text-secondary)] max-w-[300px]">
              Tap the + button to log meals, flights, transit, or shopping in any currency.
            </p>
            <GlassButton
              variant="tinted"
              startIcon={<Plus size={16} strokeWidth={2} />}
              onClick={() => {
                setEditingExpense(null);
                setExpenseSheetOpen(true);
              }}
            >
              Add First Expense
            </GlassButton>
          </GlassCard>
        ) : filteredExpenses.length === 0 ? (
          <GlassCard
            padding="lg"
            className="border-dashed border-[var(--tm-accent-tint-border)] text-center flex flex-col items-center gap-2.5 py-7"
          >
            <h3 className="text-[16px] font-bold text-[var(--tm-text)]">
              No {getExpenseCategoryMeta(selectedCategory as ExpenseCategory).label} expenses
            </h3>
            <p className="text-[13px] text-[var(--tm-text-secondary)]">
              Try selecting another category or view all trip expenses.
            </p>
            <GlassButton
              variant="glass"
              size="sm"
              onClick={() => setSelectedCategory('all')}
              className="mt-1"
            >
              Show All Expenses
            </GlassButton>
          </GlassCard>
        ) : (
          <>
            {/* Phone (< 700px): Card List */}
            <div className="flex flex-col gap-2.5 min-[700px]:hidden">
              {filteredExpenses.map((expense) => {
                const meta = getExpenseCategoryMeta(expense.category);
                const isForeign = expense.currency !== activeTrip.currency;
                const converted = convertToTripCurrency(
                  expense.amount,
                  expense.currency,
                  activeTrip
                );

                return (
                  <GlassCard
                    key={expense.id}
                    padding="sm"
                    interactive
                    onClick={() => handleOpenEditExpense(expense)}
                    className="flex items-center gap-3"
                  >
                    <span
                      className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: `${meta.color}20`,
                        borderColor: `${meta.color}40`,
                        color: meta.color,
                      }}
                    >
                      {getExpenseCategoryLucideIcon(expense.category, 17)}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-bold text-[var(--tm-text)] truncate">
                        {expense.note || meta.label}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 min-w-0">
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: `${meta.color}1C`,
                            color: meta.color,
                          }}
                        >
                          {meta.label}
                        </span>
                        <span className="text-[11px] font-medium text-[var(--tm-text-secondary)] tabular-nums truncate">
                          {expense.date}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[14px] font-bold text-[var(--tm-text)] tabular-nums">
                        {formatCurrency(expense.amount, expense.currency)}
                      </div>
                      {isForeign && (
                        <div className="text-[11px] font-medium text-[var(--tm-text-secondary)] tabular-nums">
                          ≈ {formatCurrency(converted, activeTrip.currency)}
                        </div>
                      )}
                    </div>

                    <GlassIconButton
                      variant="ghost"
                      aria-label={`Delete ${expense.note || meta.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteExpense(expense);
                      }}
                      className="shrink-0 text-[var(--tm-text-secondary)] hover:text-rose-500"
                    >
                      <Trash2 size={16} strokeWidth={2} />
                    </GlassIconButton>
                  </GlassCard>
                );
              })}
            </div>

            {/* Tablet & Desktop (>= 700px): Structured Glass Expenses Table */}
            <GlassCard padding="none" className="hidden min-[700px]:block overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[var(--tm-glass-border)]">
                      <th className="tm-label text-[var(--tm-text-secondary)] px-5 py-3.5">
                        Expense
                      </th>
                      <th className="tm-label text-[var(--tm-text-secondary)] px-3 py-3.5">
                        Category
                      </th>
                      <th className="tm-label text-[var(--tm-text-secondary)] px-3 py-3.5">
                        Date
                      </th>
                      <th className="tm-label text-[var(--tm-text-secondary)] px-3 py-3.5 text-right">
                        Original
                      </th>
                      <th className="tm-label text-[var(--tm-text-secondary)] px-3 py-3.5 text-right">
                        Converted
                      </th>
                      <th className="tm-label text-[var(--tm-text-secondary)] px-5 py-3.5 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--tm-glass-border)]/50">
                    {visibleTableExpenses.map((expense) => {
                      const meta = getExpenseCategoryMeta(expense.category);
                      const isForeign = expense.currency !== activeTrip.currency;
                      const converted = convertToTripCurrency(
                        expense.amount,
                        expense.currency,
                        activeTrip
                      );

                      return (
                        <tr
                          key={expense.id}
                          onClick={() => handleOpenEditExpense(expense)}
                          className="hover:bg-[var(--tm-accent-tint)]/45 transition-colors cursor-pointer"
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0 border"
                                style={{
                                  backgroundColor: `${meta.color}20`,
                                  borderColor: `${meta.color}40`,
                                  color: meta.color,
                                }}
                              >
                                {getExpenseCategoryLucideIcon(expense.category, 16)}
                              </span>
                              <span className="text-[14px] font-bold text-[var(--tm-text)] truncate max-w-[240px]">
                                {expense.note || meta.label}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <span
                              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[12px] font-semibold"
                              style={{
                                backgroundColor: `${meta.color}1C`,
                                color: meta.color,
                              }}
                            >
                              {getExpenseCategoryLucideIcon(expense.category, 13)}
                              <span>{meta.label}</span>
                            </span>
                          </td>
                          <td className="px-3 py-3 text-[13px] font-medium text-[var(--tm-text-secondary)] tabular-nums whitespace-nowrap">
                            {expense.date}
                          </td>
                          <td className="px-3 py-3 text-[14px] font-bold text-[var(--tm-text)] tabular-nums text-right whitespace-nowrap">
                            {formatCurrency(expense.amount, expense.currency)}
                          </td>
                          <td className="px-3 py-3 text-[13px] font-semibold text-[var(--tm-text-secondary)] tabular-nums text-right whitespace-nowrap">
                            {isForeign
                              ? formatCurrency(converted, activeTrip.currency)
                              : formatCurrency(expense.amount, activeTrip.currency)}
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              <GlassIconButton
                                variant="ghost"
                                aria-label="Edit expense"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenEditExpense(expense);
                                }}
                              >
                                <Pencil size={16} strokeWidth={2} />
                              </GlassIconButton>
                              <GlassIconButton
                                variant="ghost"
                                aria-label="Delete expense"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void handleDeleteExpense(expense);
                                }}
                                className="hover:text-rose-500"
                              >
                                <Trash2 size={16} strokeWidth={2} />
                              </GlassIconButton>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {isTabletRange && filteredExpenses.length > 3 && (
                <div className="px-5 py-3 border-t border-[var(--tm-glass-border)] flex items-center justify-between">
                  <span className="text-[12px] font-medium text-[var(--tm-text-secondary)] tabular-nums">
                    Showing {visibleTableExpenses.length} of {filteredExpenses.length} expenses
                  </span>
                  <GlassButton
                    variant="glass"
                    size="sm"
                    onClick={() => setShowAllTabletRows((prev) => !prev)}
                  >
                    {showAllTabletRows
                      ? 'Show 3 rows'
                      : `Show all ${filteredExpenses.length}`}
                  </GlassButton>
                </div>
              )}
            </GlassCard>
          </>
        )}
      </section>

      {/* Add New Expense FAB */}
      <GlassFab
        aria-label="Add Expense"
        icon={<Plus size={24} strokeWidth={2.2} />}
        onClick={() => {
          setEditingExpense(null);
          setExpenseSheetOpen(true);
        }}
        className="fixed right-5 bottom-[calc(108px+env(safe-area-inset-bottom))] min-[700px]:bottom-7 min-[700px]:right-8 z-30"
      />

      <QuickExpenseSheet
        open={expenseSheetOpen}
        trip={activeTrip}
        initialExpense={editingExpense}
        onClose={() => {
          setExpenseSheetOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
      />

      {activeTrip.id !== undefined && (
        <PlaceFormDialog
          open={placeDialogOpen}
          tripId={activeTrip.id}
          tripStartDate={activeTrip.startDate}
          tripCurrency={activeTrip.currency}
          tripExchangeRates={activeTrip.exchangeRates}
          totalDays={getTripDurationDays(activeTrip.startDate, activeTrip.endDate)}
          defaultDay={editingLinkedPlace?.day ?? 1}
          nextOrder={editingLinkedPlace?.order ?? 0}
          initialPlace={editingLinkedPlace}
          initialExpense={editingLinkedExpense}
          destinationHint={activeTrip.destination}
          onClose={() => {
            setPlaceDialogOpen(false);
            setEditingLinkedPlace(null);
            setEditingLinkedExpense(null);
          }}
          onSave={handleSaveLinkedPlace}
        />
      )}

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
    </div>
  );
};
