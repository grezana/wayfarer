import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Collapse,
  Fab,
  IconButton,
  InputBase,
  Snackbar,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LuggageIcon from '@mui/icons-material/Luggage';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  db,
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
import { TripCard } from './TripCard';
import { TripFormDialog } from './TripFormDialog';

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
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const navigate = useNavigate();
  const { user, authReady } = useAuth();
  const { trips, isLoading, addTrip, updateTrip, deleteTrip } = useTrips();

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
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
      {trips.length === 0 ? (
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
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '20px',
                bgcolor: alpha(theme.palette.primary.main, 0.14),
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 0.5,
              }}
            >
              <LuggageIcon sx={{ fontSize: 32 }} />
            </Box>
            <Typography variant="h6" fontWeight={700}>
              No trips yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320 }}>
              Start planning your next getaway with day-by-day itineraries, offline maps, and expense tracking.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ mt: 1 }}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleOpenCreate}
              >
                Create First Trip
              </Button>
              <Button
                variant="outlined"
                startIcon={<AutoAwesomeIcon />}
                onClick={handleLoadSamples}
                disabled={seeding}
              >
                Load Sample Trips
              </Button>
            </Stack>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={1} alignItems="center">
            <ToggleButtonGroup
              value={dateFilter}
              exclusive
              fullWidth
              onChange={(_, next: TripDateFilter | null) => {
                if (next) setDateFilter(next);
              }}
              aria-label="Filter trips by date"
              sx={{
                flex: 1,
                minWidth: 0,
                background: theme.glass.pillTrackBg,
                backdropFilter: theme.glass.menuBackdrop,
                WebkitBackdropFilter: theme.glass.menuBackdrop,
                p: 0.5,
                borderRadius: 999,
                border: theme.glass.border,
                boxShadow: theme.glass.shadow,
                '& .MuiToggleButton-root': {
                  border: '1px solid transparent',
                  borderRadius: '999px !important',
                  py: 0.85,
                  px: 1,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  color: 'text.primary',
                  whiteSpace: 'nowrap',
                  transition:
                    'background 0.18s ease, color 0.16s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                  '&.Mui-selected': {
                    background: theme.glass.pillActiveBg,
                    color: theme.glass.pillActiveColor,
                    fontWeight: 700,
                    borderColor: alpha(theme.palette.primary.main, isLight ? 0.22 : 0.34),
                    boxShadow: theme.glass.pillActiveShadow,
                    '&:hover': {
                      background: theme.glass.pillActiveBg,
                    },
                  },
                },
              }}
            >
              <ToggleButton value="upcoming" aria-label="Upcoming trips">
                Upcoming
              </ToggleButton>
              <ToggleButton value="completed" aria-label="Completed trips">
                Completed
              </ToggleButton>
              <ToggleButton value="all" aria-label="All trips">
                All
              </ToggleButton>
            </ToggleButtonGroup>

            <Tooltip title={searchOpen ? 'Close search' : 'Search trips'}>
              <IconButton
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
                sx={{
                  width: 46,
                  height: 46,
                  minWidth: 46,
                  minHeight: 46,
                  borderRadius: '50%',
                  flexShrink: 0,
                  color: searchOpen || normalizedQuery ? 'primary.main' : 'text.primary',
                  background:
                    searchOpen || normalizedQuery
                      ? theme.glass.pillActiveBg
                      : theme.glass.controlBg,
                  backdropFilter: theme.glass.menuBackdrop,
                  WebkitBackdropFilter: theme.glass.menuBackdrop,
                  border:
                    searchOpen || normalizedQuery
                      ? `1px solid ${alpha(theme.palette.primary.main, 0.42)}`
                      : theme.glass.border,
                  boxShadow:
                    searchOpen || normalizedQuery
                      ? theme.glass.pillActiveShadow
                      : theme.glass.shadow,
                  transition: 'transform 0.16s ease, background 0.2s ease, border-color 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.04)',
                    background:
                      searchOpen || normalizedQuery
                        ? theme.glass.pillActiveBg
                        : isLight
                          ? 'rgba(255, 255, 255, 0.92)'
                          : 'rgba(38, 48, 62, 0.8)',
                  },
                  '&:active': {
                    transform: 'scale(0.94)',
                  },
                }}
              >
                {searchOpen ? (
                  <CloseRoundedIcon sx={{ fontSize: 20 }} />
                ) : (
                  <SearchRoundedIcon sx={{ fontSize: 20 }} />
                )}
              </IconButton>
            </Tooltip>
          </Stack>

          <Collapse in={searchOpen} unmountOnExit>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.75,
                py: 0.7,
                borderRadius: 999,
                background: theme.glass.controlBg,
                backdropFilter: theme.glass.menuBackdrop,
                WebkitBackdropFilter: theme.glass.menuBackdrop,
                border: theme.glass.border,
                boxShadow: theme.glass.shadow,
              }}
            >
              <SearchRoundedIcon
                sx={{
                  fontSize: 20,
                  color: normalizedQuery ? 'primary.main' : 'text.secondary',
                  flexShrink: 0,
                }}
              />
              <InputBase
                inputRef={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search trip by name or destination..."
                inputProps={{ 'aria-label': 'Search trips by name or destination' }}
                sx={{
                  flex: 1,
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  '& input::placeholder': {
                    opacity: 0.72,
                  },
                }}
              />
              {searchQuery && (
                <IconButton
                  size="small"
                  aria-label="Clear search query"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  sx={{ p: 0.4, color: 'text.secondary' }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 17 }} />
                </IconButton>
              )}
            </Box>
          </Collapse>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 0.5 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              sx={{ letterSpacing: '0.07em', fontSize: '0.72rem' }}
            >
              {filteredTrips.length} {filteredTrips.length === 1 ? 'TRIP' : 'TRIPS'}
            </Typography>
          </Box>

          {filteredTrips.length === 0 ? (
            <Card
              sx={{
                borderStyle: 'dashed',
                borderWidth: 1.5,
                borderColor: alpha(theme.palette.primary.main, 0.24),
              }}
            >
              <CardContent
                sx={{
                  p: 3.5,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 1.25,
                }}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  {normalizedQuery
                    ? `No trips matching "${searchQuery.trim()}"`
                    : dateFilter === 'completed'
                      ? 'No completed trips yet'
                      : 'No upcoming trips'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300 }}>
                  {normalizedQuery
                    ? 'Try a different trip name or destination, or switch date filters.'
                    : dateFilter === 'completed'
                      ? 'Trips whose end date has passed will appear here.'
                      : 'Trips starting today or in the future will appear here.'}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                  {normalizedQuery && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setSearchQuery('')}
                    >
                      Clear Search
                    </Button>
                  )}
                  {dateFilter !== 'all' && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setDateFilter('all')}
                    >
                      Show All Trips
                    </Button>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: 'repeat(3, minmax(0, 1fr))',
                },
                gap: 2,
                alignItems: 'stretch',
              }}
            >
              {filteredTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onSelect={handleSelectTrip}
                  onEdit={handleOpenEdit}
                  onDelete={handleDeleteTrip}
                />
              ))}
            </Box>
          )}
        </Stack>
      )}

      <Tooltip title="New Trip" placement="left">
        <Fab
          aria-label="New Trip"
          onClick={handleOpenCreate}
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

      <TripFormDialog
        open={dialogOpen}
        initialTrip={editingTrip}
        onClose={() => setDialogOpen(false)}
        onSave={handleSaveTrip}
      />

      <Snackbar
        open={Boolean(deletedSnapshot)}
        autoHideDuration={5000}
        onClose={(_, reason) => {
          if (reason === 'clickaway') return;
          setDeletedSnapshot(null);
        }}
        message={
          deletedSnapshot
            ? `Deleted "${deletedSnapshot.trip.name}"`
            : ''
        }
        action={
          <Button color="primary" size="small" onClick={handleUndoDelete}>
            Undo
          </Button>
        }
        sx={{
          bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 28 },
        }}
      />
    </Box>
  );
};
