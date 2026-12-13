import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Compass, Eye, List, LocateFixed, Plus } from 'lucide-react';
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
import {
  canEditTrip,
  canViewTripBudget,
  useExpenses,
  usePlaces,
  useTrips,
  type Place,
} from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import { formatLastEditedBy } from '../../components/collab/collabFormatters';
import { useGoogleMapsStatus } from '../../maps/mapsConfig';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import { resolveAccentTokens } from '../../theme/tokens';
import {
  EL01Button,
  EL02Chip,
  EL05Card,
  EL08IconButton,
  EL14IconTile,
  GlassSelect,
} from '../../components/glass';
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
    map.fitBounds(bounds, 56);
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
  const { resolvedMode, materialYouEnabled, systemAccentHex, accentPaletteId } =
    useThemePreference();
  const accentTokens = useMemo(
    () =>
      resolveAccentTokens(
        resolvedMode,
        materialYouEnabled,
        systemAccentHex,
        accentPaletteId
      ),
    [resolvedMode, materialYouEnabled, systemAccentHex, accentPaletteId]
  );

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
          fillColor: accentTokens.primaryMain,
          strokeOpacity: 0,
          scale: 3.3,
        },
        offset: '0',
        repeat: '14px',
      },
    ];
  }, [accentTokens.primaryMain]);

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="flex h-full min-h-[340px] items-center justify-center p-6">
        <div
          role="alert"
          style={{ borderRadius: 'var(--r-tile)' }}
          className="glass max-w-[420px] p-5 flex items-start gap-3"
        >
          <EL14IconTile
            style={{
              backgroundColor: 'color-mix(in srgb, var(--warn) 18%, transparent)',
              color: 'var(--warn)',
            }}
          >
            <AlertTriangle size={20} strokeWidth={2} />
          </EL14IconTile>
          <div className="text-[14px] text-[var(--t)] leading-relaxed">
            Unable to load Google Maps. Please check your network connection or API key quota.
          </div>
        </div>
      </div>
    );
  }

  const showFloatingNamePills = filteredPlaces.length <= 7;

  return (
    <div className="relative h-full w-full min-h-[340px]">
      <GoogleMap
        key={resolvedMode}
        mapId="DEMO_MAP_ID"
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={12}
        colorScheme={resolvedMode === 'dark' ? ColorScheme.DARK : ColorScheme.LIGHT}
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
            strokeColor={accentTokens.primaryMain}
            strokeOpacity={dottedIcons ? 0 : 0.85}
            strokeWeight={dottedIcons ? 0 : 4}
            icons={dottedIcons}
          />
        )}

        {filteredPlaces.map((place, index) => {
          const isSelected = place.id !== undefined && place.id === selectedPlaceId;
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
              <div
                className="relative cursor-pointer"
                style={{ width: pinSize, height: pinSize }}
              >
                <div
                  className="flex items-center justify-center rounded-full font-extrabold tabular-nums transition-transform duration-150"
                  style={{
                    width: pinSize,
                    height: pinSize,
                    backgroundColor: 'var(--a)',
                    color: 'var(--on-a)',
                    border: isSelected ? '2.5px solid var(--t)' : '2px solid var(--glass-b)',
                    fontFamily: 'var(--font)',
                    fontSize: isSelected ? '14px' : '12px',
                    boxShadow: isSelected
                      ? '0 0 0 4px var(--tint), var(--shadow)'
                      : 'var(--shadow)',
                  }}
                >
                  {index + 1}
                </div>

                {showLabel && (
                  <div
                    className="glass pointer-events-auto absolute top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 max-w-[148px]"
                    style={{
                      left: 'calc(100% + 7px)',
                      borderColor: isSelected ? 'var(--a)' : 'var(--glass-b)',
                    }}
                  >
                    <div
                      className="truncate text-[11px] leading-tight text-[var(--t)]"
                      style={{
                        fontFamily: 'var(--font)',
                        fontWeight: isSelected ? 700 : 600,
                      }}
                    >
                      {place.name}
                    </div>
                  </div>
                )}
              </div>
            </AdvancedMarker>
          );
        })}
      </GoogleMap>

      {/* Bottom-right floating liquid-glass Zoom In & Locate controls (EL-08) */}
      <div className="absolute bottom-3.5 right-3.5 z-10 flex flex-col gap-2">
        <EL08IconButton
          variant="glass"
          aria-label="Zoom in"
          title="Zoom in"
          onClick={handleZoomIn}
        >
          <Plus size={20} strokeWidth={2} />
        </EL08IconButton>

        <EL08IconButton
          variant="glass"
          aria-label="Recenter route"
          title="Recenter route"
          onClick={handleRecenter}
        >
          <LocateFixed size={19} strokeWidth={2} />
        </EL08IconButton>
      </div>
    </div>
  );
};

