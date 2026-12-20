import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { navigateWithTransition } from '../../native/native';
import {
  Cloud,
  Compass,
  FolderOpen,
  Plus,
  Search,
  Share2,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  canViewTripBudget,
  db,
  useAllExpenses,
  useAllPlaces,
  useTrips,
  type ChecklistItem,
  type Expense,
  type NewTrip,
  type Place,
  type Trip,
} from '../../db';
import { seedSampleTrips, seedSampleTripsIfEmpty } from '../../db/demoData';
import { useAuth } from '../../firebase/AuthContext';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import {
  convertExpenseToDisplayCurrency,
  convertTripBudgetToCurrency,
} from '../expenses/expenseCategories';
import {
  EL01Button,
  EL02Chip,
  EL03Input,
  EL05Card,
  EL06StatTile,
  EL08Fab,
  EL08IconButton,
  EL15GlassDialog,
  EL16Toast,
} from '../../components/glass';
import { TripCard } from './TripCard';
import { TripFormDialog } from './TripFormDialog';
import { ShareTripDialog } from '../../components/collab/ShareTripDialog';
import { splitFormattedCurrency } from './tripCovers';
import { getLocalISODate } from '../../utils/localDate';

/**
 * SCR-01 Trips
 * Rebuilt with tripmate-iris-theme.css variables, classes, and EL-01..16 components.
 */
interface DeletedTripSnapshot {
  trip: Trip;
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
}

type TripDateFilter = 'upcoming' | 'completed' | 'all';

const DATE_FILTER_OPTIONS: Array<{ value: TripDateFilter; label: string }> = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'all', label: 'All' },
];

