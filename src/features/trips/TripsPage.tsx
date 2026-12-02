import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Fab,
  Snackbar,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LuggageIcon from '@mui/icons-material/Luggage';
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

export const TripsPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, authReady } = useAuth();
  const { trips, isLoading, addTrip, updateTrip, deleteTrip } = useTrips();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [deletedSnapshot, setDeletedSnapshot] = useState<DeletedTripSnapshot | null>(null);
  const [seeding, setSeeding] = useState(false);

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
            borderColor: 'divider',
            bgcolor: alpha(theme.palette.primary.main, 0.03),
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
                borderRadius: '18px',
                bgcolor: 'primary.light',
                color: theme.palette.mode === 'light' ? '#002020' : '#6FF7F6',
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
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 0.5 }}>
            <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
              {trips.length} {trips.length === 1 ? 'TRIP' : 'TRIPS'}
            </Typography>
          </Box>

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
            {trips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                onSelect={handleSelectTrip}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteTrip}
              />
            ))}
          </Box>
        </Stack>
      )}

      <Fab
        variant="extended"
        aria-label="New Trip"
        onClick={handleOpenCreate}
        sx={{
          position: 'fixed',
          bottom: { xs: 'calc(92px + env(safe-area-inset-bottom))', md: 28 },
          right: { xs: 20, md: 32 },
          zIndex: theme.zIndex.speedDial,
        }}
      >
        <AddIcon sx={{ mr: 1 }} />
        New Trip
      </Fab>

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
          bottom: { xs: 'calc(92px + env(safe-area-inset-bottom))', md: 28 },
        }}
      />
    </Box>
  );
};
