import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Snackbar } from '@mui/material';
import {
  Compass,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  db,
  useAllExpenses,
  useTrips,
  type ChecklistItem,
  type Expense,
  type NewTrip,
  type Place,
  type Trip,
} from '../../db';
import { seedSampleTrips, seedSampleTripsCloud, seedSampleTripsIfEmpty } from '../../db/demoData';
import { useAuth } from '../../firebase/AuthContext';
import { firestoreDb } from '../../firebase/config';
import { writeTripBundleCloud } from '../../firebase/syncService';
import { convertToTripCurrency } from '../expenses/expenseCategories';
import {
  GlassButton,
  GlassCard,
  GlassFab,
  GlassIconButton,
  GlassInput,
  GlassSegmentedControl,
  GlassStatTile,
} from '../../components/glass';
import { TripCard } from './TripCard';
import { TripFormDialog } from './TripFormDialog';
import { formatCurrency } from './tripCovers';

interface DeletedTripSnapshot {
  trip: Trip;
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
}

type TripDateFilter = 'upcoming' | 'completed' | 'all';

function getTodayLocalISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const TripsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, authReady } = useAuth();
  const { trips, isLoading, addTrip, updateTrip, deleteTrip } = useTrips();
  const { expenses: allExpenses } = useAllExpenses(trips);

  const [dateFilter, setDateFilter] = useState<TripDateFilter>('upcoming');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [deletedSnapshot, setDeletedSnapshot] = useState<DeletedTripSnapshot | null>(null);
  const [seeding, setSeeding] = useState(false);

  const todayISO = getTodayLocalISO();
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

    const primaryCurrency = upcomingList[0]?.currency || trips[0]?.currency || 'SGD';
    const tripById = new Map<number, Trip>();
    trips.forEach((t) => {
      if (t.id !== undefined) tripById.set(t.id, t);
    });

    const totalBudget = trips.reduce((sum, t) => sum + (Number(t.budget) || 0), 0);
    const totalSpent = allExpenses.reduce((sum, exp) => {
      const parentTrip = tripById.get(exp.tripId);
      if (!parentTrip) return sum + (Number(exp.amount) || 0);
      return sum + convertToTripCurrency(exp.amount, exp.currency, parentTrip);
    }, 0);

    const uniqueCurrencies = new Set(trips.map((t) => t.currency).filter(Boolean));
    const hasMixedCurrencies = uniqueCurrencies.size > 1;
    const pct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

    return {
      upcomingCount: upcomingList.length,
      nextTripName: upcomingList[0]?.name ?? 'No upcoming dates',
      primaryCurrency,
      totalBudget,
      totalSpent,
      hasMixedCurrencies,
      pct,
    };
  }, [trips, allExpenses, todayISO]);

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
      if (user) {
        await seedSampleTripsCloud(user.uid);
      } else {
        await seedSampleTrips();
      }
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

    let places: Place[] = [];
    let expenses: Expense[] = [];
    let checklistItems: ChecklistItem[] = [];

    if (user) {
      const tid = String(tripId);
      const [pSnap, eSnap, cSnap] = await Promise.all([
        getDocs(
          query(
            collection(firestoreDb, 'users', user.uid, 'trips', tid, 'places'),
            where('ownerId', '==', user.uid)
          )
        ),
        getDocs(
          query(
            collection(firestoreDb, 'users', user.uid, 'trips', tid, 'expenses'),
            where('ownerId', '==', user.uid)
          )
        ),
        getDocs(
          query(
            collection(firestoreDb, 'users', user.uid, 'trips', tid, 'checklistItems'),
            where('ownerId', '==', user.uid)
          )
        ),
      ]);

      places = pSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: Number(data.id ?? d.id),
          tripId: Number(data.tripId ?? tid),
          day: data.day,
          order: data.order,
          name: data.name,
          lat: data.lat,
          lng: data.lng,
          notes: data.notes,
          time: data.time,
          category: data.category,
          status: data.status,
          flightDetails: data.flightDetails,
          lodgingDetails: data.lodgingDetails,
          transitDetails: data.transitDetails,
        };
      });

      expenses = eSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: Number(data.id ?? d.id),
          tripId: Number(data.tripId ?? tid),
          amount: data.amount,
          currency: data.currency,
          category: data.category,
          date: data.date,
          note: data.note,
          placeId: data.placeId,
          paidBy: data.paidBy,
        };
      });

      checklistItems = cSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: Number(data.id ?? d.id),
          tripId: Number(data.tripId ?? tid),
          text: data.text,
          completed: Boolean(data.completed),
          category: data.category,
          order: data.order,
        };
      });
    } else {
      [places, expenses, checklistItems] = await Promise.all([
        db.places.where('tripId').equals(tripId).toArray(),
        db.expenses.where('tripId').equals(tripId).toArray(),
        db.checklistItems.where('tripId').equals(tripId).toArray(),
      ]);
    }

    await deleteTrip(tripId);
    setDeletedSnapshot({ trip, places, expenses, checklistItems });
  };

  const handleUndoDelete = async () => {
    if (!deletedSnapshot) return;
    const { trip, places, expenses, checklistItems } = deletedSnapshot;

    if (user) {
      await writeTripBundleCloud(user.uid, trip, places, expenses, checklistItems, false);
    } else {
      await db.transaction(
        'rw',
        [db.trips, db.places, db.expenses, db.checklistItems],
        async () => {
          await db.trips.put(trip);
          if (places.length > 0) await db.places.bulkPut(places);
          if (expenses.length > 0) await db.expenses.bulkPut(expenses);
          if (checklistItems.length > 0) await db.checklistItems.bulkPut(checklistItems);
        }
      );
    }

    setDeletedSnapshot(null);
  };

  const handleSelectTrip = (trip: Trip) => {
    if (trip.id !== undefined) {
      navigate(`/trips/${trip.id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--tm-accent)] border-t-transparent"
          role="status"
          aria-label="Loading trips"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      {trips.length === 0 ? (
        <GlassCard className="mt-2 border-dashed border-2 border-[var(--tm-accent-tint-border)] p-8 text-center flex flex-col items-center gap-3.5">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center shadow-sm"
            style={{
              backgroundColor: 'var(--tm-accent)',
              color: 'var(--tm-on-accent)',
            }}
          >
            <Compass size={30} strokeWidth={2} />
          </div>
          <h2
            className="text-[22px] font-extrabold text-[var(--tm-text)] tracking-[-0.02em]"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            No trips yet
          </h2>
          <p className="max-w-[340px] text-[14px] font-medium text-[var(--tm-text-secondary)]">
            Start planning your next getaway with day-by-day itineraries, offline maps, and expense tracking.
          </p>
          <div className="mt-1 flex flex-col items-center gap-2.5">
            <GlassButton
              variant="primary"
              startIcon={<Plus size={18} strokeWidth={2} />}
              onClick={handleOpenCreate}
            >
              Plan a trip
            </GlassButton>

            <button
              type="button"
              onClick={() => navigate('/settings/backup')}
              className="text-[13px] font-semibold text-[var(--tm-accent)] hover:underline px-3 py-1.5 min-h-[44px] inline-flex items-center cursor-pointer"
            >
              or restore from a JSON backup
            </button>

            <GlassButton
              variant="glass"
              size="sm"
              startIcon={<Sparkles size={15} strokeWidth={2} />}
              onClick={handleLoadSamples}
              loading={seeding}
            >
              Load Sample Trips
            </GlassButton>
          </div>
        </GlassCard>
      ) : (
        <>
          {/* Tablet & Desktop: 3 Top Stat Tiles */}
          <div className="hidden min-[700px]:grid min-[700px]:grid-cols-3 gap-4">
            <GlassStatTile
              label="Upcoming"
              value={portfolioStats.upcomingCount}
              subtitle={portfolioStats.nextTripName}
              icon={<Compass size={18} strokeWidth={2} />}
            />
            <GlassStatTile
              label="Total budget"
              value={formatCurrency(
                portfolioStats.totalBudget,
                portfolioStats.primaryCurrency
              )}
              subtitle={
                portfolioStats.hasMixedCurrencies
                  ? `Across ${trips.length} trips (mixed)`
                  : `Across ${trips.length} ${trips.length === 1 ? 'trip' : 'trips'}`
              }
              icon={<Wallet size={18} strokeWidth={2} />}
            />
            <GlassStatTile
              label="Spent so far"
              value={formatCurrency(
                portfolioStats.totalSpent,
                portfolioStats.primaryCurrency
              )}
              subtitle={`${portfolioStats.pct}% of total budget`}
              icon={<TrendingUp size={18} strokeWidth={2} />}
            />
          </div>

          {/* Filter Row + Phone Search Button */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex-1 min-w-0 min-[700px]:max-w-[420px]">
                <GlassSegmentedControl
                  ariaLabel="Filter trips by date"
                  value={dateFilter}
                  onChange={setDateFilter}
                  options={[
                    { value: 'upcoming', label: 'Upcoming', ariaLabel: 'Upcoming trips' },
                    { value: 'completed', label: 'Completed', ariaLabel: 'Completed trips' },
                    { value: 'all', label: 'All', ariaLabel: 'All trips' },
                  ]}
                />
              </div>

              <div className="min-[700px]:hidden shrink-0">
                <GlassIconButton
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
                    <X size={19} strokeWidth={2} />
                  ) : (
                    <Search size={19} strokeWidth={2} />
                  )}
                </GlassIconButton>
              </div>
            </div>

            {searchOpen && (
              <div className="min-[700px]:hidden">
                <GlassInput
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search trip by name or destination..."
                  aria-label="Search trips by name or destination"
                  leadingIcon={<Search size={18} strokeWidth={2} />}
                  trailingElement={
                    searchQuery ? (
                      <button
                        type="button"
                        aria-label="Clear search query"
                        onClick={() => {
                          setSearchQuery('');
                          searchInputRef.current?.focus();
                        }}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[var(--tm-text-secondary)] hover:text-[var(--tm-text)] cursor-pointer"
                      >
                        <X size={16} strokeWidth={2} />
                      </button>
                    ) : null
                  }
                />
              </div>
            )}
          </div>

          {/* Count Label */}
          <div className="flex items-center justify-between px-1">
            <span className="tm-label text-[var(--tm-text-secondary)]">
              {filteredTrips.length} {filteredTrips.length === 1 ? 'TRIP' : 'TRIPS'}
            </span>
          </div>

          {/* Trip Cards Grid or Empty Filter Card */}
          {filteredTrips.length === 0 ? (
            <GlassCard className="border-dashed border-2 border-[var(--tm-accent-tint-border)] p-8 text-center flex flex-col items-center gap-3">
              <h3 className="text-[17px] font-bold text-[var(--tm-text)]">
                {normalizedQuery
                  ? `No trips matching "${searchQuery.trim()}"`
                  : dateFilter === 'completed'
                    ? 'No completed trips yet'
                    : 'No upcoming trips'}
              </h3>
              <p className="max-w-[320px] text-[14px] font-medium text-[var(--tm-text-secondary)]">
                {normalizedQuery
                  ? 'Try a different trip name or destination, or switch date filters.'
                  : dateFilter === 'completed'
                    ? 'Trips whose end date has passed will appear here.'
                    : 'Trips starting today or in the future will appear here.'}
              </p>
              <div className="mt-1 flex items-center gap-2.5">
                {normalizedQuery && (
                  <GlassButton
                    variant="glass"
                    size="sm"
                    onClick={() => setSearchQuery('')}
                  >
                    Clear Search
                  </GlassButton>
                )}
                {dateFilter !== 'all' && (
                  <GlassButton
                    variant="tinted"
                    size="sm"
                    onClick={() => setDateFilter('all')}
                  >
                    Show All Trips
                  </GlassButton>
                )}
              </div>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 min-[700px]:grid-cols-2 min-[1101px]:grid-cols-3 gap-4 min-[1101px]:gap-5 items-stretch">
              {filteredTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onSelect={handleSelectTrip}
                  onEdit={handleOpenEdit}
                  onDelete={handleDeleteTrip}
                />
              ))}

              {/* Tablet & Desktop: Dashed "Plan a new trip" tile */}
              <button
                type="button"
                onClick={handleOpenCreate}
                className="hidden min-[700px]:flex flex-col items-center justify-center gap-3 min-h-[218px] rounded-[32px] border-2 border-dashed border-[var(--tm-accent-tint-border)] p-6 text-center cursor-pointer transition-all duration-200 hover:bg-[var(--tm-accent-tint)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]"
              >
                <span
                  className="inline-flex items-center justify-center w-12 h-12 rounded-full"
                  style={{
                    backgroundColor: 'var(--tm-accent-tint)',
                    color: 'var(--tm-accent)',
                    border: '1px solid var(--tm-accent-tint-border)',
                  }}
                >
                  <Plus size={22} strokeWidth={2} />
                </span>
                <div>
                  <div className="text-[16px] font-bold text-[var(--tm-text)]">
                    Plan a new trip
                  </div>
                  <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] mt-0.5">
                    Add destination, dates &amp; budget
                  </div>
                </div>
              </button>
            </div>
          )}
        </>
      )}

      {/* Floating Action Button (Phone bottom-right above tab bar, also accessible on desktop/tablet) */}
      <div className="fixed bottom-[calc(108px+env(safe-area-inset-bottom))] right-[20px] min-[700px]:bottom-7 min-[700px]:right-8 z-30">
        <GlassFab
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

      <Snackbar
        open={Boolean(deletedSnapshot)}
        autoHideDuration={5000}
        onClose={(_, reason) => {
          if (reason === 'clickaway') return;
          setDeletedSnapshot(null);
        }}
        sx={{
          bottom: { xs: 'calc(108px + env(safe-area-inset-bottom))', md: 28 },
        }}
      >
        <Alert
          severity="info"
          icon={false}
          action={
            <Button color="primary" size="small" onClick={handleUndoDelete}>
              Undo
            </Button>
          }
          sx={{ borderRadius: '18px' }}
        >
          {deletedSnapshot ? `Deleted "${deletedSnapshot.trip.name}"` : ''}
        </Alert>
      </Snackbar>
    </div>
  );
};
