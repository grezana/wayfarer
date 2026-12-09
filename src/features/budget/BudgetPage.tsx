import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Filter,
  Info,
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
  EL01Button,
  EL02Chip,
  EL05Card,
  EL07ProgressBar,
  EL08Fab,
  EL08IconButton,
  EL14IconTile,
  EL16Toast,
  GlassMenuPortal,
  GlassSelect,
} from '../../components/glass';
import { formatCurrency, getTripDurationDays, splitFormattedCurrency } from '../trips/tripCovers';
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
import { SwipeableExpenseCard } from './SwipeableExpenseCard';

function getCategoryColor(category: ExpenseCategory, fallbackColor: string): string {
  switch (category) {
    case 'flights':
      return 'var(--cat-flights)';
    case 'lodging':
      return 'var(--cat-lodging)';
    case 'transit':
      return 'var(--cat-transit)';
    case 'food':
      return 'var(--cat-food)';
    default:
      return fallbackColor;
  }
}

/**
 * SCR-04 Budget
 * Uses tripmate-theme.css classes/tokens and EL-01, EL-02, EL-05, EL-07, EL-08, EL-14, EL-16.
 */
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
  const [swipedExpenseId, setSwipedExpenseId] = useState<number | null>(null);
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
    setSwipedExpenseId(null);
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
      color: getCategoryColor(meta.value, meta.color),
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
  const rawPct = budget > 0 ? ratio * 100 : 0;
  const isOverBudget = budget > 0 && totalSpent > budget;
  const isNearBudget = budget > 0 && rawPct >= 80 && !isOverBudget;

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
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--a)] border-t-transparent"
          role="status"
          aria-label="Loading budget"
        />
      </div>
    );
  }

  if (trips.length === 0 || !activeTrip) {
    return (
      <EL05Card
        style={{ borderColor: 'var(--glass-b)' }}
        className="mt-4 border-dashed border-2 text-center flex flex-col items-center gap-3"
      >
        <EL14IconTile>
          <Wallet size={22} strokeWidth={2} />
        </EL14IconTile>
        <h2 className="section text-[var(--t)]">No trips to budget yet</h2>
        <p className="text-[14px] text-[var(--t2)] max-w-[280px] leading-relaxed">
          Create a trip first to set a spending budget and log multi-currency expenses.
        </p>
        <EL01Button variant="primary" onClick={() => navigate('/trips')} className="mt-1">
          Go to Trips
        </EL01Button>
      </EL05Card>
    );
  }

  return (
    <div className="flex flex-col gap-3 min-[700px]:gap-4 flex-1 min-w-0 w-full">
      {/* Top Bar: Trip Selector + FX Rates Button */}
      <div className="flex flex-col gap-2 min-[700px]:gap-2.5 min-w-0">
        <div className="flex items-center gap-2 min-[700px]:gap-2.5 min-w-0">
          <GlassSelect
            variant="pill"
            id="budget-active-trip-select"
            label="Active Trip"
            value={String(activeTripId ?? '')}
            onChange={(nextVal) => setSearchParams({ tripId: nextVal })}
            options={trips.map((trip) => ({
              value: String(trip.id ?? ''),
              label: `${trip.name} (${trip.currency})`,
            }))}
            className="flex-1 min-w-0 max-[699px]:!min-h-[40px] max-[699px]:!px-3.5 max-[699px]:!py-1"
            menuMaxWidth={248}
          />

          <EL01Button
            variant="glass"
            onClick={() => setRatesDialogOpen(true)}
            startIcon={<RefreshCw size={15} strokeWidth={2} />}
            className="max-[699px]:!h-[40px] max-[699px]:!px-3 max-[699px]:!text-[12.5px]"
          >
            FX Rates
          </EL01Button>
        </div>

        {/* Phone/Tablet quick rate chips (Desktop shows dedicated FX card) */}
        {configuredRateEntries.length > 0 && (
          <div className="flex flex-wrap gap-1.5 min-[1101px]:hidden">
            {configuredRateEntries.map(([code, rate]) => (
              <EL02Chip
                key={code}
                tone="neutral"
                onClick={() => setRatesDialogOpen(true)}
                className="max-[699px]:!min-h-[28px] max-[699px]:!px-2.5 max-[699px]:!py-1 max-[699px]:!text-[11px]"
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
        <div
          role="alert"
          style={{
            borderColor: 'var(--danger)',
          }}
          className="glass rounded-[18px] min-[700px]:rounded-[var(--r-tile)] px-3 py-2.5 min-[700px]:px-4 min-[700px]:py-3 flex items-center gap-2.5 min-[700px]:gap-3 text-[12.5px] min-[700px]:text-[14px] text-[var(--t)]"
        >
          <EL14IconTile
            className="max-[699px]:!w-8 max-[699px]:!h-8 max-[699px]:!rounded-[10px]"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--danger) 18%, transparent)',
              color: 'var(--danger)',
            }}
          >
            <AlertCircle className="w-4 h-4 min-[700px]:w-5 min-[700px]:h-5" strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0 flex-1 break-words leading-snug">
            <strong>Over budget!</strong> You have exceeded your{' '}
            {formatCurrency(budget, activeTrip.currency)} budget by{' '}
            {formatCurrency(Math.abs(remaining), activeTrip.currency)} (
            {Math.round(rawPct)}%).
          </div>
        </div>
      )}

      {isNearBudget && (
        <div
          role="status"
          style={{
            borderColor: 'var(--warn)',
          }}
          className="glass rounded-[18px] min-[700px]:rounded-[var(--r-tile)] px-3 py-2.5 min-[700px]:px-4 min-[700px]:py-3 flex items-center gap-2.5 min-[700px]:gap-3 text-[12.5px] min-[700px]:text-[14px] text-[var(--t)]"
        >
          <EL14IconTile
            className="max-[699px]:!w-8 max-[699px]:!h-8 max-[699px]:!rounded-[10px]"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--warn) 18%, transparent)',
              color: 'var(--warn)',
            }}
          >
            <AlertTriangle className="w-4 h-4 min-[700px]:w-5 min-[700px]:h-5" strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0 flex-1 break-words leading-snug">
            <strong>Heads up — {Math.round(rawPct)}% of budget used.</strong> Only{' '}
            {formatCurrency(remaining, activeTrip.currency)} remaining.
          </div>
        </div>
      )}

      {unconfiguredCurrencies.length > 0 && (
        <div
          role="status"
          className="glass rounded-[18px] min-[700px]:rounded-[var(--r-tile)] px-3 py-2.5 min-[700px]:px-4 min-[700px]:py-3 flex items-center justify-between gap-2.5 min-[700px]:gap-3 flex-wrap text-[12.5px] min-[700px]:text-[14px] text-[var(--t)]"
        >
          <div className="flex items-center gap-2.5 min-[700px]:gap-3 min-w-0 flex-1">
            <EL14IconTile className="max-[699px]:!w-8 max-[699px]:!h-8 max-[699px]:!rounded-[10px]">
              <Info className="w-4 h-4 min-[700px]:w-5 min-[700px]:h-5" strokeWidth={2} />
            </EL14IconTile>
            <span className="min-w-0 break-words leading-snug">
              Missing exchange rate for {unconfiguredCurrencies.join(', ')} (currently counted 1:1).
            </span>
          </div>
          <EL01Button
            variant="tinted"
            size="sm"
            onClick={() => setRatesDialogOpen(true)}
            className="max-[699px]:!h-8 max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
          >
            Set Rate
          </EL01Button>
        </div>
      )}

      {/* Row 1: Total Card (+ Desktop FX Card; Tablet hides FX Card) */}
      <div className="grid grid-cols-1 min-[1101px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-3 min-[700px]:gap-4 items-stretch min-w-0">
        {/* Total Spent Card (EL-05) */}
        <EL05Card className="min-w-0 flex flex-col justify-between gap-2.5 min-[700px]:gap-4 max-[699px]:!p-3.5 max-[699px]:!rounded-[var(--r-tile)]">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1 min-[700px]:mb-1.5">
              <span className="label max-[699px]:!text-[10px]">Total Spent</span>
              {budget > 0 && (
                <EL02Chip
                  tone={isOverBudget ? 'danger' : isNearBudget ? 'warning' : 'accent'}
                  className="max-[699px]:!px-2.5 max-[699px]:!py-[2.5px] max-[699px]:!text-[10.5px]"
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

            <div className="flex items-baseline gap-2 min-[700px]:gap-2.5 flex-wrap">
              {(() => {
                const totalParts = splitFormattedCurrency(totalSpent, activeTrip.currency);
                const heroSize =
                  totalParts.numberText.length >= 10
                    ? 'clamp(22px, 6.2vw, 38px)'
                    : 'clamp(26px, 7.6vw, 44px)';
                return (
                  <span className="num-xl tabular-nums text-[var(--t)] inline-flex items-baseline gap-1 min-[700px]:gap-1.5 max-w-full min-w-0 leading-none">
                    <span className="text-[12.5px] min-[700px]:text-[18px] font-bold text-[var(--t2)] tracking-[0.02em] shrink-0">
                      {totalParts.currencyLabel}
                    </span>
                    <span style={{ fontSize: heroSize }} className="truncate">
                      {totalParts.numberText}
                    </span>
                  </span>
                );
              })()}
              {budget > 0 && (
                <span className="text-[11.5px] min-[700px]:text-[14px] font-semibold text-[var(--t2)] tabular-nums">
                  of budget {formatCurrency(budget, activeTrip.currency)}
                </span>
              )}
            </div>
          </div>

          <div>
            <EL07ProgressBar
              value={rawPct}
              max={100}
              tone={isOverBudget ? 'danger' : isNearBudget ? 'warning' : 'accent'}
            />
            <div className="flex items-center justify-between mt-1.5 min-[700px]:mt-2.5 text-[11px] min-[700px]:text-[12px] font-semibold text-[var(--t2)] tabular-nums">
              <span>{budget > 0 ? `${Math.round(rawPct)}% used` : 'No budget cap set'}</span>
              <span>
                {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
              </span>
            </div>
          </div>
        </EL05Card>

        {/* Desktop-only FX Card in Row 1 (Hidden on Tablet 700-1100px & Phone) */}
        <EL05Card className="hidden min-[1101px]:flex flex-col justify-between gap-4 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="label block mb-1">FX Rates</span>
              <h3 className="section text-[var(--t)] truncate">
                Base currency: {activeTrip.currency}
              </h3>
            </div>
            <EL01Button
              variant="tinted"
              size="sm"
              startIcon={<RefreshCw size={14} strokeWidth={2} />}
              onClick={() => setRatesDialogOpen(true)}
            >
              Manage
            </EL01Button>
          </div>

          {configuredRateEntries.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5">
              {configuredRateEntries.slice(0, 4).map(([code, rate]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setRatesDialogOpen(true)}
                  className="glass tile text-left hover:bg-[var(--tint)] transition-colors cursor-pointer"
                >
                  <div className="label">{code}</div>
                  <b
                    style={{ fontSize: 'clamp(16px, 1.9vw, 24px)' }}
                    className="tabular-nums text-[var(--t)] mt-1 block truncate"
                  >
                    {rate}
                  </b>
                </button>
              ))}
            </div>
          ) : (
            <div
              style={{ borderRadius: 'var(--r-tile)' }}
              className="glass p-4 flex items-center justify-between gap-3"
            >
              <p className="text-[13px] text-[var(--t2)] leading-snug">
                Add manual exchange rates to convert foreign spend automatically.
              </p>
              <EL01Button
                variant="glass"
                size="sm"
                onClick={() => setRatesDialogOpen(true)}
              >
                Set Rates
              </EL01Button>
            </div>
          )}
        </EL05Card>
      </div>

      {/* Row 2: Donut + Daily Spending Bars */}
      <BudgetCharts
        currency={activeTrip.currency}
        totalSpent={totalSpent}
        categoryData={categoryData}
        dailyData={dailyData}
      />

      {/* Row 3: Expenses List (Phone) / Table (Tablet 3 rows & Desktop) */}
      <section className="flex flex-col gap-2 min-[700px]:gap-3 min-w-0">
        <div className="flex items-center justify-between gap-2 px-0.5 min-[700px]:px-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="label max-[699px]:!text-[10px]">
              Recent Expenses ({filteredExpenses.length})
            </span>
            {filteredExpenses.length > 0 && (
              <span className="min-[700px]:hidden text-[10.5px] font-medium text-[var(--t2)] truncate">
                · Tap to edit · Swipe to delete
              </span>
            )}
          </div>

          <div ref={filterMenuRef} className="relative">
            <EL01Button
              variant={selectedCategory === 'all' ? 'glass' : 'tinted'}
              size="sm"
              startIcon={<Filter size={14} strokeWidth={2} />}
              onClick={() => setFilterMenuOpen((prev) => !prev)}
              className="max-[699px]:!h-8 max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
            >
              {selectedCategory === 'all'
                ? 'Filter'
                : getExpenseCategoryMeta(selectedCategory).label}
            </EL01Button>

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
                  setSwipedExpenseId(null);
                }}
                className={[
                  'flex items-center justify-between gap-2 w-full min-h-[34px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold transition-colors cursor-pointer',
                  selectedCategory === 'all'
                    ? 'bg-[var(--tint)] text-[var(--a)]'
                    : 'text-[var(--t)] hover:bg-[var(--tint)]',
                ].join(' ')}
              >
                <span>All Categories</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--t2)] tabular-nums">
                  {expenses.length}
                  {selectedCategory === 'all' && (
                    <Check size={13} strokeWidth={2.5} className="text-[var(--a)]" />
                  )}
                </span>
              </button>

              {EXPENSE_CATEGORIES.map((cat) => {
                const count = categoryCounts[cat.value] ?? 0;
                const isSelected = selectedCategory === cat.value;
                const catColor = getCategoryColor(cat.value, cat.color);
                return (
                  <button
                    key={cat.value}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSelectedCategory(cat.value);
                      setFilterMenuOpen(false);
                      setSwipedExpenseId(null);
                    }}
                    className={[
                      'flex items-center justify-between gap-2 w-full min-h-[34px] px-2.5 rounded-[12px] text-left text-[12.5px] font-semibold transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-[var(--tint)] text-[var(--a)]'
                        : 'text-[var(--t)] hover:bg-[var(--tint)]',
                    ].join(' ')}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span style={{ color: catColor }} className="shrink-0">
                        {getExpenseCategoryLucideIcon(cat.value, 14)}
                      </span>
                      <span className="truncate">{cat.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--t2)] tabular-nums shrink-0">
                      {count}
                      {isSelected && (
                        <Check size={13} strokeWidth={2.5} className="text-[var(--a)]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </GlassMenuPortal>
          </div>
        </div>

        {expensesLoading ? (
          <div className="flex justify-center py-8">
            <div
              className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--a)] border-t-transparent"
              role="status"
              aria-label="Loading expenses"
            />
          </div>
        ) : expenses.length === 0 ? (
          <EL05Card
            style={{ borderColor: 'var(--glass-b)' }}
            className="border-dashed border-2 text-center flex flex-col items-center gap-2.5 min-[700px]:gap-3 max-[699px]:!p-4 max-[699px]:!rounded-[var(--r-tile)]"
          >
            <h3 className="text-[15px] min-[700px]:text-[18px] font-bold text-[var(--t)]">
              No expenses recorded yet
            </h3>
            <p className="text-[12px] min-[700px]:text-[13px] text-[var(--t2)] max-w-[300px]">
              Tap the + button to log meals, flights, transit, or shopping in any currency.
            </p>
            <EL01Button
              variant="tinted"
              size="sm"
              startIcon={<Plus size={15} strokeWidth={2} />}
              onClick={() => {
                setEditingExpense(null);
                setExpenseSheetOpen(true);
              }}
            >
              Add First Expense
            </EL01Button>
          </EL05Card>
        ) : filteredExpenses.length === 0 ? (
          <EL05Card
            style={{ borderColor: 'var(--glass-b)' }}
            className="border-dashed border-2 text-center flex flex-col items-center gap-2 max-[699px]:!p-4 max-[699px]:!rounded-[var(--r-tile)]"
          >
            <h3 className="text-[15px] min-[700px]:text-[18px] font-bold text-[var(--t)]">
              No {getExpenseCategoryMeta(selectedCategory as ExpenseCategory).label} expenses
            </h3>
            <p className="text-[12px] min-[700px]:text-[13px] text-[var(--t2)]">
              Try selecting another category or view all trip expenses.
            </p>
            <EL01Button
              variant="glass"
              size="sm"
              onClick={() => setSelectedCategory('all')}
              className="mt-1"
            >
              Show All Expenses
            </EL01Button>
          </EL05Card>
        ) : (
          <>
            {/* Phone (< 700px): Compact Swipe-to-Delete & Tap-to-Edit Expense Cards */}
            <div className="flex flex-col gap-2 min-[700px]:hidden">
              {filteredExpenses.map((expense, idx) => {
                const meta = getExpenseCategoryMeta(expense.category);
                const catColor = getCategoryColor(expense.category, meta.color);
                const isForeign = expense.currency !== activeTrip.currency;
                const converted = convertToTripCurrency(
                  expense.amount,
                  expense.currency,
                  activeTrip
                );
                const expenseKey = expense.id ?? idx;

                return (
                  <SwipeableExpenseCard
                    key={expenseKey}
                    expense={expense}
                    categoryLabel={meta.label}
                    categoryColor={catColor}
                    categoryIcon={getExpenseCategoryLucideIcon(expense.category, 16)}
                    formattedAmount={formatCurrency(expense.amount, expense.currency)}
                    formattedConvertedAmount={
                      isForeign ? formatCurrency(converted, activeTrip.currency) : undefined
                    }
                    isSwipeOpen={expense.id !== undefined && swipedExpenseId === expense.id}
                    onSwipeOpenChange={(open) => {
                      if (expense.id === undefined) return;
                      setSwipedExpenseId(open ? expense.id : null);
                    }}
                    onEdit={(exp) => {
                      setSwipedExpenseId(null);
                      handleOpenEditExpense(exp);
                    }}
                    onDelete={(exp) => {
                      setSwipedExpenseId(null);
                      void handleDeleteExpense(exp);
                    }}
                  />
                );
              })}
            </div>

            {/* Tablet & Desktop (>= 700px): Structured Glass Expenses Table */}
            <EL05Card padding="none" className="hidden min-[700px]:block overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[var(--glass-b)]">
                      <th className="label px-[22px] py-3.5">Expense</th>
                      <th className="label px-3 py-3.5">Category</th>
                      <th className="label px-3 py-3.5">Date</th>
                      <th className="label px-3 py-3.5 text-right">Original</th>
                      <th className="label px-3 py-3.5 text-right">Converted</th>
                      <th className="label px-[22px] py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--glass-b)]">
                    {visibleTableExpenses.map((expense) => {
                      const meta = getExpenseCategoryMeta(expense.category);
                      const catColor = getCategoryColor(expense.category, meta.color);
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
                          className="hover:bg-[var(--tint)] transition-colors cursor-pointer"
                        >
                          <td className="px-[22px] py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <EL14IconTile
                                style={{
                                  backgroundColor: `color-mix(in srgb, ${catColor} 18%, transparent)`,
                                  color: catColor,
                                }}
                              >
                                {getExpenseCategoryLucideIcon(expense.category, 16)}
                              </EL14IconTile>
                              <span className="text-[15px] font-bold text-[var(--t)] truncate max-w-[240px]">
                                {expense.note || meta.label}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <EL02Chip
                              tone="neutral"
                              icon={
                                <span style={{ color: catColor }}>
                                  {getExpenseCategoryLucideIcon(expense.category, 13)}
                                </span>
                              }
                              label={meta.label}
                            />
                          </td>
                          <td className="px-3 py-3 text-[13px] font-medium text-[var(--t2)] tabular-nums whitespace-nowrap">
                            {expense.date}
                          </td>
                          <td className="px-3 py-3 text-[14px] font-bold text-[var(--t)] tabular-nums text-right whitespace-nowrap">
                            {formatCurrency(expense.amount, expense.currency)}
                          </td>
                          <td className="px-3 py-3 text-[13px] font-semibold text-[var(--t2)] tabular-nums text-right whitespace-nowrap">
                            {isForeign
                              ? formatCurrency(converted, activeTrip.currency)
                              : formatCurrency(expense.amount, activeTrip.currency)}
                          </td>
                          <td className="px-[22px] py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              <EL08IconButton
                                variant="ghost"
                                aria-label="Edit expense"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenEditExpense(expense);
                                }}
                              >
                                <Pencil size={16} strokeWidth={2} />
                              </EL08IconButton>
                              <EL08IconButton
                                variant="ghost"
                                aria-label="Delete expense"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void handleDeleteExpense(expense);
                                }}
                                className="hover:text-[var(--danger)]"
                              >
                                <Trash2 size={16} strokeWidth={2} />
                              </EL08IconButton>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {isTabletRange && filteredExpenses.length > 3 && (
                <div className="px-[22px] py-3 border-t border-[var(--glass-b)] flex items-center justify-between">
                  <span className="text-[12px] font-medium text-[var(--t2)] tabular-nums">
                    Showing {visibleTableExpenses.length} of {filteredExpenses.length} expenses
                  </span>
                  <EL01Button
                    variant="glass"
                    size="sm"
                    onClick={() => setShowAllTabletRows((prev) => !prev)}
                  >
                    {showAllTabletRows
                      ? 'Show 3 rows'
                      : `Show all ${filteredExpenses.length}`}
                  </EL01Button>
                </div>
              )}
            </EL05Card>
          </>
        )}
      </section>

      {/* Add New Expense FAB (EL-08) */}
      <div className="fixed right-[20px] bottom-[calc(108px+env(safe-area-inset-bottom))] min-[700px]:bottom-7 min-[700px]:right-[28px] z-30">
        <EL08Fab
          aria-label="Add Expense"
          title="Add Expense"
          icon={<Plus size={24} strokeWidth={2} />}
          onClick={() => {
            setEditingExpense(null);
            setExpenseSheetOpen(true);
          }}
        />
      </div>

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

      <EL16Toast
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
      />
    </div>
  );
};
