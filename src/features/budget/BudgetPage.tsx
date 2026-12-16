import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Eye,
  EyeOff,
  Filter,
  Info,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  canEditTrip,
  canViewTripBudget,
  db,
  useExpenses,
  usePlaces,
  useTripComments,
  useTrips,
  type Expense,
  type ExpenseCategory,
  type NewExpense,
  type NewPlace,
  type Place,
} from '../../db';
import {
  formatDatePreference,
  useDisplayPreferences,
  usePrivacyMode,
  useReminderPreferences,
} from '../../db/settingsStorage';
import { useAuth } from '../../firebase/AuthContext';
import {
  clearActiveEditingEntity,
  setActiveEditingEntity,
  useCommentReadVersion,
} from '../../firebase/syncStatusStore';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import {
  CommentThreadSheet,
  getThreadCommentStats,
  type CommentTargetContext,
} from '../../components/collab/CommentThreadSheet';
import { CommentTriggerButton } from '../../components/collab/CommentTriggerButton';
import {
  formatLastEditedBy,
  resolveMemberFirstName,
} from '../../components/collab/collabFormatters';
import {
  EL01Button,
  EL02Chip,
  EL05Card,
  EL07ProgressBar,
  EL07ProgressRing,
  EL08Fab,
  EL08IconButton,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
  GlassMenuPortal,
  GlassSelect,
  GroupedList,
  GroupedListRow,
} from '../../components/glass';
import { formatCurrency, getTripDurationDays, splitFormattedCurrency } from '../trips/tripCovers';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import {
  EXPENSE_CATEGORIES,
  convertExpenseWithLockedFxToDisplayCurrency,
  convertTripBudgetToCurrency,
  getEffectiveExchangeRatesForTarget,
  getExpenseCategoryLucideIcon,
  getExpenseCategoryMeta,
  getReferenceRate,
} from '../expenses/expenseCategories';
import {
  resolveExpenseExtras,
  saveExpenseExtras,
  useExpenseExtrasMap,
  type ExpenseReceiptThumbnail,
} from '../expenses/expenseExtras';
import { getLocalISODate } from '../../utils/localDate';
import {
  QuickExpenseSheet,
  type QuickExpenseExtrasInput,
} from '../expenses/QuickExpenseSheet';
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
  formatRatesAsOfLabel,
  getTripFxLockMeta,
  recordTripFxRatesAsOf,
  useFxCacheState,
} from './fxCache';
import {
  BudgetCharts,
  type CategoryChartDatum,
  type DailyChartDatum,
} from './BudgetCharts';
import { SplitSettleSection } from './SplitSettleSection';
import { SwipeableExpenseCard } from './SwipeableExpenseCard';

/**
 * SCR-04 Budget
 * Uses tripmate-iris-theme.css classes/tokens and EL-01, EL-02, EL-05, EL-07, EL-08, EL-14, EL-16.
 */
