import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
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
  APILoadingStatus,
  AdvancedMarker,
  ColorScheme,
  Map as GoogleMap,
  Polyline,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { useExpenses, usePlaces, useTrips, type Place } from '../../db';
import { useGoogleMapsStatus } from '../../maps/mapsConfig';
import { getTripDurationDays } from '../trips/tripCovers';
import { getCategoryMeta, getDateForTripDay } from './placeCategories';
import { hasValidCoordinates } from './mapMarkers';
import { PlaceDetailSheet } from './PlaceDetailSheet';

const DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: 1.3521, lng: 103.8198 };

interface MapCameraControllerProps {
  places: Place[];
  selectedPlace: Place | null;
}

const MapCameraController: React.FC<MapCameraControllerProps> = ({
  places,
  selectedPlace,
}) => {
  const map = useMap();
  const coreLib = useMapsLibrary('core');

  useEffect(() => {
    if (!map) return;

    if (selectedPlace && hasValidCoordinates(selectedPlace)) {
      map.panTo({ lat: selectedPlace.lat, lng: selectedPlace.lng });
      const zoom = map.getZoom() ?? 12;
      if (zoom < 15) {
        map.setZoom(15);
      }
      return;
    }

    if (places.length === 0) return;

    if (places.length === 1) {
      map.panTo({ lat: places[0].lat, lng: places[0].lng });
      map.setZoom(14);
      return;
    }

    if (!coreLib) return;
    const bounds = new coreLib.LatLngBounds();
    for (const place of places) {
      bounds.extend({ lat: place.lat, lng: place.lng });
    }
    map.fitBounds(bounds, 48);
  }, [map, coreLib, places, selectedPlace]);

  return null;
};

interface GoogleMapViewProps {
  filteredPlaces: Place[];
  polylinePath: google.maps.LatLngLiteral[];
  selectedDay: number | 'all';
  selectedPlaceId: number | null;
  selectedPlace: Place | null;
  onSelectPlace: (placeId: number) => void;
}

const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  filteredPlaces,
  polylinePath,
  selectedDay,
  selectedPlaceId,
  selectedPlace,
  onSelectPlace,
}) => {
  const theme = useTheme();
  const status = useApiLoadingStatus();

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          minHeight: { xs: 420, md: 'calc(100dvh - 190px)' },
          p: 3,
        }}
      >
        <Alert severity="warning" sx={{ maxWidth: 420, borderRadius: '14px' }}>
          Unable to load Google Maps. Please check your network connection or API key quota.
        </Alert>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minHeight: { xs: 420, md: 'calc(100dvh - 190px)' },
        position: 'relative',
      }}
    >
      <GoogleMap
        key={theme.palette.mode}
        mapId="DEMO_MAP_ID"
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={12}
        colorScheme={
          theme.palette.mode === 'dark' ? ColorScheme.DARK : ColorScheme.LIGHT
        }
        gestureHandling="greedy"
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%', minHeight: 420 }}
      >
        <MapCameraController places={filteredPlaces} selectedPlace={selectedPlace} />

        {polylinePath.length > 1 && selectedDay !== 0 && (
          <Polyline
            path={polylinePath}
            strokeColor={theme.palette.primary.main}
            strokeOpacity={0.85}
            strokeWeight={4}
          />
        )}

        {filteredPlaces.map((place, index) => {
          const meta = getCategoryMeta(place.category);
          const isSelected =
            place.id !== undefined && place.id === selectedPlaceId;
          const size = isSelected ? 38 : 30;

          return (
            <AdvancedMarker
              key={place.id ?? `${place.name}-${index}`}
              position={{ lat: place.lat, lng: place.lng }}
              title={place.name}
              clickable
              zIndex={isSelected ? 100 : index + 1}
              anchorLeft="-50%"
              anchorTop="-50%"
              onClick={() => {
                if (place.id !== undefined) {
                  onSelectPlace(place.id);
                }
              }}
            >
              <Box
                sx={{
                  width: size,
                  height: size,
                  borderRadius: '50%',
                  bgcolor: meta.color,
                  color: '#FFFFFF',
                  border: '2.5px solid #FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: theme.typography.fontFamily,
                  fontWeight: 700,
                  fontSize: isSelected ? '15px' : '13px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: isSelected
                    ? `0 0 0 4px ${alpha(theme.palette.primary.main, 0.34)}, 0 4px 12px rgba(0,0,0,0.35)`
                    : '0 2px 8px rgba(0,0,0,0.32)',
                }}
              >
                {index + 1}
              </Box>
            </AdvancedMarker>
          );
        })}
      </GoogleMap>
    </Box>
  );
};

