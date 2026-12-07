import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import ExploreIcon from '@mui/icons-material/Explore';
import FormatListBulletedRoundedIcon from '@mui/icons-material/FormatListBulletedRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import GpsFixedRoundedIcon from '@mui/icons-material/GpsFixedRounded';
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

function getPlaceSubtitle(place: Place): string {
  if (place.flightDetails) {
    const { airline, flightNumber, from, to } = place.flightDetails;
    const codeStr = [airline, flightNumber].filter(Boolean).join(' ');
    const routeStr = from && to ? `${from} → ${to}` : '';
    const combined = [codeStr, routeStr].filter(Boolean).join(' · ');
    if (combined) return combined;
  }
  if (place.transitDetails) {
    const { mode, from, to } = place.transitDetails;
    const stationStr = from && to ? `${from} → ${to}` : '';
    const combined = [mode, stationStr].filter(Boolean).join(' · ');
    if (combined) return combined;
  }
  if (place.lodgingDetails?.checkInDate) {
    return `Check-in ${place.lodgingDetails.checkInDate}`;
  }
  if (place.notes) {
    const firstLine = place.notes.split('\n').map((l) => l.trim()).find(Boolean);
    if (firstLine) return firstLine;
  }
  return getCategoryMeta(place.category).label;
}

interface MapCameraControllerProps {
  places: Place[];
  selectedPlace: Place | null;
  recenterNonce: number;
  onMapInstance: (map: google.maps.Map | null) => void;
}

const MapCameraController: React.FC<MapCameraControllerProps> = ({
  places,
  selectedPlace,
  recenterNonce,
  onMapInstance,
}) => {
  const map = useMap();
  const coreLib = useMapsLibrary('core');

  useEffect(() => {
    onMapInstance(map ?? null);
    return () => onMapInstance(null);
  }, [map, onMapInstance]);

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
    map.fitBounds(bounds, 52);
  }, [map, coreLib, places, selectedPlace, recenterNonce]);

  return null;
};

interface GoogleMapViewProps {
  filteredPlaces: Place[];
  polylinePath: google.maps.LatLngLiteral[];
  selectedDay: number | 'all';
  selectedPlaceId: number | null;
  selectedPlace: Place | null;
  onSelectPlace: (placeId: number | null) => void;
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
  const isLight = theme.palette.mode === 'light';
  const status = useApiLoadingStatus();
  const mapRef = useRef<google.maps.Map | null>(null);
  const [recenterNonce, setRecenterNonce] = useState(0);

  const handleMapInstance = useCallback((instance: google.maps.Map | null) => {
    mapRef.current = instance;
  }, []);

  const handleZoomIn = () => {
    const map = mapRef.current;
    if (!map) return;
    const currentZoom = map.getZoom() ?? 12;
    map.setZoom(Math.min(20, currentZoom + 1));
  };

  const handleRecenter = () => {
    onSelectPlace(null);
    setRecenterNonce((n) => n + 1);
  };