export const BudgetPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { user } = useAuth();
  const { trips, isLoading: tripsLoading, updateTrip } = useTrips();
  const { defaultCurrency } = useCurrencyPreference();
  const { prefs: reminderPrefs } = useReminderPreferences();
  const { prefs: displayPrefs } = useDisplayPreferences();
  const { privacyMode, isPeeking, effectiveHidden, togglePeek, maskMoney } =
    usePrivacyMode();
  const fxCache = useFxCacheState();
  const expenseExtrasMap = useExpenseExtrasMap();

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

  const canEdit = canEditTrip(activeTrip, user?.uid);
  const canViewBudget = canViewTripBudget(activeTrip, user?.uid);

  const {
    expenses,
    isLoading: expensesLoading,
    addExpense,
    updateExpense,
    deleteExpense,
    restoreExpense,
  } = useExpenses(activeTripId);

  const { places, updatePlace } = usePlaces(activeTripId);
  const tripComments = useTripComments(activeTripId);
  const commentReadVersion = useCommentReadVersion();

  const updatedByUids = useMemo(
    () =>
      Array.from(
        new Set(
          expenses
            .flatMap((e) => [e.updatedBy, e.paidBy])
            .filter((uid): uid is string => Boolean(uid))
        )
      ),
    [expenses]
  );
  const memberProfiles = useMemberProfiles(updatedByUids);

  const [expenseSheetOpen, setExpenseSheetOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [placeDialogOpen, setPlaceDialogOpen] = useState(false);
  const [editingLinkedPlace, setEditingLinkedPlace] = useState<Place | null>(null);
  const [editingLinkedExpense, setEditingLinkedExpense] = useState<Expense | null>(null);
  const [ratesDialogOpen, setRatesDialogOpen] = useState(false);
  const [activeCommentTarget, setActiveCommentTarget] =
    useState<CommentTargetContext | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState<{
    receipt: ExpenseReceiptThumbnail;
    title: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<'all' | ExpenseCategory>('all');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [swipedExpenseId, setSwipedExpenseId] = useState<number | null>(null);
  const [deletedExpenseSnapshot, setDeletedExpenseSnapshot] = useState<Expense | null>(null);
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
    setDeletedExpenseSnapshot(null);
    setActiveCommentTarget(null);
    setShowAllTabletRows(false);
  }, [activeTripId]);

  useEffect(() => {
    if (!expenseSheetOpen || !editingExpense?.cloudId) return;
    const key = `expense:${editingExpense.cloudId}`;
    setActiveEditingEntity(key);
    return () => {
      clearActiveEditingEntity(key);
    };
  }, [expenseSheetOpen, editingExpense?.cloudId]);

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

  const displayCurrency = defaultCurrency;

  const effectiveRates = useMemo(() => {
    if (!activeTrip) return {};
    return getEffectiveExchangeRatesForTarget(activeTrip, displayCurrency);
  }, [activeTrip, displayCurrency]);

  const usedForeignCurrencies = useMemo(() => {
    if (!activeTrip) return [];
    const set = new Set<string>();
    expenses.forEach((exp) => {
      const code = exp.currency?.trim().toUpperCase();
      if (code && code !== displayCurrency) {
        set.add(code);
      }
    });
    return Array.from(set);
  }, [expenses, activeTrip, displayCurrency]);

  const unconfiguredCurrencies = useMemo(() => {
    if (!activeTrip) return [];
    return usedForeignCurrencies.filter((code) => !(effectiveRates[code] > 0));
  }, [usedForeignCurrencies, activeTrip, effectiveRates]);

  const { totalSpent, categoryData, dailyData } = useMemo(() => {
    if (!activeTrip) {
      return { totalSpent: 0, categoryData: [], dailyData: [] };
    }

    let total = 0;
    const catTotals: Record<string, number> = {};
    const dayTotals: Record<string, number> = {};

    expenses.forEach((exp) => {
      const converted = convertExpenseWithLockedFxToDisplayCurrency(
        exp,
        activeTrip,
        displayCurrency
      );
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
        const label = formatDatePreference(date, { includeYear: false });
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
  }, [expenses, activeTrip, displayCurrency, displayPrefs.dateFormat]);

  const configuredRateEntries = useMemo(
    () => Object.entries(effectiveRates).filter(([, val]) => val > 0),
    [effectiveRates]
  );

  const tripFxMeta = useMemo(
    () => getTripFxLockMeta(fxCache, activeTrip),
    [fxCache, activeTrip]
  );
  const cachedBaseRates = fxCache.byBase[displayCurrency];
  const fxRatesAsOf =
    tripFxMeta?.asOf ??
    cachedBaseRates?.asOf ??
    (configuredRateEntries.length > 0 ? activeTrip?.updatedAt ?? null : null);
  const fxRatesAsOfLabel = formatRatesAsOfLabel(fxRatesAsOf);
  const hasOfflineFxCache = Boolean(cachedBaseRates) || configuredRateEntries.length > 0;

  const budget = activeTrip
    ? convertTripBudgetToCurrency(activeTrip, displayCurrency)
    : 0;
  const warnThreshold = reminderPrefs.budgetAlertThreshold ?? 80;
  const remaining = budget - totalSpent;
  const ratio = budget > 0 ? totalSpent / budget : 0;
  const rawPct = budget > 0 ? ratio * 100 : 0;
  const isOverBudget = budget > 0 && totalSpent > budget;
  const isNearBudget = budget > 0 && rawPct >= warnThreshold && !isOverBudget;

  const dailyPaceInfo = useMemo(() => {
    if (!activeTrip) return null;
    const totalDays = Math.max(1, getTripDurationDays(activeTrip.startDate, activeTrip.endDate));
    const todayISO = getLocalISODate(0);
    const cleanStart = activeTrip.startDate?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
    const cleanEnd = activeTrip.endDate?.replace(/\s*\([^)]*\)/g, '').trim() || cleanStart;
    const startMs = new Date(`${cleanStart}T00:00:00`).getTime();
    const endMs = new Date(`${cleanEnd}T00:00:00`).getTime();
    const todayMs = new Date(`${todayISO}T00:00:00`).getTime();
    const DAY_MS = 1000 * 60 * 60 * 24;

    const validDates = !Number.isNaN(startMs) && !Number.isNaN(endMs) && !Number.isNaN(todayMs);
    let phase: 'upcoming' | 'active' | 'done' = 'active';
    let daysLeft = totalDays;
    let daysElapsed = 1;
    let daysUntilStart = 0;

    if (validDates) {
      if (todayMs < startMs) {
        phase = 'upcoming';
        daysLeft = totalDays;
        daysUntilStart = Math.max(1, Math.round((startMs - todayMs) / DAY_MS));
      } else if (todayMs > endMs) {
        phase = 'done';
        daysLeft = 0;
        daysElapsed = totalDays;
      } else {
        phase = 'active';
        daysLeft = Math.max(0, Math.round((endMs - todayMs) / DAY_MS));
        daysElapsed = Math.max(1, Math.round((todayMs - startMs) / DAY_MS) + 1);
      }
    }

    const plannedDaily = budget > 0 ? budget / totalDays : 0;
    const avgActualDaily = totalSpent / Math.max(1, daysElapsed);
    const remainingAllowancePerDay =
      budget > 0 && remaining > 0 ? remaining / Math.max(1, daysLeft) : 0;

    const headlineAmount =
      budget <= 0
        ? avgActualDaily
        : phase === 'done' || isOverBudget
          ? avgActualDaily
          : remainingAllowancePerDay;

    const isPaceHigh =
      budget > 0 &&
      phase === 'active' &&
      !isOverBudget &&
      !isNearBudget &&
      avgActualDaily > plannedDaily * 1.1;

    let statusLabel = 'On track';
    let statusTone: 'success' | 'warning' | 'danger' | 'neutral' = 'success';
    if (budget <= 0) {
      statusLabel = 'No cap set';
      statusTone = 'neutral';
    } else if (isOverBudget) {
      statusLabel = 'Over budget';
      statusTone = 'danger';
    } else if (isNearBudget || isPaceHigh) {
      statusLabel = isNearBudget ? 'Near limit' : 'Watch pace';
      statusTone = 'warning';
    }

    const daysLeftLabel =
      phase === 'upcoming'
        ? `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} planned`
        : phase === 'done'
          ? `Trip done · ${totalDays}d`
          : daysLeft === 0
            ? 'Last day'
            : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`;

    const footnoteLeft =
      budget <= 0
        ? `Avg ${maskMoney(formatCurrency(avgActualDaily, displayCurrency).replace(/\.00$/, ''))}/day`
        : phase === 'upcoming'
          ? `Starts in ${daysUntilStart}d`
          : `Avg ${maskMoney(formatCurrency(avgActualDaily, displayCurrency).replace(/\.00$/, ''))}/day spent`;

    const ringTone: 'accent' | 'warning' | 'danger' =
      isOverBudget ? 'danger' : isNearBudget || isPaceHigh ? 'warning' : 'accent';

    const paceDisplay = `${maskMoney(
      formatCurrency(
        headlineAmount >= 10 ? Math.round(headlineAmount) : headlineAmount,
        displayCurrency
      ).replace(/\.00$/, '')
    )}/day`;

    return {
      paceDisplay,
      daysLeftLabel,
      statusLabel,
      statusTone,
      footnoteLeft,
      totalDays,
      ringTone,
    };
  }, [activeTrip, budget, displayCurrency, isNearBudget, isOverBudget, maskMoney, remaining, totalSpent]);

  const handleSaveExpense = async (
    data: NewExpense,
    existingId?: number,
    extras?: QuickExpenseExtrasInput
  ) => {
    if (!canEdit) return;
    setDeletedExpenseSnapshot(null);
    if (existingId !== undefined) {
      await updateExpense(existingId, data);
      if (extras) {
        const updatedRow = await db.expenses.get(existingId);
        await saveExpenseExtras(updatedRow ?? existingId, extras);
      }
      setToastMessage('Expense updated');
    } else {
      const createdId = await addExpense(data);
      if (extras && createdId) {
        const createdRow = await db.expenses.get(createdId);
        await saveExpenseExtras(createdRow ?? createdId, extras);
      }
      setToastMessage('Expense added');
    }
  };

  const handleOpenEditExpense = (expense: Expense) => {
    if (!canEdit) return;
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
    if (!canEdit || !activeTrip || existingPlaceId === undefined) return;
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
    if (!canEdit || expense.id === undefined) return;
    const snapshot: Expense = { ...expense };
    await deleteExpense(expense.id);
    setToastMessage(null);
    setDeletedExpenseSnapshot(snapshot);
  };

  const handleUndoDeleteExpense = async () => {
    if (!canEdit || !deletedExpenseSnapshot) return;
    const snapshot = deletedExpenseSnapshot;
    setDeletedExpenseSnapshot(null);
    await restoreExpense(snapshot);
    setToastMessage('Expense restored');
  };

  const openExpenseComments = (expense: Expense) => {
    if (!activeTrip?.cloudId || !expense.cloudId) return;
    const meta = getExpenseCategoryMeta(expense.category);
    const title = expense.note?.trim() || meta.label;
    setActiveCommentTarget({
      targetType: 'expense',
      targetId: expense.cloudId,
      title,
      subtitle: `${formatCurrency(expense.amount, expense.currency)} · ${expense.date}`,
    });
  };

  const getExpenseCollabProps = (expense: Expense) => {
    if (!activeTrip?.cloudId || !expense.cloudId) return {};
    void commentReadVersion;
    const stats = getThreadCommentStats(
      tripComments,
      activeTrip.cloudId,
      'expense',
      expense.cloudId,
      user?.uid
    );
    const payerName = resolveMemberFirstName(
      expense.paidBy,
      user?.uid,
      memberProfiles,
      'Member'
    );
    const splitCount = expense.splitBetween?.length;
    const splitSummary = payerName
      ? splitCount && splitCount > 0
        ? `Paid by ${payerName} · Split ${splitCount}`
        : `Paid by ${payerName}`
      : null;
    const editedLabel = formatLastEditedBy(expense.updatedBy, user?.uid, memberProfiles);
    const combinedSubtitle = [splitSummary, editedLabel].filter(Boolean).join(' · ') || null;

    return {
      lastEditedLabel: combinedSubtitle,
      commentCount: stats.count,
      hasUnreadComments: stats.hasUnread,
      onOpenComments: openExpenseComments,
    };
  };

  if (tripsLoading) {
    return (
      <div className="flex justify-center items-center flex-1 py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
          role="status"
          aria-label="Loading budget"
        />
      </div>
    );
  }

  if (trips.length === 0 || !activeTrip) {
    return (
      <EL05Card className="mt-4 border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3">
        <EL14IconTile>
          <Wallet size={22} strokeWidth={2} />
        </EL14IconTile>
        <h2 className="label text-[var(--ct)]">No trips to budget yet</h2>
        <p className="text-[14px] text-[var(--ct2)] max-w-[280px] leading-relaxed">
          Create a trip first to set a spending budget and log multi-currency expenses.
        </p>
        <EL01Button variant="primary" onClick={() => navigate('/trips')} className="mt-1">
          Go to Trips
        </EL01Button>
      </EL05Card>
    );
  }

  if (!canViewBudget) {
    return (
      <div className="flex flex-col gap-3 min-[700px]:gap-4 flex-1 min-w-0 w-full">
        <div className="flex items-center gap-2 min-[700px]:gap-2.5 min-w-0">
          <GlassSelect
            variant="pill"
            id="budget-active-trip-select"
            label="Active Trip"
            value={String(activeTripId ?? '')}
            onChange={(nextVal) => setSearchParams({ tripId: nextVal })}
            options={trips.map((trip) => ({
              value: String(trip.id ?? ''),
              label: `${trip.name} (${displayCurrency})`,
            }))}
            className="flex-1 min-w-0 max-[699px]:!h-[var(--h-search)] max-[699px]:!px-3.5"
            menuMaxWidth={248}
          />
          {!canEdit && (
            <EL02Chip
              tone="neutral"
              className="!bg-[var(--field)]"
              icon={<Eye size={12} strokeWidth={2.2} />}
              label="View only"
            />
          )}
        </div>

        <EL05Card className="mt-2 border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3 py-8">
          <EL14IconTile>
            <Lock size={22} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="label text-[var(--ct)]">Budget hidden by trip owner</h2>
          <p className="text-[14px] text-[var(--ct2)] max-w-[320px] leading-relaxed">
            The trip owner hid budget totals and expenses from viewers on this shared trip.
          </p>
          <EL01Button
            variant="tinted"
            onClick={() => navigate(`/trips/${activeTrip.id}`)}
            className="mt-1"
          >
            Back to Itinerary
          </EL01Button>
        </EL05Card>
      </div>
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
              label: `${trip.name} (${displayCurrency})`,
            }))}
            className="flex-1 min-w-0 max-[699px]:!h-[var(--h-search)] max-[699px]:!px-3.5"
            menuMaxWidth={248}
          />

          {privacyMode && (
            <EL08IconButton
              variant="glass"
              aria-label={isPeeking ? 'Hide amounts' : 'Reveal amounts temporarily'}
              title={isPeeking ? 'Hide amounts' : 'Reveal amounts'}
              onClick={togglePeek}
            >
              {isPeeking ? (
                <EyeOff size={17} strokeWidth={2} />
              ) : (
                <Eye size={17} strokeWidth={2} />
              )}
            </EL08IconButton>
          )}

          {canEdit ? (
            <EL01Button
              variant="glass"
              onClick={() => setRatesDialogOpen(true)}
              startIcon={<RefreshCw size={15} strokeWidth={2} />}
              className="max-[699px]:!h-[var(--h-search)] max-[699px]:!px-3.5 max-[699px]:!text-[13px]"
            >
              FX Rates
            </EL01Button>
          ) : (
            <EL02Chip
              tone="neutral"
              className="!bg-[var(--field)]"
              icon={<Eye size={12} strokeWidth={2.2} />}
              label="View only"
            />
          )}
        </div>

        {/* Phone & Tablet quick rate chips + per-trip lock metadata (Desktop >1100px shows dedicated FX card) */}
        {(configuredRateEntries.length > 0 || fxRatesAsOf !== null) && (
          <div className="flex flex-wrap items-center gap-1.5 min-[1101px]:hidden">
            <EL02Chip
              tone="accent"
              onClick={canEdit ? () => setRatesDialogOpen(true) : undefined}
              className="!bg-[var(--tint)] max-[699px]:!px-2.5 max-[699px]:!text-[11px]"
              icon={<Lock size={11} strokeWidth={2.2} />}
              label={`Rates as of ${fxRatesAsOfLabel}`}
            />
            {configuredRateEntries.map(([code, rate]) => (
              <EL02Chip
                key={code}
                tone="neutral"
                onClick={canEdit ? () => setRatesDialogOpen(true) : undefined}
                className="!bg-[var(--field)] max-[699px]:!px-2.5 max-[699px]:!text-[11px]"
                label={
                  <span className="tabular-nums">
                    1 {displayCurrency} = {rate} {code}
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
          className="glass g-sec soft-shadow rounded-[var(--r-card)] px-3 py-2.5 min-[700px]:px-4 min-[700px]:py-3 flex items-center gap-2.5 min-[700px]:gap-3 text-[12.5px] min-[700px]:text-[14px] text-[var(--ct)]"
        >
          <EL14IconTile style={{ backgroundColor: 'var(--danger)', color: '#FFFFFF' }}>
            <AlertCircle size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0 flex-1 break-words leading-snug">
            <strong>Over budget!</strong> You have exceeded your{' '}
            {maskMoney(formatCurrency(budget, displayCurrency))} budget by{' '}
            {maskMoney(formatCurrency(Math.abs(remaining), displayCurrency))} (
            {Math.round(rawPct)}%).
          </div>
        </div>
      )}

      {isNearBudget && (
        <div
          role="status"
          className="glass g-sec soft-shadow rounded-[var(--r-card)] px-3 py-2.5 min-[700px]:px-4 min-[700px]:py-3 flex items-center gap-2.5 min-[700px]:gap-3 text-[12.5px] min-[700px]:text-[14px] text-[var(--ct)]"
        >
          <EL14IconTile style={{ backgroundColor: '#F2A33A', color: '#FFFFFF' }}>
            <AlertTriangle size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0 flex-1 break-words leading-snug">
            <strong>Heads up — {Math.round(rawPct)}% of budget used.</strong> Only{' '}
            {maskMoney(formatCurrency(remaining, displayCurrency))} remaining.
          </div>
        </div>
      )}

      {unconfiguredCurrencies.length > 0 && (
        <div
          role="status"
          className="glass g-sec soft-shadow rounded-[var(--r-card)] px-3 py-2.5 min-[700px]:px-4 min-[700px]:py-3 flex items-center justify-between gap-2.5 min-[700px]:gap-3 flex-wrap text-[12.5px] min-[700px]:text-[14px] text-[var(--ct)]"
        >
          <div className="flex items-center gap-2.5 min-[700px]:gap-3 min-w-0 flex-1">
            <EL14IconTile>
              <Info size={18} strokeWidth={2} />
            </EL14IconTile>
            <span className="min-w-0 break-words leading-snug">
              Missing exchange rate for {unconfiguredCurrencies.join(', ')} (currently counted 1:1).
            </span>
          </div>
          {canEdit && (
            <EL01Button
              variant="tinted"
              size="sm"
              onClick={() => setRatesDialogOpen(true)}
            >
              Set Rate
            </EL01Button>
          )}
        </div>
      )}

      {/* Row 1: Total Card + Daily Pace Card (+ Desktop FX Card; FX Card hidden on Phone & Tablet) */}
      <div className="grid grid-cols-1 min-[700px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] min-[1101px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1.05fr)_minmax(0,1fr)] gap-3 min-[700px]:gap-4 items-stretch min-w-0">
        {/* Total Spent Card (EL-05) */}
        <EL05Card className="min-w-0 flex flex-col justify-between gap-2.5 min-[700px]:gap-4 max-[699px]:!p-3.5">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1 min-[700px]:mb-1.5">
              <span className="caption font-bold uppercase tracking-wide">Total Spent</span>
              {budget > 0 && (
                <EL02Chip
                  tone={isOverBudget ? 'danger' : isNearBudget ? 'warning' : 'accent'}
                  className={[
                    !isOverBudget && !isNearBudget ? '!bg-[var(--tint)]' : '',
                    'max-[699px]:!px-2.5 max-[699px]:!text-[11px]',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  label={
                    <span className="tabular-nums">
                      {remaining >= 0
                        ? `${maskMoney(formatCurrency(remaining, displayCurrency))} left`
                        : `${maskMoney(formatCurrency(Math.abs(remaining), displayCurrency))} over`}
                    </span>
                  }
                />
              )}
            </div>

            <div className="flex items-baseline gap-2 min-[700px]:gap-2.5 flex-wrap">
              {(() => {
                const totalParts = splitFormattedCurrency(totalSpent, displayCurrency);
                const displayNumber = effectiveHidden ? '••••' : totalParts.numberText;
                const heroSize =
                  displayNumber.length >= 10
                    ? 'clamp(22px, 5.4vw, 34px)'
                    : 'clamp(28px, 6.4vw, 38px)';
                return (
                  <span className="font-extrabold tracking-tight tabular-nums text-[var(--ct)] inline-flex items-baseline gap-1 min-[700px]:gap-1.5 max-w-full min-w-0 leading-[1.15]">
                    <span className="text-[13px] min-[700px]:text-[17px] font-bold text-[var(--ct2)] tracking-[0.02em] shrink-0">
                      {totalParts.currencyLabel}
                    </span>
                    <span style={{ fontSize: heroSize }} className="truncate">
                      {displayNumber}
                    </span>
                  </span>
                );
              })()}
              {budget > 0 && (
                <span className="text-[11.5px] min-[700px]:text-[14px] font-semibold text-[var(--ct2)] tabular-nums">
                  of budget {maskMoney(formatCurrency(budget, displayCurrency))}
                </span>
              )}
            </div>
          </div>

          <div>
            <EL07ProgressBar
              value={rawPct}
              max={100}
              warnAt={warnThreshold}
              tone={isOverBudget ? 'danger' : isNearBudget ? 'warning' : 'accent'}
            />
            <div className="flex items-center justify-between mt-1.5 min-[700px]:mt-2.5 text-[11px] min-[700px]:text-[12px] font-semibold text-[var(--ct2)] tabular-nums">
              <span>{budget > 0 ? `${Math.round(rawPct)}% used` : 'No budget cap set'}</span>
              <span>
                {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
              </span>
            </div>
          </div>
        </EL05Card>

        {/* Daily Pace Card (EL-05 + 48px EL-07 Ring) */}
        {dailyPaceInfo && (
          <EL05Card className="min-w-0 flex flex-col justify-between gap-2.5 min-[700px]:gap-4 max-[699px]:!p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="caption font-bold uppercase tracking-wide">Daily Pace</span>
              <EL02Chip
                tone={dailyPaceInfo.statusTone}
                className="max-[699px]:!px-2.5 max-[699px]:!text-[11px]"
                label={dailyPaceInfo.statusLabel}
              />
            </div>

            <div className="flex items-center gap-3.5 min-w-0">
              <EL07ProgressRing
                value={budget > 0 ? rawPct : 0}
                max={100}
                warnAt={warnThreshold}
                size={48}
                strokeWidth={5}
                tone={dailyPaceInfo.ringTone}
                label={`Daily budget pace (${Math.round(rawPct)}% used)`}
              >
                <span className="text-[11px] font-extrabold text-[var(--ct)] tabular-nums">
                  {budget > 0 ? `${Math.min(999, Math.round(rawPct))}%` : '—'}
                </span>
              </EL07ProgressRing>

              <div className="min-w-0 flex-1">
                <div className="text-[20px] min-[700px]:text-[22px] font-extrabold text-[var(--ct)] tracking-tight tabular-nums leading-tight truncate">
                  {dailyPaceInfo.paceDisplay}
                </div>
                <div className="text-[12.5px] min-[700px]:text-[13px] font-semibold text-[var(--ct2)] mt-0.5 truncate tabular-nums">
                  {dailyPaceInfo.daysLeftLabel}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] min-[700px]:text-[12px] font-semibold text-[var(--ct2)] tabular-nums pt-0.5">
              <span className="truncate">{dailyPaceInfo.footnoteLeft}</span>
              <span className="shrink-0">{dailyPaceInfo.totalDays}d trip</span>
            </div>
          </EL05Card>
        )}

        {/* Desktop (>1100px) FX Card in Row 1 (hidden on Tablet & Phone) */}
        <EL05Card className="hidden min-[1101px]:flex flex-col justify-between gap-3.5 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="caption font-bold uppercase tracking-wide">
                  FX Rates
                </span>
                <EL02Chip
                  tone="accent"
                  className="!bg-[var(--tint)] !h-[20px] !px-2 !text-[10px]"
                  icon={<Lock size={10} strokeWidth={2.2} />}
                  label="Locked"
                />
              </div>
              <h3 className="label text-[var(--ct)] truncate">
                1 {displayCurrency} = other currency
              </h3>
              <span className="text-[11px] font-medium text-[var(--ct2)] block mt-0.5 truncate">
                Rates as of {fxRatesAsOfLabel}
                {hasOfflineFxCache ? ' · Offline cached' : ''}
              </span>
            </div>
            {canEdit && (
              <EL01Button
                variant="tinted"
                size="sm"
                startIcon={<RefreshCw size={14} strokeWidth={2} />}
                onClick={() => setRatesDialogOpen(true)}
              >
                Manage
              </EL01Button>
            )}
          </div>

          {configuredRateEntries.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5">
              {configuredRateEntries.slice(0, 4).map(([code, rate]) => (
                <button
                  key={code}
                  type="button"
                  onClick={canEdit ? () => setRatesDialogOpen(true) : undefined}
                  disabled={!canEdit}
                  className={[
                    'rounded-[var(--r-field)] bg-[var(--field)] p-3 text-left transition-opacity',
                    canEdit ? 'hover:opacity-90 cursor-pointer' : 'cursor-default',
                  ].join(' ')}
                >
                  <div className="caption font-bold uppercase tracking-wide">
                    1 {displayCurrency} → {code}
                  </div>
                  <b
                    style={{ fontSize: 'clamp(16px, 1.8vw, 22px)' }}
                    className="tabular-nums text-[var(--ct)] mt-1 block truncate"
                  >
                    {rate}
                  </b>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-[var(--r-field)] bg-[var(--field)] p-4 flex items-center justify-between gap-3">
              <p className="text-[13px] text-[var(--ct2)] leading-snug">
                {canEdit
                  ? `Lock or fetch rates to convert foreign spend to ${displayCurrency}.`
                  : `No custom exchange rates configured for ${displayCurrency}.`}
              </p>
              {canEdit && (
                <EL01Button
                  variant="glass"
                  size="sm"
                  onClick={() => setRatesDialogOpen(true)}
                >
                  Set Rates
                </EL01Button>
              )}
            </div>
          )}
        </EL05Card>
      </div>

      {/* Row 2: Donut + Daily Spending Bars */}
      <BudgetCharts
        currency={displayCurrency}
        totalSpent={totalSpent}
        categoryData={categoryData}
        dailyData={dailyData}
      />

      {/* Row 2b: Interactive Category Grouped List (EL-13) */}
      {categoryData.length > 0 && (
        <section className="flex flex-col gap-2 min-w-0">
          <div className="flex items-center justify-between gap-2 px-0.5 min-[700px]:px-1">
            <span className="caption font-bold uppercase tracking-wide">
              Spending by Category
            </span>
            {selectedCategory !== 'all' && (
              <EL01Button
                variant="tinted"
                size="sm"
                onClick={() => {
                  setSelectedCategory('all');
                  setSwipedExpenseId(null);
                }}
              >
                Show All
              </EL01Button>
            )}
          </div>

          <GroupedList>
            {categoryData.map((item) => {
              const catKey = item.category as ExpenseCategory;
              const count = categoryCounts[catKey] ?? 0;
              const pct = totalSpent > 0 ? Math.round((item.value / totalSpent) * 100) : 0;
              const isSelected = selectedCategory === catKey;

              return (
                <GroupedListRow
                  key={item.category}
                  onClick={() => {
                    setSelectedCategory((prev) => (prev === catKey ? 'all' : catKey));
                    setSwipedExpenseId(null);
                  }}
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'color-mix(in srgb, var(--accent) 10%, transparent)',
                        }
                      : undefined
                  }
                  leading={
                    <EL14IconTile
                      style={{
                        backgroundColor: `color-mix(in srgb, ${item.color} 18%, transparent)`,
                        color: item.color,
                      }}
                    >
                      {getExpenseCategoryLucideIcon(catKey, 17)}
                    </EL14IconTile>
                  }
                  title={
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="truncate">{item.label}</span>
                      {isSelected && (
                        <EL02Chip
                          tone="accent"
                          className="!bg-[var(--tint)] !h-[22px] !px-2 !text-[10.5px]"
                          icon={<Check size={11} strokeWidth={2.5} />}
                          label="Filtered"
                        />
                      )}
                    </span>
                  }
                  subtitle={
                    <span className="flex flex-col gap-1 mt-0.5">
                      <span className="tabular-nums">
                        {count} {count === 1 ? 'expense' : 'expenses'} · {pct}% of spend
                      </span>
                      <span className="block h-1 w-full max-w-[180px] rounded-full bg-[var(--divider)] overflow-hidden">
                        <span
                          className="block h-full rounded-full"
                          style={{
                            width: `${Math.max(4, pct)}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </span>
                    </span>
                  }
                  trailing={
                    <span className="text-[14px] font-bold text-[var(--ct)] tabular-nums whitespace-nowrap">
                      {maskMoney(formatCurrency(item.value, displayCurrency))}
                    </span>
                  }
                />
              );
            })}
          </GroupedList>
        </section>
      )}

      {/* Row 2b: COL-07 Split & Settle (Shared Trips Only) */}
      {activeTrip.cloudId && (
        <SplitSettleSection
          trip={activeTrip}
          expenses={expenses}
          canEdit={canEdit}
          onNotify={(msg) => setToastMessage(msg)}
        />
      )}

      {/* Row 3: Expenses List (Phone) / Table (Tablet 3 rows & Desktop) */}
      <section className="flex flex-col gap-2 min-[700px]:gap-3 min-w-0">
        <div className="flex items-center justify-between gap-2 px-0.5 min-[700px]:px-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="caption font-bold uppercase tracking-wide">
              Recent Expenses ({filteredExpenses.length})
            </span>
            {filteredExpenses.length > 0 && (
              <span className="min-[700px]:hidden text-[10.5px] font-medium text-[var(--ct2)] truncate">
                {canEdit ? '· Tap to edit · Swipe to delete' : '· View only'}
              </span>
            )}
          </div>

          <div ref={filterMenuRef} className="relative">
            <EL01Button
              variant={selectedCategory === 'all' ? 'glass' : 'tinted'}
              size="sm"
              startIcon={<Filter size={14} strokeWidth={2} />}
              onClick={() => setFilterMenuOpen((prev) => !prev)}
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
              width={208}
              maxHeight={380}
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
                  'w-full justify-between text-left text-[13px] font-bold transition-colors cursor-pointer',
                  selectedCategory === 'all'
                    ? 'bg-[var(--surface)] text-[var(--accent)]'
                    : 'text-[var(--ct)] hover:bg-[var(--surface)]',
                ].join(' ')}
              >
                <span>All Categories</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ct2)] tabular-nums">
                  {expenses.length}
                  {selectedCategory === 'all' && (
                    <Check size={13} strokeWidth={2.5} className="text-[var(--accent)]" />
                  )}
                </span>
              </button>

              {EXPENSE_CATEGORIES.map((cat) => {
                const count = categoryCounts[cat.value] ?? 0;
                const isSelected = selectedCategory === cat.value;
                const catColor = cat.color;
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
                      'w-full justify-between text-left text-[13px] font-bold transition-colors cursor-pointer',
                      isSelected
                        ? 'bg-[var(--surface)] text-[var(--accent)]'
                        : 'text-[var(--ct)] hover:bg-[var(--surface)]',
                    ].join(' ')}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span style={{ color: catColor }} className="shrink-0">
                        {getExpenseCategoryLucideIcon(cat.value, 14)}
                      </span>
                      <span className="truncate">{cat.label}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ct2)] tabular-nums shrink-0">
                      {count}
                      {isSelected && (
                        <Check size={13} strokeWidth={2.5} className="text-[var(--accent)]" />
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
              className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
              role="status"
              aria-label="Loading expenses"
            />
          </div>
        ) : expenses.length === 0 ? (
          <EL05Card className="border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-2.5 min-[700px]:gap-3 max-[699px]:!p-4">
            <h3 className="label text-[var(--ct)] max-[699px]:!text-[15px]">
              No expenses recorded yet
            </h3>
            <p className="text-[12px] min-[700px]:text-[13px] text-[var(--ct2)] max-w-[300px]">
              {canEdit
                ? 'Tap the + button to log meals, flights, transit, or shopping in any currency.'
                : 'No expenses have been added to this shared trip yet.'}
            </p>
            {canEdit && (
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
            )}
          </EL05Card>
        ) : filteredExpenses.length === 0 ? (
          <EL05Card className="border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-2 max-[699px]:!p-4">
            <h3 className="label text-[var(--ct)] max-[699px]:!text-[15px]">
              No {getExpenseCategoryMeta(selectedCategory as ExpenseCategory).label} expenses
            </h3>
            <p className="text-[12px] min-[700px]:text-[13px] text-[var(--ct2)]">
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
                const catColor = meta.color;
                const isForeign = expense.currency !== displayCurrency;
                const converted = convertExpenseWithLockedFxToDisplayCurrency(
                  expense,
                  activeTrip,
                  displayCurrency
                );
                const isRateLocked =
                  isForeign &&
                  expense.lockedFxRate !== undefined &&
                  Number.isFinite(expense.lockedFxRate) &&
                  expense.lockedFxRate > 0;
                const extras = resolveExpenseExtras(expenseExtrasMap, expense);
                const expenseKey = expense.id ?? idx;

                return (
                  <SwipeableExpenseCard
                    key={expenseKey}
                    expense={expense}
                    categoryLabel={meta.label}
                    categoryColor={catColor}
                    categoryIcon={getExpenseCategoryLucideIcon(expense.category, 16)}
                    formattedAmount={maskMoney(
                      formatCurrency(expense.amount, expense.currency)
                    )}
                    formattedConvertedAmount={
                      isForeign
                        ? maskMoney(formatCurrency(converted, displayCurrency))
                        : undefined
                    }
                    paymentMethod={extras?.paymentMethod}
                    receipt={extras?.receipt}
                    onViewReceipt={(rcp, exp) =>
                      setViewingReceipt({
                        receipt: rcp,
                        title: exp.note || meta.label,
                      })
                    }
                    isRateLocked={isRateLocked}
                    isSwipeOpen={canEdit && expense.id !== undefined && swipedExpenseId === expense.id}
                    readOnly={!canEdit}
                    onSwipeOpenChange={(open) => {
                      if (!canEdit || expense.id === undefined) return;
                      setSwipedExpenseId(open ? expense.id : null);
                    }}
                    onEdit={(exp) => {
                      if (!canEdit) return;
                      setSwipedExpenseId(null);
                      handleOpenEditExpense(exp);
                    }}
                    onDelete={(exp) => {
                      if (!canEdit) return;
                      setSwipedExpenseId(null);
                      void handleDeleteExpense(exp);
                    }}
                    {...getExpenseCollabProps(expense)}
                  />
                );
              })}
            </div>

            {/* Tablet & Desktop (>= 700px): Structured Card Expenses Table */}
            <EL05Card padding="none" className="hidden min-[700px]:block overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[var(--divider)]">
                      <th className="caption font-bold uppercase tracking-wide px-[22px] py-3.5">
                        Expense
                      </th>
                      <th className="caption font-bold uppercase tracking-wide px-3 py-3.5">
                        Category
                      </th>
                      <th className="caption font-bold uppercase tracking-wide px-3 py-3.5">
                        Date
                      </th>
                      <th className="caption font-bold uppercase tracking-wide px-3 py-3.5 text-right">
                        Original
                      </th>
                      <th className="caption font-bold uppercase tracking-wide px-3 py-3.5 text-right">
                        Converted
                      </th>
                      {(canEdit || Boolean(activeTrip.cloudId)) && (
                        <th className="caption font-bold uppercase tracking-wide px-[22px] py-3.5 text-right">
                          Actions
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--divider)]">
                    {visibleTableExpenses.map((expense) => {
                      const meta = getExpenseCategoryMeta(expense.category);
                      const catColor = meta.color;
                      const isForeign = expense.currency !== displayCurrency;
                      const converted = convertExpenseWithLockedFxToDisplayCurrency(
                        expense,
                        activeTrip,
                        displayCurrency
                      );
                      const isRateLocked =
                        isForeign &&
                        expense.lockedFxRate !== undefined &&
                        Number.isFinite(expense.lockedFxRate) &&
                        expense.lockedFxRate > 0;
                      const extras = resolveExpenseExtras(expenseExtrasMap, expense);
                      const paymentLabel =
                        extras?.paymentMethod === 'cash'
                          ? 'Cash'
                          : extras?.paymentMethod === 'card'
                            ? 'Card'
                            : null;
                      const collabProps = getExpenseCollabProps(expense);

                      return (
                        <tr
                          key={expense.id}
                          onClick={canEdit ? () => handleOpenEditExpense(expense) : undefined}
                          className={[
                            'group',
                            canEdit
                              ? 'hover:bg-[var(--surface)] transition-colors cursor-pointer'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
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
                              <div className="min-w-0 max-w-[240px]">
                                <div className="text-[15px] font-bold text-[var(--ct)] truncate">
                                  {expense.note || meta.label}
                                </div>
                                {collabProps.lastEditedLabel && (
                                  <div className="text-[11px] font-medium text-[var(--ct2)] truncate mt-0.5">
                                    {collabProps.lastEditedLabel}
                                  </div>
                                )}
                              </div>
                              {extras?.receipt && (
                                <button
                                  type="button"
                                  aria-label={`View receipt for ${expense.note || meta.label}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewingReceipt({
                                      receipt: extras.receipt!,
                                      title: expense.note || meta.label,
                                    });
                                  }}
                                  className="w-8 h-8 rounded-[8px] overflow-hidden shrink-0 bg-[var(--field)] ring-1 ring-[var(--divider)] hover:scale-105 transition-transform cursor-pointer"
                                >
                                  <img
                                    src={extras.receipt.dataUrl}
                                    alt="Receipt thumbnail"
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">
                            <EL02Chip
                              tone="neutral"
                              className="!bg-[var(--field)]"
                              icon={
                                <span style={{ color: catColor }}>
                                  {getExpenseCategoryLucideIcon(expense.category, 13)}
                                </span>
                              }
                              label={meta.label}
                            />
                          </td>
                          <td className="px-3 py-3 text-[13px] font-medium text-[var(--ct2)] tabular-nums whitespace-nowrap">
                            {formatDatePreference(expense.date, { includeYear: true })}
                            {paymentLabel ? ` · ${paymentLabel}` : ''}
                          </td>
                          <td className="px-3 py-3 text-[14px] font-bold text-[var(--ct)] tabular-nums text-right whitespace-nowrap">
                            {maskMoney(formatCurrency(expense.amount, expense.currency))}
                          </td>
                          <td className="px-3 py-3 text-[13px] font-semibold text-[var(--ct2)] tabular-nums text-right whitespace-nowrap">
                            <span className="inline-flex items-center justify-end gap-1">
                              {isRateLocked && (
                                <Lock
                                  size={11}
                                  strokeWidth={2.2}
                                  className="text-[var(--accent)] shrink-0"
                                  aria-label="Locked FX rate"
                                />
                              )}
                              <span>
                                {maskMoney(
                                  isForeign
                                    ? formatCurrency(converted, displayCurrency)
                                    : formatCurrency(expense.amount, displayCurrency)
                                )}
                              </span>
                            </span>
                          </td>
                          {(canEdit || Boolean(activeTrip.cloudId)) && (
                            <td className="px-[22px] py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1">
                                {collabProps.onOpenComments && (
                                  <CommentTriggerButton
                                    count={collabProps.commentCount ?? 0}
                                    hasUnread={Boolean(collabProps.hasUnreadComments)}
                                    ariaLabel={`Comments for ${expense.note || meta.label}`}
                                    onClick={() => collabProps.onOpenComments?.(expense)}
                                  />
                                )}
                                {canEdit && (
                                  <div className="inline-flex items-center gap-1 min-[1101px]:opacity-0 min-[1101px]:group-hover:opacity-100 min-[1101px]:group-focus-within:opacity-100 transition-opacity duration-150">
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
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {isTabletRange && filteredExpenses.length > 3 && (
                <div className="px-[22px] py-3 border-t border-[var(--divider)] flex items-center justify-between">
                  <span className="caption font-medium tabular-nums">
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
      {canEdit && (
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
      )}

      {canEdit && (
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
      )}

      {canEdit && activeTrip.id !== undefined && (
        <PlaceFormDialog
          open={placeDialogOpen}
          tripId={activeTrip.id}
          tripStartDate={activeTrip.startDate}
          tripCurrency={displayCurrency}
          tripExchangeRates={effectiveRates}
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

      {canEdit && (
        <ExchangeRatesDialog
          open={ratesDialogOpen}
          trip={activeTrip}
          usedCurrencies={usedForeignCurrencies}
          onClose={() => setRatesDialogOpen(false)}
          onSaveRates={async (rates, savedBaseCurrency, meta) => {
            if (activeTrip.id !== undefined) {
              if (activeTrip.currency === savedBaseCurrency) {
                await updateTrip(activeTrip.id, { exchangeRates: rates });
              } else {
                const factor =
                  rates[activeTrip.currency] ??
                  getReferenceRate(savedBaseCurrency, activeTrip.currency) ??
                  1;
                const convertedBudget =
                  factor > 0
                    ? Math.round((activeTrip.budget / factor) * 100) / 100
                    : activeTrip.budget;
                await updateTrip(activeTrip.id, {
                  currency: savedBaseCurrency,
                  budget: convertedBudget,
                  exchangeRates: rates,
                });
              }
              await recordTripFxRatesAsOf(
                activeTrip,
                savedBaseCurrency,
                rates,
                meta?.source ?? 'saved',
                meta?.asOf ?? Date.now(),
                true
              );
              setToastMessage(`FX rates locked (1 ${savedBaseCurrency} base)`);
            }
          }}
        />
      )}

      {activeTrip.cloudId && (
        <CommentThreadSheet
          open={Boolean(activeCommentTarget)}
          trip={activeTrip}
          target={activeCommentTarget}
          canEdit={canEdit}
          onClose={() => setActiveCommentTarget(null)}
          onNotify={(msg) => setToastMessage(msg)}
        />
      )}

      {viewingReceipt && (
        <EL15GlassDialog
          open={Boolean(viewingReceipt)}
          onClose={() => setViewingReceipt(null)}
          maxWidth={480}
          title={viewingReceipt.title}
          subtitle={viewingReceipt.receipt.fileName}
          footer={
            <EL01Button
              variant="glass"
              fullWidth
              onClick={() => setViewingReceipt(null)}
            >
              Close
            </EL01Button>
          }
        >
          <div className="rounded-[var(--r-field)] overflow-hidden bg-[var(--field)] flex items-center justify-center max-h-[60vh]">
            <img
              src={viewingReceipt.receipt.dataUrl}
              alt={viewingReceipt.title || 'Expense receipt'}
              className="max-h-[60vh] w-auto object-contain"
            />
          </div>
        </EL15GlassDialog>
      )}

      <EL16Toast
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
      />

      {/* Delete Expense Undo Toast (EL-16) */}
      <EL16Toast
        open={Boolean(deletedExpenseSnapshot)}
        onClose={() => setDeletedExpenseSnapshot(null)}
        autoHideDuration={5000}
        icon={<Trash2 size={18} strokeWidth={2} />}
        message={
          deletedExpenseSnapshot
            ? `Deleted "${deletedExpenseSnapshot.note || getExpenseCategoryMeta(deletedExpenseSnapshot.category).label}"`
            : ''
        }
        action={
          <EL01Button
            variant="tinted"
            size="sm"
            onClick={() => void handleUndoDeleteExpense()}
          >
            Undo
          </EL01Button>
        }
      />
    </div>
  );
};
