import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import ExploreIcon from '@mui/icons-material/Explore';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { useExpenses, usePlaces, useTrips, type Place } from '../../db';
import { getTripDurationDays } from '../trips/tripCovers';
import { getCategoryMeta, getDateForTripDay } from './placeCategories';
import { createNumberedPinIcon, hasValidCoordinates } from './mapMarkers';
import { PlaceDetailSheet } from './PlaceDetailSheet';

const DEFAULT_CENTER: [number, number] = [1.3521, 103.8198];

interface MapBoundsUpdaterProps {
  places: Place[];
  selectedPlace: Place | null;
}

const MapBoundsUpdater: React.FC<MapBoundsUpdaterProps> = ({ places, selectedPlace }) => {
  const map = useMap();

  useEffect(() => {
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 80);
    return () => window.clearTimeout(resizeTimer);
  }, [map]);

  useEffect(() => {
    if (selectedPlace && hasValidCoordinates(selectedPlace)) {
      map.flyTo([selectedPlace.lat, selectedPlace.lng], Math.max(map.getZoom(), 15), {
        duration: 0.45,
      });
      return;
    }

    if (places.length === 0) return;

    if (places.length === 1) {
      map.setView([places[0].lat, places[0].lng], 14, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 15, animate: true });
  }, [places, selectedPlace, map]);

  return null;
};