export const MapPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isConfigured: isMapsConfigured, isChecking: isMapsChecking } =
    useGoogleMapsStatus();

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

  const polylinePath = useMemo<google.maps.LatLngLiteral[]>(
    () => filteredPlaces.map((p) => ({ lat: p.lat, lng: p.lng })),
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
        <Card sx={{ overflow: 'hidden', borderRadius: '24px' }}>
          <Box sx={{ p: 1.75, pb: 1.25 }}>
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
            TabIndicatorProps={{ style: { display: 'none' } }}
            sx={{
              px: 1,
              py: 0.65,
              borderTop: 1,
              borderColor: 'divider',
              minHeight: 42,
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                minHeight: 34,
                py: 0.5,
                px: 1.35,
                mr: 0.5,
                borderRadius: 999,
                border: '1px solid transparent',
                '&.Mui-selected': {
                  bgcolor: theme.glass.pillActiveBg,
                  color: theme.glass.pillActiveColor,
                  borderColor: alpha(theme.palette.primary.main, 0.35),
                  fontWeight: 700,
                },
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
                          sx={{
                            height: 17,
                            fontSize: '0.67rem',
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                          }}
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
            borderRadius: '24px',
          }}
        >
          <Box sx={{ px: 1.5, py: 0.875, borderBottom: 1, borderColor: 'divider' }}>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              sx={{ fontSize: '0.68rem', letterSpacing: '0.04em', lineHeight: 1.2, display: 'block' }}
            >
              {filteredPlaces.length} MAPPED {filteredPlaces.length === 1 ? 'STOP' : 'STOPS'}
            </Typography>
          </Box>
          {filteredPlaces.length === 0 ? (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.78rem', lineHeight: 1.4 }}>
                No mapped coordinates for this day yet. Places searched via Google Maps appear here automatically.
              </Typography>
            </Box>
          ) : (
            <Stack
              spacing={0.5}
              sx={{ p: 0.75, overflowY: 'auto', flex: 1 }}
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
                      px: 1,
                      py: 0.75,
                      borderRadius: '12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      bgcolor: isSelected
                        ? alpha(theme.palette.primary.main, 0.14)
                        : theme.glass.wellBg,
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
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        bgcolor: meta.color,
                        color: '#FFFFFF',
                        fontSize: '0.7rem',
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
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        noWrap
                        sx={{ fontSize: '0.8125rem', lineHeight: 1.25 }}
                      >
                        {place.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        noWrap
                        display="block"
                        sx={{ fontSize: '0.6875rem', lineHeight: 1.2 }}
                      >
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
          borderRadius: '26px',
        }}
      >
        {placesLoading || isMapsChecking ? (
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
        ) : !isMapsConfigured ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              minHeight: { xs: 420, md: 'calc(100dvh - 190px)' },
              p: 3,
            }}
          >
            <Alert severity="info" sx={{ maxWidth: 440, borderRadius: '14px' }}>
              Google Maps API key is not configured. Set <code>GOOGLE_MAPS_API_KEY</code> (server runtime secret) or <code>VITE_GOOGLE_MAPS_API_KEY</code> to display the interactive map.
            </Alert>
          </Box>
        ) : (
          <GoogleMapView
            filteredPlaces={filteredPlaces}
            polylinePath={polylinePath}
            selectedDay={selectedDay}
            selectedPlaceId={selectedPlaceId}
            selectedPlace={selectedPlace}
            onSelectPlace={setSelectedPlaceId}
          />
        )}

        <Box
          sx={{
            position: 'absolute',
            bottom: 14,
            left: 14,
            right: 14,
            zIndex: 5,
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
              background: theme.glass.controlBg,
              backdropFilter: theme.glass.backdrop,
              WebkitBackdropFilter: theme.glass.backdrop,
              border: theme.glass.border,
              color: 'text.primary',
              fontWeight: 600,
              boxShadow: theme.glass.shadow,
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