export const TripsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, authReady, signingIn, syncing, signInWithGoogle, shareTrip } = useAuth();
  const { defaultCurrency } = useCurrencyPreference();
  const { trips, isLoading, addTrip, updateTrip, deleteTrip, restoreDeletedTrip } = useTrips();
  const { expenses: allExpenses } = useAllExpenses(trips);
  const { places: allPlaces } = useAllPlaces(trips);

  const placeCountByTripId = useMemo(() => {
    const counts = new Map<number, number>();
    for (const place of allPlaces) {
      counts.set(place.tripId, (counts.get(place.tripId) ?? 0) + 1);
    }
    return counts;
  }, [allPlaces]);

  const [dateFilter, setDateFilter] = useState<TripDateFilter>('upcoming');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [deletedSnapshot, setDeletedSnapshot] = useState<DeletedTripSnapshot | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [shareSignInTrip, setShareSignInTrip] = useState<Trip | null>(null);
  const [shareDialogTripId, setShareDialogTripId] = useState<number | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const shareDialogTrip = useMemo(
    () =>
      shareDialogTripId !== null
        ? trips.find((t) => t.id === shareDialogTripId) ?? null
        : null,
    [trips, shareDialogTripId]
  );

  const todayISO = getLocalISODate(0);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      if (dateFilter !== 'all') {
        const compareDate = trip.endDate || trip.startDate;
        if (!compareDate) {
          if (dateFilter !== 'upcoming') return false;
        } else {
          const isCompleted = compareDate < todayISO;
          if (dateFilter === 'completed' ? !isCompleted : isCompleted) {
            return false;
          }
        }
      }

      if (normalizedQuery) {
        const matchesName = trip.name.toLowerCase().includes(normalizedQuery);
        const matchesDestination = trip.destination.toLowerCase().includes(normalizedQuery);
        return matchesName || matchesDestination;
      }

      return true;
    });
  }, [trips, dateFilter, todayISO, normalizedQuery]);

  const portfolioStats = useMemo(() => {
    const upcomingList = trips
      .filter((t) => (t.endDate || t.startDate) >= todayISO)
      .slice()
      .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));

    const primaryCurrency = defaultCurrency;
    const tripById = new Map<number, Trip>();
    trips.forEach((t) => {
      if (t.id !== undefined) tripById.set(t.id, t);
    });

    const totalBudget = trips.reduce(
      (sum, t) =>
        canViewTripBudget(t, user?.uid)
          ? sum + convertTripBudgetToCurrency(t, primaryCurrency)
          : sum,
      0
    );
    const totalSpent = allExpenses.reduce((sum, exp) => {
      const parentTrip = tripById.get(exp.tripId);
      if (!parentTrip) return sum + (Number(exp.amount) || 0);
      if (!canViewTripBudget(parentTrip, user?.uid)) return sum;
      return (
        sum +
        convertExpenseToDisplayCurrency(
          exp.amount,
          exp.currency,
          parentTrip,
          primaryCurrency
        )
      );
    }, 0);

    const hasConvertedTrips = trips.some(
      (t) =>
        canViewTripBudget(t, user?.uid) &&
        t.currency &&
        t.currency.toUpperCase() !== primaryCurrency
    );
    const pct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

    const budgetParts = splitFormattedCurrency(totalBudget, primaryCurrency);
    const spentParts = splitFormattedCurrency(totalSpent, primaryCurrency);

    return {
      upcomingCount: upcomingList.length,
      nextTripName: upcomingList[0]?.name ?? 'No upcoming dates',
      primaryCurrency,
      totalBudget,
      totalSpent,
      budgetParts,
      spentParts,
      hasConvertedTrips,
      pct,
    };
  }, [trips, allExpenses, todayISO, defaultCurrency, user?.uid]);

  useEffect(() => {
    if (searchOpen) {
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (authReady && !user) {
      void seedSampleTripsIfEmpty();
    }
  }, [authReady, user]);

  const handleLoadSamples = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      await seedSampleTrips();
    } finally {
      setSeeding(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingTrip(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (trip: Trip) => {
    setEditingTrip(trip);
    setDialogOpen(true);
  };

  const handleSaveTrip = async (data: NewTrip, existingId?: number) => {
    if (existingId !== undefined) {
      await updateTrip(existingId, data);
    } else {
      await addTrip(data);
      const compareDate = data.endDate || data.startDate;
      if (compareDate && dateFilter !== 'all') {
        const isCompleted = compareDate < todayISO;
        setDateFilter(isCompleted ? 'completed' : 'upcoming');
      }
    }
  };

  const handleDeleteTrip = async (trip: Trip) => {
    if (trip.id === undefined) return;
    const tripId = trip.id;

    const [places, expenses, checklistItems] = await Promise.all([
      db.places.where('tripId').equals(tripId).toArray(),
      db.expenses.where('tripId').equals(tripId).toArray(),
      db.checklistItems.where('tripId').equals(tripId).toArray(),
    ]);

    await deleteTrip(tripId);
    setDeletedSnapshot({ trip, places, expenses, checklistItems });
  };

  const handleUndoDelete = async () => {
    if (!deletedSnapshot) return;
    const snapshot = deletedSnapshot;
    setDeletedSnapshot(null);
    await restoreDeletedTrip(snapshot);
  };

  const handleShareTrip = async (trip: Trip) => {
    if (trip.id === undefined) return;
    if (trip.cloudId) {
      setShareDialogTripId(trip.id);
      return;
    }
    if (!user) {
      setShareSignInTrip(trip);
      return;
    }
    const cloudId = await shareTrip(trip.id);
    if (cloudId) {
      setShareToast(`Shared "${trip.name}" to cloud`);
      setShareDialogTripId(trip.id);
    }
  };

  const handleConfirmSignInAndShare = async () => {
    const target = shareSignInTrip;
    const signedInUser = await signInWithGoogle();
    if (!signedInUser || !target?.id) return;
    setShareSignInTrip(null);
    const cloudId = await shareTrip(target.id);
    if (cloudId) {
      setShareToast(`Shared "${target.name}" to cloud`);
      setShareDialogTripId(target.id);
    }
  };

  const handleSelectTrip = (trip: Trip) => {
    if (trip.id !== undefined) {
      navigateWithTransition(() => flushSync(() => navigate(`/trips/${trip.id}`)), false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
          role="status"
          aria-label="Loading trips"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      {trips.length === 0 ? (
        <EL05Card className="mt-2 max-w-[540px] w-full mx-auto border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-4 py-10 px-6">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in srgb, var(--accent) 84%, #fff), var(--accent))',
              color: 'var(--on-accent)',
              boxShadow: '0 10px 28px color-mix(in srgb, var(--accent) 40%, transparent)',
            }}
          >
            <Compass size={34} strokeWidth={2} />
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <h2 className="large-title text-[var(--ct)]">No trips yet</h2>
            <p className="max-w-[360px] text-[14px] font-medium text-[var(--ct2)] leading-relaxed">
              Plan your next getaway with day-by-day itineraries, offline maps, and multi-currency budgets.
            </p>
          </div>
          <div className="mt-1 flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full max-w-[380px]">
            <EL01Button
              variant="primary"
              fullWidth
              startIcon={<Plus size={18} strokeWidth={2} />}
              onClick={handleOpenCreate}
            >
              Plan a trip
            </EL01Button>

            <EL01Button
              variant="glass"
              fullWidth
              startIcon={<FolderOpen size={17} strokeWidth={2} />}
              onClick={() => navigate('/settings/backup')}
            >
              Restore JSON
            </EL01Button>
          </div>

          <button
            type="button"
            onClick={handleLoadSamples}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--accent)] hover:underline px-3 min-h-[44px] bg-transparent border-0 cursor-pointer disabled:opacity-50"
          >
            <Sparkles size={14} strokeWidth={2} />
            <span>{seeding ? 'Loading sample trips...' : 'or load sample trips'}</span>
          </button>
        </EL05Card>
      ) : (
        <>
          {/* Tablet & Desktop: 3 Top Stat Tiles (EL-06) */}
          <div className="hidden min-[700px]:grid min-[700px]:grid-cols-3 gap-4">
            <EL06StatTile
              label="Upcoming"
              value={portfolioStats.upcomingCount}
              subtitle={portfolioStats.nextTripName}
              icon={<Compass size={18} strokeWidth={2} />}
            />
            <EL06StatTile
              label="Total budget"
              prefix={portfolioStats.budgetParts.currencyLabel}
              value={portfolioStats.budgetParts.numberText}
              fitToWidth
              subtitle={
                portfolioStats.hasConvertedTrips
                  ? `In ${defaultCurrency} · ${trips.length} ${trips.length === 1 ? 'trip' : 'trips'}`
                  : `Across ${trips.length} ${trips.length === 1 ? 'trip' : 'trips'}`
              }
              icon={<Wallet size={18} strokeWidth={2} />}
            />
            <EL06StatTile
              label="Spent so far"
              prefix={portfolioStats.spentParts.currencyLabel}
              value={portfolioStats.spentParts.numberText}
              fitToWidth
              subtitle={`${portfolioStats.pct}% of total budget`}
              icon={<TrendingUp size={18} strokeWidth={2} />}
            />
          </div>

          {/* Filter Chips (EL-02) + Phone Search Button (EL-08) */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2.5">
              <div
                role="group"
                aria-label="Filter trips by date"
                className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-3 -my-3 px-2 -mx-2 min-w-0"
              >
                {DATE_FILTER_OPTIONS.map((option) => (
                  <EL02Chip
                    key={option.value}
                    label={option.label}
                    ariaLabel={`${option.label} trips`}
                    selected={dateFilter === option.value}
                    glass={dateFilter !== option.value}
                    onClick={() => setDateFilter(option.value)}
                  />
                ))}
              </div>

              <div className="min-[700px]:hidden shrink-0 relative z-10">
                <EL08IconButton
                  variant={searchOpen || normalizedQuery ? 'tinted' : 'glass'}
                  aria-label={searchOpen ? 'Close search' : 'Search trips'}
                  aria-expanded={searchOpen}
                  onClick={() => {
                    if (searchOpen) {
                      setSearchOpen(false);
                      setSearchQuery('');
                    } else {
                      setSearchOpen(true);
                    }
                  }}
                >
                  {searchOpen ? (
                    <X size={18} strokeWidth={2} />
                  ) : (
                    <Search size={18} strokeWidth={2} />
                  )}
                </EL08IconButton>
              </div>
            </div>

            {searchOpen && (
              <div className="min-[700px]:hidden">
                <EL03Input
                  ref={searchInputRef}
                  variant="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search trip by name or destination..."
                  aria-label="Search trips by name or destination"
                  leadingIcon={<Search size={16} strokeWidth={2} />}
                  trailingElement={
                    searchQuery ? (
                      <button
                        type="button"
                        aria-label="Clear search query"
                        onClick={() => {
                          setSearchQuery('');
                          searchInputRef.current?.focus();
                        }}
                        className="touch-target-44 inline-flex items-center justify-center w-8 h-8 -mr-1.5 rounded-full bg-transparent border-0 text-[var(--ct2)] hover:text-[var(--ct)] cursor-pointer"
                      >
                        <X size={15} strokeWidth={2} />
                      </button>
                    ) : null
                  }
                />
              </div>
            )}
          </div>

          {/* Count Label */}
          <div className="flex items-center justify-between px-1">
            <span className="caption font-bold uppercase tracking-wide">
              {filteredTrips.length} {filteredTrips.length === 1 ? 'Trip' : 'Trips'}
            </span>
          </div>

          {/* Trip Cards Grid or Empty Filter Card */}
          {filteredTrips.length === 0 ? (
            <EL05Card className="border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3 py-8">
              <h3 className="label text-[var(--ct)]">
                {normalizedQuery
                  ? `No trips matching "${searchQuery.trim()}"`
                  : dateFilter === 'completed'
                    ? 'No completed trips yet'
                    : 'No upcoming trips'}
              </h3>
              <p className="max-w-[320px] text-[14px] text-[var(--ct2)]">
                {normalizedQuery
                  ? 'Try a different trip name or destination, or switch date filters.'
                  : dateFilter === 'completed'
                    ? 'Trips whose end date has passed will appear here.'
                    : 'Trips starting today or in the future will appear here.'}
              </p>
              <div className="mt-1 flex items-center gap-2.5">
                {normalizedQuery && (
                  <EL01Button
                    variant="glass"
                    size="sm"
                    onClick={() => setSearchQuery('')}
                  >
                    Clear Search
                  </EL01Button>
                )}
                {dateFilter !== 'all' && (
                  <EL01Button
                    variant="tinted"
                    size="sm"
                    onClick={() => setDateFilter('all')}
                  >
                    Show All Trips
                  </EL01Button>
                )}
              </div>
            </EL05Card>
          ) : (
            <div className="grid grid-cols-1 min-[700px]:grid-cols-2 min-[1101px]:grid-cols-3 gap-4 min-[1101px]:gap-5 items-stretch">
              {filteredTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  placeCount={trip.id !== undefined ? placeCountByTripId.get(trip.id) ?? 0 : 0}
                  onSelect={handleSelectTrip}
                  onEdit={handleOpenEdit}
                  onDelete={handleDeleteTrip}
                  onShare={handleShareTrip}
                  onManageMembers={(t) => {
                    if (t.id !== undefined) {
                      navigateWithTransition(
                        () => flushSync(() => navigate(`/trips/${t.id}/members`)),
                        false
                      );
                    }
                  }}
                />
              ))}

              {/* Tablet & Desktop: Dashed "Plan a new trip" tile */}
              <button
                type="button"
                onClick={handleOpenCreate}
                style={{ borderRadius: 'var(--r-card)', borderColor: 'var(--divider)' }}
                className="hidden min-[700px]:flex flex-col items-center justify-center gap-3 min-h-[268px] border-2 border-dashed p-5 text-center bg-transparent cursor-pointer transition-all duration-150 hover:bg-[var(--surface)] active:scale-[0.98]"
              >
                <span
                  className="inline-flex items-center justify-center w-12 h-12 rounded-full"
                  style={{
                    backgroundColor: 'var(--surface)',
                    color: 'var(--accent)',
                  }}
                >
                  <Plus size={22} strokeWidth={2} />
                </span>
                <div>
                  <div className="text-[16px] font-bold text-[var(--ct)]">
                    Plan a new trip
                  </div>
                  <div className="caption mt-0.5">
                    Add destination, dates &amp; budget
                  </div>
                </div>
              </button>
            </div>
          )}
        </>
      )}

      {/* Floating Action Button (EL-08) */}
      <div className="fab-slot">
        <EL08Fab
          aria-label="New Trip"
          title="New Trip"
          icon={<Plus size={24} strokeWidth={2} />}
          onClick={handleOpenCreate}
        />
      </div>

      <TripFormDialog
        open={dialogOpen}
        initialTrip={editingTrip}
        onClose={() => {
          setDialogOpen(false);
          setEditingTrip(null);
        }}
        onSave={handleSaveTrip}
      />

      {/* Sign In to Share Dialog (EL-15) */}
      <EL15GlassDialog
        open={Boolean(shareSignInTrip)}
        onClose={() => setShareSignInTrip(null)}
        title="Sign in to Share Trip"
        subtitle="Upload this local trip to Firestore so you can collaborate and sync across devices."
        footer={
          <>
            <EL01Button
              variant="glass"
              onClick={() => setShareSignInTrip(null)}
              disabled={signingIn || syncing}
            >
              Cancel
            </EL01Button>
            <EL01Button
              variant="primary"
              loading={signingIn || syncing}
              startIcon={<Share2 size={16} strokeWidth={2} />}
              onClick={() => void handleConfirmSignInAndShare()}
            >
              Sign in with Google
            </EL01Button>
          </>
        }
      >
        <p className="text-[14px] text-[var(--ct2)] leading-relaxed py-2">
          <strong className="text-[var(--ct)]">{shareSignInTrip?.name}</strong> is currently stored
          only on this device. Sign in with Google to migrate and share it in the cloud.
        </p>
      </EL15GlassDialog>

      {/* Delete Undo Toast (EL-16) */}
      <EL16Toast
        open={Boolean(deletedSnapshot)}
        onClose={() => setDeletedSnapshot(null)}
        autoHideDuration={5000}
        icon={<Trash2 size={18} strokeWidth={2} />}
        message={deletedSnapshot ? `Deleted "${deletedSnapshot.trip.name}"` : ''}
        action={
          <EL01Button variant="tinted" size="sm" onClick={handleUndoDelete}>
            Undo
          </EL01Button>
        }
      />

      <ShareTripDialog
        open={Boolean(shareDialogTrip)}
        trip={shareDialogTrip}
        onClose={() => setShareDialogTripId(null)}
        onNotify={(msg) => setShareToast(msg)}
      />

      <EL16Toast
        open={Boolean(shareToast)}
        onClose={() => setShareToast(null)}
        autoHideDuration={3500}
        icon={<Cloud size={18} strokeWidth={2} />}
        message={shareToast ?? ''}
      />
    </div>
  );
};