export const MapPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { trips, isLoading: tripsLoading } = useTrips();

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

  const { places, isLoading: placesLoading } = usePlaces(activeTripId);
  const { expenses } = useExpenses(activeTripId);

  const [selectedDay, setSelectedDay] = useState<number | 'all'>(1);
  const [selectedPlaceId, setSelectedPlaceId] = useState<number | null>(null);

  const totalDays = useMemo(() => {
    if (!activeTrip) return 1;
    return getTripDurationDays(activeTrip.startDate, activeTrip.endDate);
  }, [activeTrip]);

  useEffect(() => {
    setSelectedPlaceId(null);
    if (typeof selectedDay === 'number' && selectedDay > totalDays) {
      setSelectedDay(1);
    }
  }, [activeTripId, totalDays, selectedDay]);

  const filteredPlaces = useMemo(() => {
    const valid = places.filter(hasValidCoordinates);
    if (selectedDay === 'all') {
      return valid
        .filter((p) => p.day >= 1)
        .sort((a, b) => (a.day !== b.day ? a.day - b.day : a.order - b.order));
    }
    return valid
      .filter((p) => p.day === selectedDay)
      .sort((a, b) => a.order - b.order);
  }, [places, selectedDay]);

  const polylinePositions = useMemo<[number, number][]>(
    () => filteredPlaces.map((p) => [p.lat, p.lng]),
    [filteredPlaces]
  );

  const selectedPlaceIndex = useMemo(
    () => filteredPlaces.findIndex((p) => p.id === selectedPlaceId),
    [filteredPlaces, selectedPlaceId]
  );

  const selectedPlace =
    selectedPlaceIndex >= 0 ? filteredPlaces[selectedPlaceIndex] : null;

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
          <ExploreIcon sx={{ fontSize: 36, color: 'primary.main' }} />
          <Typography variant="h6" fontWeight={700}>
            No trips to map yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 270 }}>
            Create a trip and add stops to visualize your daily walking and transit routes.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/trips')} sx={{ mt: 1 }}>
            Go to Trips
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '360px minmax(0, 1fr)' },
        gap: 2,
        flex: 1,
        alignItems: 'stretch',
      }}
    >
      <Stack spacing={1.5} sx={{ minWidth: 0 }}>
        <Card sx={{ overflow: 'hidden' }}>
          <Box sx={{ p: 1.75, pb: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                select
                size="small"
                label="Active Trip"
                value={activeTripId ?? ''}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSearchParams({ tripId: String(nextId) });
                  setSelectedPlaceId(null);
                }}
                fullWidth
              >
                {trips.map((trip) => (
                  <MenuItem key={trip.id} value={trip.id}>
                    {trip.name} ({trip.destination})
                  </MenuItem>
                ))}
              </TextField>

              <Button
                size="small"
                variant="outlined"
                startIcon={<FormatListNumberedIcon />}
                onClick={() => navigate(`/trips/${activeTrip.id}`)}
                sx={{ flexShrink: 0, height: 40, px: 1.75 }}
              >
                Stops
              </Button>
            </Stack>
          </Box>

          <Tabs
            value={selectedDay}
            onChange={(_, val: number | 'all') => {
              setSelectedDay(val);
              setSelectedPlaceId(null);
            }}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              px: 1,
              borderTop: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                minHeight: 46,
                py: 0.75,
              },
            }}
          >
            {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
              const count = places.filter(
                (p) => p.day === dayNum && hasValidCoordinates(p)
              ).length;
              return (
                <Tab
                  key={dayNum}
                  value={dayNum}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <span>Day {dayNum}</span>
                      {count > 0 && (
                        <Chip
                          size="small"
                          label={count}
                          sx={{ height: 18, fontSize: '0.68rem', fontWeight: 700 }}
                        />
                      )}
                    </Box>
                  }
                />
              );
            })}
            <Tab value="all" label="All Days" />
            <Tab value={0} label="Ideas" />
          </Tabs>
        </Card>

        {/* Desktop clickable stops list */}
        <Card
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            flex: 1,
            maxHeight: 'calc(100dvh - 330px)',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              {filteredPlaces.length} MAPPED {filteredPlaces.length === 1 ? 'STOP' : 'STOPS'}
            </Typography>
          </Box>
          {filteredPlaces.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No mapped coordinates for this day yet. Places searched via OpenStreetMap appear here automatically.
              </Typography>
            </Box>
          ) : (
            <Stack
              spacing={0.75}
              sx={{ p: 1.25, overflowY: 'auto', flex: 1 }}
            >
              {filteredPlaces.map((place, index) => {
                const meta = getCategoryMeta(place.category);
                const isSelected = place.id !== undefined && place.id === selectedPlaceId;
                return (
                  <Box
                    key={place.id ?? `${place.name}-${index}`}
                    onClick={() => {
                      if (place.id !== undefined) setSelectedPlaceId(place.id);
                    }}
                    sx={{
                      p: 1.25,
                      borderRadius: '14px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      bgcolor: isSelected
                        ? alpha(theme.palette.primary.main, 0.12)
                        : 'background.default',
                      border: '1px solid',
                      borderColor: isSelected ? 'primary.main' : 'transparent',
                      transition: 'background-color 0.15s ease, border-color 0.15s ease',
                      '&:hover': {
                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        bgcolor: meta.color,
                        color: '#FFFFFF',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {index + 1}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {place.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        {meta.label}
                        {place.time ? ` · ${place.time}` : ''}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Card>
      </Stack>

      <Card
        sx={{
          flex: 1,
          minHeight: { xs: 420, md: 'calc(100dvh - 190px)' },
          position: 'relative',
          overflow: 'hidden',
          '& .leaflet-container': {
            width: '100%',
            height: '100%',
            minHeight: { xs: 420, md: 'calc(100dvh - 190px)' },
            zIndex: 1,
            fontFamily: theme.typography.fontFamily,
          },
          '& .wayfarer-numbered-pin': {
            background: 'transparent',
            border: 'none',
          },
        }}
      >
        {placesLoading ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              minHeight: 420,
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={12}
            zoomControl={false}
            style={{ width: '100%', height: '100%', minHeight: 420 }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapBoundsUpdater
              places={filteredPlaces}
              selectedPlace={selectedPlace}
            />

            {polylinePositions.length > 1 && selectedDay !== 0 && (
              <Polyline
                positions={polylinePositions}
                pathOptions={{
                  color: theme.palette.primary.main,
                  weight: 4,
                  opacity: 0.85,
                  dashArray: '8, 8',
                }}
              />
            )}

            {filteredPlaces.map((place, index) => (
              <Marker
                key={place.id ?? `${place.name}-${index}`}
                position={[place.lat, place.lng]}
                icon={createNumberedPinIcon(
                  index,
                  place,
                  place.id !== undefined && place.id === selectedPlaceId
                )}
                eventHandlers={{
                  click: () => {
                    if (place.id !== undefined) {
                      setSelectedPlaceId(place.id);
                    }
                  },
                }}
              />
            ))}
          </MapContainer>
        )}

        <Box
          sx={{
            position: 'absolute',
            bottom: 14,
            left: 14,
            right: 14,
            zIndex: 500,
            pointerEvents: 'none',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Chip
            label={
              filteredPlaces.length === 0
                ? selectedDay === 'all'
                  ? 'No mapped stops in this trip yet'
                  : selectedDay === 0
                    ? 'No mapped places in Saved Ideas'
                    : `No mapped stops on Day ${selectedDay} (${getDateForTripDay(
                        activeTrip.startDate,
                        selectedDay
                      )})`
                : `${filteredPlaces.length} ${
                    filteredPlaces.length === 1 ? 'stop' : 'stops'
                  } · Tap a pin for details`
            }
            sx={{
              bgcolor: alpha(theme.palette.background.paper, 0.9),
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(0,0,0,0.16)',
            }}
          />
        </Box>
      </Card>

      <PlaceDetailSheet
        place={selectedPlace}
        linkedExpense={
          selectedPlace?.id !== undefined
            ? expenses.find((e) => e.placeId === selectedPlace.id)
            : undefined
        }
        stopIndex={selectedPlaceIndex}
        tripStartDate={activeTrip.startDate}
        onClose={() => setSelectedPlaceId(null)}
        onOpenItinerary={(id) => navigate(`/trips/${id}`)}
      />
    </Box>
  );
};