/**
 * SCR-03 Map
 * Uses tripmate-theme.css classes/tokens and EL-01, EL-02, EL-05, EL-08, EL-13, EL-14, EL-15.
 */
export const MapPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isConfigured: isMapsConfigured, isChecking: isMapsChecking } =
    useGoogleMapsStatus();

  const { user } = useAuth();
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

  const canEdit = canEditTrip(activeTrip, user?.uid);
  const canViewBudget = canViewTripBudget(activeTrip, user?.uid);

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

  const selectedPlaceEditorUids = useMemo(
    () => (selectedPlace?.updatedBy ? [selectedPlace.updatedBy] : []),
    [selectedPlace?.updatedBy]
  );
  const selectedPlaceProfiles = useMemberProfiles(selectedPlaceEditorUids);

  const routeHeaderTitle = useMemo(() => {
    if (selectedDay === 'all') return 'ALL DAYS ROUTE';
    if (selectedDay === 0) return 'SAVED IDEAS';
    return `DAY ${selectedDay} ROUTE`;
  }, [selectedDay]);

  if (tripsLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--a)] border-t-transparent"
          role="status"
          aria-label="Loading map"
        />
      </div>
    );
  }

  if (trips.length === 0 || !activeTrip) {
    return (
      <EL05Card
        style={{ borderColor: 'var(--glass-b)' }}
        className="mt-2 border-dashed border-2 text-center flex flex-col items-center gap-3"
      >
        <EL14IconTile>
          <Compass size={22} strokeWidth={2} />
        </EL14IconTile>
        <h2 className="section text-[var(--t)]">No trips to map yet</h2>
        <p className="max-w-[280px] text-[14px] text-[var(--t2)]">
          Create a trip and add stops to visualize your daily walking and transit routes.
        </p>
        <EL01Button variant="primary" onClick={() => navigate('/trips')}>
          Go to Trips
        </EL01Button>
      </EL05Card>
    );
  }

  const tripSelectorAndStops = (
    <div className="flex items-center gap-2.5 min-w-0">
      <GlassSelect
        variant="pill"
        ariaLabel="Active Trip"
        label="Active Trip"
        value={String(activeTripId ?? '')}
        onChange={(nextVal) => {
          setSearchParams({ tripId: nextVal });
          setSelectedPlaceId(null);
        }}
        options={trips.map((trip) => ({
          value: String(trip.id ?? ''),
          label: trip.name,
        }))}
        className="flex-1 min-w-0"
        menuMaxWidth={240}
      />

      <EL01Button
        variant="glass"
        startIcon={<List size={17} strokeWidth={2} />}
        onClick={() => navigate(`/trips/${activeTrip.id}`)}
      >
        Stops
      </EL01Button>
    </div>
  );

  const dayTabsContent = (
    <div style={{ borderRadius: 'var(--r-tile)' }} className="glass p-1.5 max-w-full">
      <div
        role="tablist"
        aria-label="Select itinerary day"
        className="flex items-stretch gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
          const isSelected = selectedDay === dayNum;
          const dateLabel = getDateForTripDay(activeTrip.startDate, dayNum);
          return (
            <button
              key={dayNum}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setSelectedDay(dayNum);
                setSelectedPlaceId(null);
              }}
              style={{
                borderRadius: 'var(--r-input)',
                ...(isSelected
                  ? {
                      background: 'var(--tint)',
                      boxShadow: 'var(--hi)',
                    }
                  : undefined),
              }}
              className={[
                'flex flex-col items-center justify-center min-w-[74px] min-h-[44px] px-3 py-1.5 shrink-0 cursor-pointer transition-colors',
                isSelected ? 'text-[var(--a)]' : 'text-[var(--t)] hover:bg-[var(--tint)]',
              ].join(' ')}
            >
              <span className="text-[12px] font-bold leading-tight whitespace-nowrap">
                Day {dayNum}
              </span>
              <span
                className={[
                  'text-[10px] font-medium tabular-nums whitespace-nowrap mt-0.5',
                  isSelected ? 'text-[var(--a)]' : 'text-[var(--t2)]',
                ].join(' ')}
              >
                {dateLabel}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          role="tab"
          aria-selected={selectedDay === 'all'}
          onClick={() => {
            setSelectedDay('all');
            setSelectedPlaceId(null);
          }}
          style={{
            borderRadius: 'var(--r-input)',
            ...(selectedDay === 'all'
              ? {
                  background: 'var(--tint)',
                  boxShadow: 'var(--hi)',
                }
              : undefined),
          }}
          className={[
            'flex flex-col items-center justify-center min-w-[68px] min-h-[44px] px-3 py-1.5 shrink-0 cursor-pointer transition-colors',
            selectedDay === 'all' ? 'text-[var(--a)]' : 'text-[var(--t)] hover:bg-[var(--tint)]',
          ].join(' ')}
        >
          <span className="text-[12px] font-bold leading-tight">All</span>
          <span
            className={[
              'text-[10px] font-medium whitespace-nowrap mt-0.5',
              selectedDay === 'all' ? 'text-[var(--a)]' : 'text-[var(--t2)]',
            ].join(' ')}
          >
            Full trip
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={selectedDay === 0}
          onClick={() => {
            setSelectedDay(0);
            setSelectedPlaceId(null);
          }}
          style={{
            borderRadius: 'var(--r-input)',
            ...(selectedDay === 0
              ? {
                  background: 'var(--tint)',
                  boxShadow: 'var(--hi)',
                }
              : undefined),
          }}
          className={[
            'flex flex-col items-center justify-center min-w-[66px] min-h-[44px] px-3 py-1.5 shrink-0 cursor-pointer transition-colors',
            selectedDay === 0 ? 'text-[var(--a)]' : 'text-[var(--t)] hover:bg-[var(--tint)]',
          ].join(' ')}
        >
          <span className="text-[12px] font-bold leading-tight">Ideas</span>
          <span
            className={[
              'text-[10px] font-medium whitespace-nowrap mt-0.5',
              selectedDay === 0 ? 'text-[var(--a)]' : 'text-[var(--t2)]',
            ].join(' ')}
          >
            Saved
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-1 flex-col gap-3.5 min-w-0 w-full">
      {/* Phone (< 700px): Top trip selector + Stops button + Day tabs */}
      <div className="flex flex-col gap-3 min-[700px]:hidden">
        {tripSelectorAndStops}
        {dayTabsContent}
      </div>

      {/* Responsive Main Map Pane + Side Route Pane (Stacked in Tablet Portrait / 310px side rail in Tablet Landscape / 380px Desktop) */}
      <div className="flex flex-col gap-4 min-[700px]:grid min-[700px]:grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_310px] min-[1101px]:grid-cols-[minmax(0,1fr)_380px] min-[700px]:gap-5 min-[1101px]:gap-[28px] min-[900px]:h-[calc(100dvh-124px)] min-[900px]:min-h-[540px] flex-1 min-w-0">
        {/* Main Pane: Rounded Glass Google Map Card (EL-05) */}
        <EL05Card
          padding="none"
          className="relative overflow-hidden h-[360px] sm:h-[410px] min-[700px]:h-[420px] min-[900px]:h-full min-h-[340px]"
        >
          {/* Tablet & Desktop Floating Day Tabs inside Map */}
          <div className="hidden min-[700px]:flex pointer-events-none absolute top-3.5 inset-x-3.5 z-10 justify-center">
            <div className="pointer-events-auto max-w-full">{dayTabsContent}</div>
          </div>

          {placesLoading || isMapsChecking ? (
            <div className="flex h-full min-h-[340px] items-center justify-center">
              <div
                className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--a)] border-t-transparent"
                role="status"
                aria-label="Loading map"
              />
            </div>
          ) : !isMapsConfigured ? (
            <div className="flex h-full min-h-[340px] items-center justify-center p-6">
              <div
                role="alert"
                style={{ borderRadius: 'var(--r-tile)' }}
                className="glass max-w-[440px] p-5 flex items-start gap-3"
              >
                <EL14IconTile>
                  <Compass size={20} strokeWidth={2} />
                </EL14IconTile>
                <div className="text-[14px] text-[var(--t)] leading-relaxed">
                  Google Maps API key is not configured. Set <code className="mono">GOOGLE_MAPS_API_KEY</code>{' '}
                  (server runtime secret) or <code className="mono">VITE_GOOGLE_MAPS_API_KEY</code> to display
                  the interactive map.
                </div>
              </div>
            </div>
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
        </EL05Card>

        {/* Side Pane (Tablet 310px / Desktop 380px) & Phone Bottom Route List */}
        <div className="flex flex-col gap-3.5 min-h-0">
          <div className="hidden min-[700px]:block shrink-0">{tripSelectorAndStops}</div>

          <EL05Card padding="none" className="flex flex-col overflow-hidden flex-1 min-h-0">
            <div className="px-[22px] pt-[22px] pb-3 flex items-center justify-between gap-2 shrink-0">
              <span className="label">{routeHeaderTitle}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                {!canEdit && (
                  <EL02Chip
                    tone="neutral"
                    icon={<Eye size={11} strokeWidth={2.2} />}
                    label="View only"
                  />
                )}
                <EL02Chip
                  tone="accent"
                  label={
                    <span className="tabular-nums">
                      {filteredPlaces.length} {filteredPlaces.length === 1 ? 'stop' : 'stops'}
                    </span>
                  }
                />
              </div>
            </div>

            {filteredPlaces.length === 0 ? (
              <div className="px-[22px] pb-[22px] pt-2 text-center">
                <p className="text-[13px] text-[var(--t2)]">
                  {selectedDay === 'all'
                    ? 'No mapped stops in this trip yet.'
                    : selectedDay === 0
                      ? 'No mapped places in Saved Ideas yet.'
                      : `No mapped stops on Day ${selectedDay} yet.`}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-1 px-3 pb-4 overflow-y-auto flex-1">
                {filteredPlaces.map((place, index) => {
                  const isSelected = place.id !== undefined && place.id === selectedPlaceId;
                  const subtitle = getPlaceSubtitle(place);
                  const rightMeta = place.time || getCategoryMeta(place.category).label;

                  return (
                    <button
                      key={place.id ?? `${place.name}-${index}`}
                      type="button"
                      onClick={() => {
                        if (place.id !== undefined) {
                          setSelectedPlaceId(place.id);
                        }
                      }}
                      style={{
                        borderRadius: 'var(--r-input)',
                        ...(isSelected
                          ? {
                              background: 'var(--tint)',
                              boxShadow: 'var(--hi)',
                            }
                          : undefined),
                      }}
                      className={[
                        'w-full text-left px-3 py-2.5 min-h-[52px] flex items-center gap-3 cursor-pointer transition-colors',
                        isSelected ? '' : 'hover:bg-[var(--tint)]',
                      ].join(' ')}
                    >
                      <span
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[13px] font-bold tabular-nums shrink-0"
                        style={{
                          backgroundColor: 'var(--a)',
                          color: 'var(--on-a)',
                        }}
                      >
                        {index + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-bold text-[var(--t)] truncate leading-snug">
                          {place.name}
                        </div>
                        <div className="text-[12px] text-[var(--t2)] truncate">{subtitle}</div>
                      </div>

                      <span className="text-[12px] font-semibold text-[var(--t2)] tabular-nums shrink-0">
                        {rightMeta}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </EL05Card>
        </div>
      </div>

      <PlaceDetailSheet
        place={selectedPlace}
        linkedExpense={
          canViewBudget && selectedPlace?.id !== undefined
            ? expenses.find((e) => e.placeId === selectedPlace.id)
            : undefined
        }
        stopIndex={selectedPlaceIndex}
        tripStartDate={activeTrip.startDate}
        lastEditedLabel={
          activeTrip.cloudId && selectedPlace?.cloudId
            ? formatLastEditedBy(
                selectedPlace.updatedBy,
                user?.uid,
                selectedPlaceProfiles
              )
            : null
        }
        onClose={() => setSelectedPlaceId(null)}
        onOpenItinerary={(id) => navigate(`/trips/${id}`)}
      />
    </div>
  );
};