  const dottedIcons = useMemo(() => {
    if (typeof google === 'undefined' || !google.maps?.SymbolPath) {
      return undefined;
    }
    return [
      {
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillOpacity: 1,
          fillColor: theme.palette.primary.main,
          strokeOpacity: 0,
          scale: 3.3,
        },
        offset: '0',
        repeat: '14px',
      },
    ];
  }, [theme.palette.primary.main]);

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
          minHeight: 340,
          p: 3,
        }}
      >
        <Alert severity="warning" sx={{ maxWidth: 420, borderRadius: '18px' }}>
          Unable to load Google Maps. Please check your network connection or API key quota.
        </Alert>
      </Box>
    );
  }

  const showFloatingNamePills = filteredPlaces.length <= 7;

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minHeight: 340,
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
        disableDefaultUI
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={false}
        zoomControl={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%', minHeight: 340 }}
      >
        <MapCameraController
          places={filteredPlaces}
          selectedPlace={selectedPlace}
          recenterNonce={recenterNonce}
          onMapInstance={handleMapInstance}
        />

        {polylinePath.length > 1 && selectedDay !== 0 && (
          <Polyline
            path={polylinePath}
            strokeColor={theme.palette.primary.main}
            strokeOpacity={dottedIcons ? 0 : 0.85}
            strokeWeight={dottedIcons ? 0 : 4}
            icons={dottedIcons}
          />
        )}

        {filteredPlaces.map((place, index) => {
          const isSelected =
            place.id !== undefined && place.id === selectedPlaceId;
          const pinSize = isSelected ? 34 : 30;
          const showLabel = showFloatingNamePills || isSelected;

          return (
            <AdvancedMarker
              key={place.id ?? `${place.name}-${index}`}
              position={{ lat: place.lat, lng: place.lng }}
              title={place.name}
              clickable
              zIndex={isSelected ? 100 : index + 1}
              anchorLeft={`-${pinSize / 2}px`}
              anchorTop={`-${pinSize / 2}px`}
              onClick={() => {
                if (place.id !== undefined) {
                  onSelectPlace(place.id);
                }
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  width: pinSize,
                  height: pinSize,
                  cursor: 'pointer',
                }}
              >
                <Box
                  sx={{
                    width: pinSize,
                    height: pinSize,
                    borderRadius: '50%',
                    bgcolor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    border: isSelected
                      ? `2.5px solid ${isLight ? '#FFFFFF' : '#F8FAFC'}`
                      : `2px solid ${alpha('#FFFFFF', isLight ? 0.96 : 0.85)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: theme.typography.fontFamily,
                    fontWeight: 800,
                    fontSize: isSelected ? '14px' : '12.5px',
                    transition: 'transform 0.16s ease, box-shadow 0.16s ease',
                    boxShadow: isSelected
                      ? `0 0 0 4px ${alpha(theme.palette.primary.main, 0.34)}, 0 6px 16px rgba(0,0,0,0.34)`
                      : '0 4px 12px rgba(0,0,0,0.28)',
                  }}
                >
                  {index + 1}
                </Box>

                {showLabel && (
                  <Box
                    sx={{
                      position: 'absolute',
                      left: 'calc(100% + 7px)',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      px: 1.15,
                      py: 0.38,
                      maxWidth: 146,
                      borderRadius: 999,
                      pointerEvents: 'auto',
                      background: isLight
                        ? 'rgba(255, 255, 255, 0.88)'
                        : 'rgba(15, 19, 28, 0.84)',
                      backdropFilter: 'blur(16px) saturate(185%)',
                      WebkitBackdropFilter: 'blur(16px) saturate(185%)',
                      border: isSelected
                        ? `1.5px solid ${theme.palette.primary.main}`
                        : isLight
                          ? '1px solid rgba(255, 255, 255, 0.94)'
                          : '1px solid rgba(255, 255, 255, 0.18)',
                      boxShadow: isLight
                        ? '0 6px 18px rgba(15, 23, 42, 0.12)'
                        : '0 6px 18px rgba(0, 0, 0, 0.45)',
                    }}
                  >
                    <Typography
                      noWrap
                      sx={{
                        fontFamily: theme.typography.fontFamily,
                        fontSize: '0.70rem',
                        fontWeight: isSelected ? 700 : 600,
                        lineHeight: 1.25,
                        color: isLight ? '#111318' : '#F8FAFC',
                      }}
                    >
                      {place.name}
                    </Typography>
                  </Box>
                )}
              </Box>
            </AdvancedMarker>
          );
        })}
      </GoogleMap>

      {/* Bottom-right floating liquid-glass Zoom In & Recenter controls */}
      <Stack
        spacing={1}
        sx={{
          position: 'absolute',
          bottom: 14,
          right: 14,
          zIndex: 5,
        }}
      >
        <Tooltip title="Zoom in" placement="left">
          <IconButton
            onClick={handleZoomIn}
            aria-label="Zoom in"
            sx={{
              width: 42,
              height: 42,
              minWidth: 42,
              minHeight: 42,
              borderRadius: '50%',
              color: 'text.primary',
              background: isLight
                ? 'rgba(255, 255, 255, 0.84)'
                : 'rgba(22, 27, 38, 0.72)',
              backdropFilter: 'blur(22px) saturate(190%)',
              WebkitBackdropFilter: 'blur(22px) saturate(190%)',
              border: isLight
                ? '1px solid rgba(255, 255, 255, 0.94)'
                : '1px solid rgba(255, 255, 255, 0.20)',
              boxShadow: isLight
                ? '0 8px 22px rgba(15, 23, 42, 0.12), inset 0 1.5px 0 rgba(255, 255, 255, 0.95)'
                : '0 8px 24px rgba(0, 0, 0, 0.48), inset 0 1.5px 0 rgba(255, 255, 255, 0.22)',
              '&:hover': {
                background: isLight
                  ? 'rgba(255, 255, 255, 0.95)'
                  : 'rgba(32, 39, 54, 0.84)',
              },
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Tooltip>

        <Tooltip title="Recenter route" placement="left">
          <IconButton
            onClick={handleRecenter}
            aria-label="Recenter route"
            sx={{
              width: 42,
              height: 42,
              minWidth: 42,
              minHeight: 42,
              borderRadius: '50%',
              color: 'text.primary',
              background: isLight
                ? 'rgba(255, 255, 255, 0.84)'
                : 'rgba(22, 27, 38, 0.72)',
              backdropFilter: 'blur(22px) saturate(190%)',
              WebkitBackdropFilter: 'blur(22px) saturate(190%)',
              border: isLight
                ? '1px solid rgba(255, 255, 255, 0.94)'
                : '1px solid rgba(255, 255, 255, 0.20)',
              boxShadow: isLight
                ? '0 8px 22px rgba(15, 23, 42, 0.12), inset 0 1.5px 0 rgba(255, 255, 255, 0.95)'
                : '0 8px 24px rgba(0, 0, 0, 0.48), inset 0 1.5px 0 rgba(255, 255, 255, 0.22)',
              '&:hover': {
                background: isLight
                  ? 'rgba(255, 255, 255, 0.95)'
                  : 'rgba(32, 39, 54, 0.84)',
              },
            }}
          >
            <GpsFixedRoundedIcon sx={{ fontSize: 19 }} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
};

export const MapPage: React.FC = () => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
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

  const routeHeaderTitle = useMemo(() => {
    if (selectedDay === 'all') return 'ALL DAYS ROUTE';
    if (selectedDay === 0) return 'SAVED IDEAS';
    return `DAY ${selectedDay} ROUTE`;
  }, [selectedDay]);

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
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        flex: 1,
        minWidth: 0,
        width: '100%',
      }}
    >
      {/* Top Unboxed Active Trip Pill & Stops Button */}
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
            backdropFilter: theme.glass.menuBackdrop,
            WebkitBackdropFilter: theme.glass.menuBackdrop,
            border: theme.glass.border,
            boxShadow: theme.glass.shadow,
          }}
        >
          <Typography
            component="label"
            htmlFor="map-active-trip-select"
            variant="caption"
            color="text.secondary"
            fontWeight={500}
            sx={{ fontSize: '0.68rem', lineHeight: 1.15 }}
          >
            Active Trip
          </Typography>
          <Select
            id="map-active-trip-select"
            variant="standard"
            disableUnderline
            value={activeTripId ?? ''}
            onChange={(e) => {
              const nextId = e.target.value;
              setSearchParams({ tripId: String(nextId) });
              setSelectedPlaceId(null);
            }}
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
                {trip.name}
              </MenuItem>
            ))}
          </Select>
        </Box>

        <Button
          startIcon={<FormatListBulletedRoundedIcon sx={{ fontSize: 18 }} />}
          onClick={() => navigate(`/trips/${activeTrip.id}`)}
          sx={{
            flexShrink: 0,
            px: { xs: 2, sm: 2.5 },
            borderRadius: 999,
            color: 'text.primary',
            fontWeight: 600,
            fontSize: '0.86rem',
            whiteSpace: 'nowrap',
            background: theme.glass.controlBg,
            backdropFilter: theme.glass.menuBackdrop,
            WebkitBackdropFilter: theme.glass.menuBackdrop,
            border: theme.glass.border,
            boxShadow: theme.glass.shadow,
            '&:hover': {
              background: isLight
                ? 'rgba(255, 255, 255, 0.94)'
                : 'rgba(255, 255, 255, 0.10)',
            },
          }}
        >
          Stops
        </Button>
      </Stack>

      {/* Unified Liquid-Glass Day Selector Pill Strip */}
      <Box
        sx={{
          borderRadius: '22px',
          p: 0.55,
          background: theme.glass.cardBg,
          backdropFilter: theme.glass.backdrop,
          WebkitBackdropFilter: theme.glass.backdrop,
          border: theme.glass.border,
          boxShadow: theme.glass.shadow,
        }}
      >
        <Box
          role="tablist"
          aria-label="Select itinerary day"
          sx={{
            display: 'flex',
            alignItems: 'stretch',
            gap: 0.5,
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
            const isSelected = selectedDay === dayNum;
            const dateLabel = getDateForTripDay(activeTrip.startDate, dayNum);
            return (
              <Box
                key={dayNum}
                component="button"
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedDay(dayNum);
                  setSelectedPlaceId(null);
                }}
                sx={{
                  flex: '1 0 auto',
                  minWidth: 74,
                  px: 1.1,
                  py: 0.7,
                  borderRadius: '17px',
                  border: '1.5px solid',
                  borderColor: isSelected
                    ? theme.palette.primary.main
                    : 'transparent',
                  background: isSelected ? theme.glass.pillActiveBg : 'transparent',
                  boxShadow: isSelected ? theme.glass.pillActiveShadow : 'none',
                  cursor: 'pointer',
                  outline: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  transition: 'all 0.16s ease',
                  WebkitTapHighlightColor: 'transparent',
                  '&:hover': {
                    background: isSelected
                      ? theme.glass.pillActiveBg
                      : theme.glass.wellBg,
                  },
                  '&:focus-visible': {
                    boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.55)}`,
                  },
                }}
              >
                <Typography
                  sx={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    lineHeight: 1.25,
                    color: isSelected ? 'primary.main' : 'text.primary',
                  }}
                >
                  Day {dayNum}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.66rem',
                    fontWeight: isSelected ? 600 : 500,
                    lineHeight: 1.2,
                    color: isSelected ? 'primary.main' : 'text.secondary',
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {dateLabel}
                </Typography>
              </Box>
            );
          })}

          <Box
            component="button"
            type="button"
            role="tab"
            aria-selected={selectedDay === 'all'}
            onClick={() => {
              setSelectedDay('all');
              setSelectedPlaceId(null);
            }}
            sx={{
              flex: '0 0 auto',
              minWidth: 68,
              px: 1.1,
              py: 0.7,
              borderRadius: '17px',
              border: '1.5px solid',
              borderColor:
                selectedDay === 'all' ? theme.palette.primary.main : 'transparent',
              background:
                selectedDay === 'all' ? theme.glass.pillActiveBg : 'transparent',
              boxShadow:
                selectedDay === 'all' ? theme.glass.pillActiveShadow : 'none',
              cursor: 'pointer',
              outline: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              transition: 'all 0.16s ease',
              WebkitTapHighlightColor: 'transparent',
              '&:hover': {
                background:
                  selectedDay === 'all'
                    ? theme.glass.pillActiveBg
                    : theme.glass.wellBg,
              },
            }}
          >
            <Typography
              sx={{
                fontSize: '0.78rem',
                fontWeight: 700,
                lineHeight: 1.25,
                color: selectedDay === 'all' ? 'primary.main' : 'text.primary',
              }}
            >
              All
            </Typography>
            <Typography
              sx={{
                fontSize: '0.66rem',
                fontWeight: selectedDay === 'all' ? 600 : 500,
                lineHeight: 1.2,
                color: selectedDay === 'all' ? 'primary.main' : 'text.secondary',
              }}
            >
              Full trip
            </Typography>
          </Box>

          <Box
            component="button"
            type="button"
            role="tab"
            aria-selected={selectedDay === 0}
            onClick={() => {
              setSelectedDay(0);
              setSelectedPlaceId(null);
            }}
            sx={{
              flex: '0 0 auto',
              minWidth: 66,
              px: 1.1,
              py: 0.7,
              borderRadius: '17px',
              border: '1.5px solid',
              borderColor:
                selectedDay === 0 ? theme.palette.primary.main : 'transparent',
              background:
                selectedDay === 0 ? theme.glass.pillActiveBg : 'transparent',
              boxShadow:
                selectedDay === 0 ? theme.glass.pillActiveShadow : 'none',
              cursor: 'pointer',
              outline: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              transition: 'all 0.16s ease',
              WebkitTapHighlightColor: 'transparent',
              '&:hover': {
                background:
                  selectedDay === 0
                    ? theme.glass.pillActiveBg
                    : theme.glass.wellBg,
              },
            }}
          >
            <Typography
              sx={{
                fontSize: '0.78rem',
                fontWeight: 700,
                lineHeight: 1.25,
                color: selectedDay === 0 ? 'primary.main' : 'text.primary',
              }}
            >
              Ideas
            </Typography>
            <Typography
              sx={{
                fontSize: '0.66rem',
                fontWeight: selectedDay === 0 ? 600 : 500,
                lineHeight: 1.2,
                color: selectedDay === 0 ? 'primary.main' : 'text.secondary',
              }}
            >
              Saved
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Responsive Map + Route Summary Card Layout */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 360px' },
          gap: 1.75,
          flex: 1,
          alignItems: 'stretch',
          minWidth: 0,
        }}
      >
        {/* Interactive Hero Map Card */}
        <Card
          sx={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: '28px',
            height: { xs: 350, sm: 410, md: 'calc(100dvh - 290px)' },
            minHeight: 340,
          }}
        >
          {placesLoading || isMapsChecking ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%',
                minHeight: 340,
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
                minHeight: 340,
                p: 3,
              }}
            >
              <Alert severity="info" sx={{ maxWidth: 440, borderRadius: '18px' }}>
                Google Maps API key is not configured. Set <code>GOOGLE_MAPS_API_KEY</code>{' '}
                (server runtime secret) or <code>VITE_GOOGLE_MAPS_API_KEY</code> to display
                the interactive map.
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
        </Card>

        {/* Bottom / Side Day Route Summary Card */}
        <Card
          sx={{
            borderRadius: '26px',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: { md: 'calc(100dvh - 290px)' },
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              px: 2.25,
              pt: 2,
              pb: 1.25,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              sx={{ fontSize: '0.72rem', letterSpacing: '0.07em' }}
            >
              {routeHeaderTitle}
            </Typography>

            <Box
              sx={{
                px: 1.35,
                py: 0.3,
                borderRadius: 999,
                border: `1.5px solid ${theme.palette.primary.main}`,
                backgroundColor: alpha(
                  theme.palette.primary.main,
                  isLight ? 0.06 : 0.12
                ),
                color: 'primary.main',
                fontSize: '0.72rem',
                fontWeight: 700,
                lineHeight: 1.3,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {filteredPlaces.length} {filteredPlaces.length === 1 ? 'stop' : 'stops'}
            </Box>
          </Box>

          {filteredPlaces.length === 0 ? (
            <Box sx={{ px: 2.25, pb: 2.5, pt: 0.5, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.82rem' }}>
                {selectedDay === 'all'
                  ? 'No mapped stops in this trip yet.'
                  : selectedDay === 0
                    ? 'No mapped places in Saved Ideas yet.'
                    : `No mapped stops on Day ${selectedDay} yet.`}
              </Typography>
            </Box>
          ) : (
            <Stack
              spacing={0.5}
              sx={{
                px: 1.25,
                pb: 1.75,
                overflowY: 'auto',
                flex: 1,
              }}
            >
              {filteredPlaces.map((place, index) => {
                const isSelected =
                  place.id !== undefined && place.id === selectedPlaceId;
                const subtitle = getPlaceSubtitle(place);
                const rightMeta = place.time || getCategoryMeta(place.category).label;

                return (
                  <Box
                    key={place.id ?? `${place.name}-${index}`}
                    component="button"
                    type="button"
                    onClick={() => {
                      if (place.id !== undefined) {
                        setSelectedPlaceId(place.id);
                      }
                    }}
                    sx={{
                      width: '100%',
                      textAlign: 'left',
                      px: 1,
                      py: 0.9,
                      borderRadius: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      border: '1px solid',
                      borderColor: isSelected
                        ? alpha(theme.palette.primary.main, 0.38)
                        : 'transparent',
                      background: isSelected
                        ? theme.glass.pillActiveBg
                        : 'transparent',
                      boxShadow: isSelected ? theme.glass.pillActiveShadow : 'none',
                      transition: 'background 0.16s ease, border-color 0.16s ease',
                      outline: 'none',
                      '&:hover': {
                        background: isSelected
                          ? theme.glass.pillActiveBg
                          : theme.glass.wellBg,
                      },
                      '&:focus-visible': {
                        boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.5)}`,
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        fontSize: '0.82rem',
                        fontWeight: 800,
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
                        color="text.primary"
                        noWrap
                        sx={{ fontSize: '0.90rem', lineHeight: 1.3 }}
                      >
                        {place.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        noWrap
                        display="block"
                        sx={{ fontSize: '0.75rem', lineHeight: 1.25 }}
                      >
                        {subtitle}
                      </Typography>
                    </Box>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={600}
                      sx={{
                        flexShrink: 0,
                        fontSize: '0.78rem',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {rightMeta}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Card>
      </Box>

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
