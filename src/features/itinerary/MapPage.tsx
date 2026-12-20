import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Eye,
  Footprints,
  List,
  LocateFixed,
  MapPin,
  Minus,
  Plane,
  Plus,
  TrainFront,
} from 'lucide-react';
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
import { getLocalISODate } from '../../utils/localDate';
import {
  formatDateRange,
  getTripDaysChipInfo,
  getTripDurationDays,
  isCustomCoverImage,
  resolveCoverThemeColor,
} from '../trips/tripCovers';
import {
  getCategoryMeta,
  getDateForTripDay,
  getISODateForTripDay,
} from './placeCategories';
import {
  estimateTravelLeg,
  hasValidCoordinates,
  type TravelLegMode,
} from './mapMarkers';
import { PlaceDetailSheet } from './PlaceDetailSheet';
import { useTripDestinationMeta } from './destinationMeta';
import { WeatherChip, renderWeatherIcon } from './WeatherChip';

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

function getTravelLegIcon(mode: TravelLegMode): React.ReactElement {
  if (mode === 'flight') {
    return <Plane size={12} strokeWidth={2} className="shrink-0" />;
  }
  if (mode === 'walk') {
    return <Footprints size={12} strokeWidth={2} className="shrink-0" />;
  }
  return <TrainFront size={12} strokeWidth={2} className="shrink-0" />;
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
    if (!map || typeof ResizeObserver === 'undefined') return;
    const target = map.getDiv()?.parentElement;
    if (!target) return;

    const triggerResize = () => {
      if (typeof google !== 'undefined' && google.maps?.event) {
        google.maps.event.trigger(map, 'resize');
      }
    };

    const observer = new ResizeObserver(triggerResize);
    observer.observe(target);
    return () => observer.disconnect();
  }, [map]);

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
    const isPhone =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 699px)').matches;
    const containerHeight = map.getDiv()?.clientHeight ?? 0;
    const phonePadding =
      containerHeight >= 520
        ? { top: 150, right: 44, bottom: 220, left: 44 }
        : containerHeight > 0
          ? {
              top: Math.max(24, Math.round(containerHeight * 0.16)),
              right: 32,
              bottom: Math.max(24, Math.round(containerHeight * 0.22)),
              left: 32,
            }
          : 40;
    map.fitBounds(bounds, isPhone ? phonePadding : 56);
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

  const handleZoomOut = () => {
    const map = mapRef.current;
    if (!map) return;
    const currentZoom = map.getZoom() ?? 12;
    map.setZoom(Math.max(2, currentZoom - 1));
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
      <div className="flex h-full min-h-[340px] items-center justify-center p-6 max-[699px]:pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+118px)] max-[699px]:pb-[calc(148px+env(safe-area-inset-bottom))]">
        <div
          role="alert"
          className="glass g-sec soft-shadow rounded-[var(--r-card)] max-w-[420px] p-4 flex items-start gap-3"
        >
          <EL14IconTile style={{ backgroundColor: '#F2A33A', color: '#12151F' }}>
            <AlertTriangle size={20} strokeWidth={2} />
          </EL14IconTile>
          <div className="text-[14px] text-[var(--ct)] leading-relaxed">
            Unable to load Google Maps. Please check your network connection or API key quota.
          </div>
        </div>
      </div>
    );
  }

  const showFloatingNamePills = filteredPlaces.length <= 7;

  return (
    <div className="relative h-full w-full min-h-[340px] flex-1">
      <div className="absolute inset-0">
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
          style={{ width: '100%', height: '100%' }}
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
                    backgroundColor: 'var(--accent)',
                    color: 'var(--on-accent)',
                    border: isSelected ? '2.5px solid var(--ct)' : '2px solid var(--rim)',
                    fontFamily: 'var(--font)',
                    fontSize: isSelected ? '14px' : '12px',
                    boxShadow: isSelected
                      ? '0 0 0 4px color-mix(in srgb, var(--accent) 28%, transparent), 0 6px 20px rgba(0,0,0,.22), 0 2px 6px rgba(0,0,0,.14)'
                      : '0 6px 20px rgba(0,0,0,.22), 0 2px 6px rgba(0,0,0,.14)',
                  }}
                >
                  {index + 1}
                </div>

                {showLabel && (
                  <div
                    className="glass g-bar pointer-events-auto absolute top-1/2 -translate-y-1/2 rounded-[var(--r-pill)] px-2.5 py-1 max-w-[148px]"
                    style={{
                      left: 'calc(100% + 7px)',
                      ...(isSelected
                        ? {
                            boxShadow:
                              'inset 0 0 0 1.5px var(--accent), 0 6px 20px rgba(0,0,0,.22)',
                          }
                        : undefined),
                    }}
                  >
                    <div
                      className="truncate text-[11px] leading-tight text-[var(--ct)]"
                      style={{
                        fontFamily: 'var(--font)',
                        fontWeight: isSelected ? 700 : 500,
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
      </div>

      {/* Top-right floating liquid-glass Zoom In / Out & Locate controls (EL-08) */}
      <div className="absolute top-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+60px)] right-[max(12px,env(safe-area-inset-right))] min-[700px]:top-3.5 min-[700px]:right-3.5 z-10 flex flex-col gap-2">
        <EL08IconButton
          variant="glass"
          aria-label="Zoom in"
          title="Zoom in"
          onClick={handleZoomIn}
        >
          <Plus size={19} strokeWidth={2} />
        </EL08IconButton>

        <EL08IconButton
          variant="glass"
          aria-label="Zoom out"
          title="Zoom out"
          onClick={handleZoomOut}
        >
          <Minus size={19} strokeWidth={2} />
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
 * Iris Part 6: rounded map card (Google Maps light/dark), floating top-left day tabs,
 * top-right glass zoom & locate controls, Active Trip card + route list with travel-time connectors,
 * and collapsible glass route sheet on phone.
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
  const [mobileSheetDetent, setMobileSheetDetent] = useState<'collapsed' | 'half' | 'full'>('half');
  const [sheetDragDeltaY, setSheetDragDeltaY] = useState(0);
  const [isSheetDragging, setIsSheetDragging] = useState(false);
  const routeSheetRef = useRef<HTMLElement | null>(null);
  const routeSheetHeaderRef = useRef<HTMLButtonElement | null>(null);
  const sheetSuppressClickRef = useRef(false);
  const sheetDragRef = useRef<{
    pointerId: number;
    startY: number;
    startTime: number;
    startHeight: number;
    minHeight: number;
    viewportHeight: number;
    captured: boolean;
  } | null>(null);

  const totalDays = useMemo(() => {
    if (!activeTrip) return 1;
    return getTripDurationDays(activeTrip.startDate, activeTrip.endDate);
  }, [activeTrip]);

  const {
    weatherByIsoDate,
    timeZoneInfo,
    isRefreshing: isWeatherRefreshing,
    isOffline: isWeatherOffline,
    refreshWeather,
  } = useTripDestinationMeta(activeTrip, places);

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

  const todayISO = useMemo(() => getLocalISODate(0), []);

  if (tripsLoading) {
    return (
      <div className="flex flex-1 items-center justify-center max-[699px]:h-full max-[699px]:pt-[calc(var(--h-topbar)+max(10px,var(--sat))+16px)] max-[699px]:pb-[calc(var(--nav-h)+var(--sab)+32px)] py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
          role="status"
          aria-label="Loading map"
        />
      </div>
    );
  }

  if (trips.length === 0 || !activeTrip) {
    return (
      <div className="max-[699px]:px-[max(16px,var(--sal))] max-[699px]:pr-[max(16px,var(--sar))] max-[699px]:pt-[calc(var(--h-topbar)+max(10px,var(--sat))+12px)] max-[699px]:pb-[calc(var(--nav-h)+var(--sab)+32px)]">
        <EL05Card className="mt-2 border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3">
          <EL14IconTile>
            <Compass size={22} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="label text-[var(--ct)]">No trips to map yet</h2>
          <p className="max-w-[280px] text-[14px] text-[var(--ct2)]">
            Create a trip and add stops to visualize your daily walking and transit routes.
          </p>
          <EL01Button variant="primary" onClick={() => navigate('/trips')}>
            Go to Trips
          </EL01Button>
        </EL05Card>
      </div>
    );
  }

  const tripThemeColor = resolveCoverThemeColor(activeTrip.cover);
  const hasImageCover = isCustomCoverImage(activeTrip.cover);
  const daysChip = getTripDaysChipInfo(activeTrip.startDate, activeTrip.endDate, todayISO);
  const tripDateRangeText = formatDateRange(activeTrip.startDate, activeTrip.endDate);

  const selectedDayIsoDate =
    typeof selectedDay === 'number' && selectedDay > 0
      ? getISODateForTripDay(activeTrip.startDate, selectedDay)
      : '';
  const selectedDayWeather = selectedDayIsoDate
    ? weatherByIsoDate[selectedDayIsoDate]
    : undefined;

  const dayTabsContent = (
    <div className="glass g-bar soft-shadow rounded-[var(--r-card)] p-1.5 max-w-full">
      <div
        role="tablist"
        aria-label="Select itinerary day"
        className="flex items-stretch gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
          const isSelected = selectedDay === dayNum;
          const dateLabel = getDateForTripDay(activeTrip.startDate, dayNum);
          const dayIso = getISODateForTripDay(activeTrip.startDate, dayNum);
          const dayWeather = dayIso ? weatherByIsoDate[dayIso] : undefined;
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
              className={[
                'flex flex-col items-center justify-center min-w-[66px] min-[700px]:min-w-[74px] min-h-[44px] px-2.5 min-[700px]:px-3 py-1.5 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-colors',
                isSelected
                  ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'text-[var(--ct)] hover:bg-[var(--surface)]',
              ].join(' ')}
            >
              <span className="text-[12px] font-bold leading-tight whitespace-nowrap">
                Day {dayNum}
              </span>
              <span
                className={[
                  'text-[11px] font-medium tabular-nums whitespace-nowrap mt-0.5 inline-flex items-center gap-1',
                  isSelected ? 'text-[var(--on-accent)] opacity-85' : 'text-[var(--ct2)]',
                ].join(' ')}
              >
                <span>{dateLabel}</span>
                {dayWeather && (
                  <span className="inline-flex items-center gap-0.5 font-semibold">
                    {renderWeatherIcon(dayWeather.icon, 10)}
                    <span>{dayWeather.tempMaxC}°</span>
                  </span>
                )}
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
          className={[
            'flex flex-col items-center justify-center min-w-[62px] min-[700px]:min-w-[68px] min-h-[44px] px-2.5 min-[700px]:px-3 py-1.5 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-colors',
            selectedDay === 'all'
              ? 'bg-[var(--accent)] text-[var(--on-accent)]'
              : 'text-[var(--ct)] hover:bg-[var(--surface)]',
          ].join(' ')}
        >
          <span className="text-[12px] font-bold leading-tight">All</span>
          <span
            className={[
              'text-[11px] font-medium whitespace-nowrap mt-0.5',
              selectedDay === 'all' ? 'text-[var(--on-accent)] opacity-85' : 'text-[var(--ct2)]',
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
          className={[
            'flex flex-col items-center justify-center min-w-[60px] min-[700px]:min-w-[66px] min-h-[44px] px-2.5 min-[700px]:px-3 py-1.5 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-colors',
            selectedDay === 0
              ? 'bg-[var(--accent)] text-[var(--on-accent)]'
              : 'text-[var(--ct)] hover:bg-[var(--surface)]',
          ].join(' ')}
        >
          <span className="text-[12px] font-bold leading-tight">Ideas</span>
          <span
            className={[
              'text-[11px] font-medium whitespace-nowrap mt-0.5',
              selectedDay === 0 ? 'text-[var(--on-accent)] opacity-85' : 'text-[var(--ct2)]',
            ].join(' ')}
          >
            Saved
          </span>
        </button>
      </div>
    </div>
  );

  const routeListHeader = (
    <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 shrink-0 flex-wrap">
      <span className="caption font-bold uppercase tracking-wide">{routeHeaderTitle}</span>
      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
        {typeof selectedDay === 'number' && selectedDay > 0 && (
          <WeatherChip
            weather={selectedDayWeather}
            dateISO={selectedDayIsoDate}
            isOffline={isWeatherOffline}
            isRefreshing={isWeatherRefreshing}
            compact
            onRefresh={() => void refreshWeather()}
          />
        )}
        {!canEdit && (
          <EL02Chip
            tone="neutral"
            className="!bg-[var(--field)]"
            icon={<Eye size={11} strokeWidth={2.2} />}
            label="View only"
          />
        )}
        <EL02Chip
          tone="accent"
          className="!bg-[var(--tint)]"
          label={
            <span className="tabular-nums">
              {filteredPlaces.length} {filteredPlaces.length === 1 ? 'stop' : 'stops'}
            </span>
          }
        />
      </div>
    </div>
  );

  const routeListBody =
    filteredPlaces.length === 0 ? (
      <div className="px-4 pb-5 pt-2 text-center">
        <p className="text-[13px] text-[var(--ct2)]">
          {selectedDay === 'all'
            ? 'No mapped stops in this trip yet.'
            : selectedDay === 0
              ? 'No mapped places in Saved Ideas yet.'
              : `No mapped stops on Day ${selectedDay} yet.`}
        </p>
      </div>
    ) : (
      <div className="flex flex-col px-2.5 pb-3.5 overflow-y-auto flex-1">
        {filteredPlaces.map((place, index) => {
          const isSelected = place.id !== undefined && place.id === selectedPlaceId;
          const subtitle = getPlaceSubtitle(place);
          const categoryMeta = getCategoryMeta(place.category);
          const rightMeta = place.time || categoryMeta.label;
          const nextPlace =
            selectedDay !== 0 && index < filteredPlaces.length - 1
              ? filteredPlaces[index + 1]
              : null;
          const leg = nextPlace ? estimateTravelLeg(place, nextPlace) : null;

          return (
            <React.Fragment key={place.id ?? `${place.name}-${index}`}>
              <button
                type="button"
                onClick={() => {
                  if (place.id !== undefined) {
                    setSelectedPlaceId(place.id);
                    if (mobileSheetDetent === 'full') {
                      setMobileSheetDetent('half');
                    }
                  }
                }}
                style={
                  isSelected
                    ? { boxShadow: 'inset 0 0 0 1.5px var(--accent)' }
                    : undefined
                }
                className={[
                  'w-full text-left px-3 py-2.5 min-h-[var(--h-row)] rounded-[var(--r-field)] flex items-center gap-3 cursor-pointer transition-colors',
                  isSelected ? 'bg-[var(--surface)]' : 'hover:bg-[var(--surface)]',
                ].join(' ')}
              >
                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-[13px] font-bold tabular-nums shrink-0"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent)' : categoryMeta.color,
                    color: isSelected ? 'var(--on-accent)' : '#FFFFFF',
                  }}
                >
                  {index + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-bold text-[var(--ct)] truncate leading-snug">
                    {place.name}
                  </div>
                  <div className="caption truncate">{subtitle}</div>
                </div>

                <span className="caption font-semibold tabular-nums shrink-0">
                  {rightMeta}
                </span>
              </button>

              {leg && (
                <div
                  aria-hidden="true"
                  className="flex items-center gap-3 px-3 py-1 select-none"
                >
                  <div className="w-8 flex justify-center shrink-0">
                    <span className="w-[2px] h-5 rounded-full bg-[var(--divider)]" />
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ct2)] tabular-nums">
                    <span className="text-[var(--accent)]">
                      {getTravelLegIcon(leg.mode)}
                    </span>
                    <span>
                      {leg.durationLabel} · {leg.distanceLabel}
                    </span>
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );

  return (
    <div className="relative flex flex-col min-w-0 w-full max-[699px]:h-full max-[699px]:min-h-0 max-[699px]:overflow-hidden min-[700px]:flex-1 min-[700px]:min-h-0 min-[700px]:gap-3">
      {/* Phone (< 700px): Floating Active Trip selector pill + Stops button below overlay header */}
      <div className="min-[700px]:hidden pointer-events-none fixed top-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+4px)] left-[max(12px,env(safe-area-inset-left))] right-[max(12px,env(safe-area-inset-right))] z-20 flex items-center gap-2 min-w-0">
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
          className="pointer-events-auto flex-1 min-w-0"
          menuMaxWidth={240}
        />

        <EL01Button
          variant="glass"
          startIcon={<List size={17} strokeWidth={2} />}
          onClick={() => navigate(`/trips/${activeTrip.id}`)}
          className="pointer-events-auto shrink-0"
        >
          Stops
        </EL01Button>
      </div>

      {/* Responsive Main Map Pane + Side Route Pane (Full-screen <700px / Stacked 700-899px / Side pane >=900px) */}
      <div className="flex flex-col max-[699px]:flex-1 max-[699px]:h-full max-[699px]:min-h-0 min-[700px]:grid min-[700px]:grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_300px] min-[1101px]:grid-cols-[minmax(0,1fr)_380px] min-[900px]:grid-rows-[minmax(0,1fr)] min-[700px]:gap-5 min-[1101px]:gap-7 min-[900px]:flex-1 min-[900px]:min-h-[480px] min-w-0">
        {/* Main Pane: Full-bleed Map on Phone, Rounded Google Map Card (EL-05) on Tablet/Desktop */}
        <EL05Card
          padding="none"
          className={[
            'relative overflow-hidden min-h-[340px] flex flex-col',
            'max-[699px]:flex-1 max-[699px]:h-full max-[699px]:w-full max-[699px]:!rounded-none max-[699px]:!shadow-none max-[699px]:!bg-transparent',
            'min-[700px]:h-[430px] min-[900px]:h-full min-[900px]:min-h-0',
          ].join(' ')}
        >
          {/* Floating Day Tabs at Top-Left across Phone, Tablet, and Desktop */}
          <div className="pointer-events-none absolute top-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+60px)] left-[max(12px,env(safe-area-inset-left))] right-[calc(58px+max(12px,env(safe-area-inset-right)))] min-[700px]:top-3.5 min-[700px]:left-3.5 min-[700px]:right-[64px] z-10 flex justify-start">
            <div className="pointer-events-auto max-w-full">{dayTabsContent}</div>
          </div>

          {placesLoading || isMapsChecking ? (
            <div className="flex h-full min-h-[340px] items-center justify-center max-[699px]:pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+118px)] max-[699px]:pb-[calc(148px+env(safe-area-inset-bottom))]">
              <div
                className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
                role="status"
                aria-label="Loading map"
              />
            </div>
          ) : !isMapsConfigured ? (
            <div className="flex h-full min-h-[340px] items-center justify-center p-6 max-[699px]:pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+118px)] max-[699px]:pb-[calc(148px+env(safe-area-inset-bottom))]">
              <div
                role="alert"
                className="glass g-sec soft-shadow rounded-[var(--r-card)] max-w-[440px] p-4 flex items-start gap-3"
              >
                <EL14IconTile>
                  <Compass size={20} strokeWidth={2} />
                </EL14IconTile>
                <div className="text-[14px] text-[var(--ct)] leading-relaxed">
                  Google Maps API key is not configured. Set{' '}
                  <code className="font-mono text-[12.5px] bg-[var(--surface)] px-1.5 py-0.5 rounded-[var(--r-small)]">
                    GOOGLE_MAPS_API_KEY
                  </code>{' '}
                  (server runtime secret) or{' '}
                  <code className="font-mono text-[12.5px] bg-[var(--surface)] px-1.5 py-0.5 rounded-[var(--r-small)]">
                    VITE_GOOGLE_MAPS_API_KEY
                  </code>{' '}
                  to display the interactive map.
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

        {/* Phone (< 700px): Pull-up / pull-down Glass Route Sheet (collapsed, half, full screen) */}
        {(() => {
          const isFull = mobileSheetDetent === 'full';
          const isCollapsed = mobileSheetDetent === 'collapsed';
          const dragState = sheetDragRef.current;

          const liveHeightPx =
            isSheetDragging && dragState
              ? Math.max(
                  dragState.minHeight,
                  Math.min(dragState.viewportHeight, dragState.startHeight - sheetDragDeltaY)
                )
              : null;

          const fullProgress =
            isSheetDragging && dragState && liveHeightPx !== null
              ? Math.max(
                  0,
                  Math.min(
                    1,
                    (liveHeightPx - dragState.viewportHeight * 0.52) /
                      Math.max(120, dragState.viewportHeight * 0.48)
                  )
                )
              : isFull
                ? 1
                : 0;

          const elevatedFullLayer = isFull || fullProgress > 0.25;
          const borderRadiusPx = Math.round(36 * (1 - fullProgress));

          const handleSheetPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            const sheetEl = routeSheetRef.current;
            const headerEl = routeSheetHeaderRef.current;
            if (!sheetEl || !headerEl) return;
            const viewportHeight =
              window.visualViewport?.height ?? window.innerHeight ?? 760;
            const startHeight = sheetEl.getBoundingClientRect().height;
            const headerHeight = headerEl.getBoundingClientRect().height;
            const bottomNavPad = elevatedFullLayer ? 24 : 84;

            sheetDragRef.current = {
              pointerId: e.pointerId,
              startY: e.clientY,
              startTime: Date.now(),
              startHeight,
              minHeight: Math.max(96, headerHeight + bottomNavPad),
              viewportHeight,
              captured: false,
            };
          };

          const handleSheetPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
            const state = sheetDragRef.current;
            if (!state || state.pointerId !== e.pointerId) return;
            const rawDelta = e.clientY - state.startY;
            if (!state.captured && Math.abs(rawDelta) > 6) {
              state.captured = true;
              setIsSheetDragging(true);
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // ignore
              }
            }
            if (state.captured) {
              setSheetDragDeltaY(rawDelta);
            }
          };

          const handleSheetPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
            const state = sheetDragRef.current;
            if (!state || state.pointerId !== e.pointerId) return;
            const rawDelta = e.clientY - state.startY;
            const elapsed = Math.max(1, Date.now() - state.startTime);
            const velocity = rawDelta / elapsed; // + down, - up
            const wasCaptured = state.captured;

            sheetDragRef.current = null;
            setIsSheetDragging(false);
            setSheetDragDeltaY(0);

            if (wasCaptured) {
              sheetSuppressClickRef.current = true;
              window.requestAnimationFrame(() => {
                sheetSuppressClickRef.current = false;
              });
              try {
                e.currentTarget.releasePointerCapture(e.pointerId);
              } catch {
                // ignore
              }

              if (rawDelta < -180 || velocity < -0.95) {
                setMobileSheetDetent('full');
              } else if (rawDelta > 200 || velocity > 0.95) {
                setMobileSheetDetent('collapsed');
              } else if (rawDelta < -52 || velocity < -0.4) {
                setMobileSheetDetent((prev) => (prev === 'collapsed' ? 'half' : 'full'));
              } else if (rawDelta > 52 || velocity > 0.4) {
                setMobileSheetDetent((prev) => (prev === 'full' ? 'half' : 'collapsed'));
              }
            }
          };

          return (
            <section
              ref={routeSheetRef}
              aria-label="Route stops sheet"
              style={{
                height:
                  liveHeightPx !== null
                    ? `${liveHeightPx}px`
                    : isFull
                      ? '100dvh'
                      : undefined,
                maxHeight: isFull || liveHeightPx !== null ? '100dvh' : 'calc(52dvh + 76px)',
                borderTopLeftRadius: `${borderRadiusPx}px`,
                borderTopRightRadius: `${borderRadiusPx}px`,
                paddingTop:
                  fullProgress > 0.01
                    ? `calc(var(--sat, 0px) * ${fullProgress.toFixed(3)})`
                    : undefined,
                paddingBottom: elevatedFullLayer
                  ? 'max(20px, var(--sab, 0px))'
                  : 'calc(76px + var(--sab, 0px))',
                zIndex: elevatedFullLayer ? 50 : 20,
                transition: isSheetDragging
                  ? 'none'
                  : 'height var(--t-page) var(--spring-press), max-height var(--t-page) var(--spring-press), border-radius var(--t-page) var(--spring-press), padding-top var(--t-page) var(--spring-press), padding-bottom var(--t-page) var(--spring-press)',
              }}
              className="min-[700px]:hidden fixed inset-x-0 bottom-0 glass g-sheet soft-shadow rounded-b-none overflow-hidden flex flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
            >
              <button
                ref={routeSheetHeaderRef}
                type="button"
                onPointerDown={handleSheetPointerDown}
                onPointerMove={handleSheetPointerMove}
                onPointerUp={handleSheetPointerUp}
                onPointerCancel={handleSheetPointerUp}
                onClick={() => {
                  if (sheetSuppressClickRef.current) return;
                  setMobileSheetDetent((prev) =>
                    prev === 'collapsed' ? 'half' : prev === 'full' ? 'half' : 'collapsed'
                  );
                }}
                aria-expanded={!isCollapsed}
                aria-label={
                  isFull
                    ? 'Collapse route sheet'
                    : isCollapsed
                      ? 'Expand route sheet'
                      : 'Pull up for full screen or tap to collapse route sheet'
                }
                className="w-full px-4 pt-2.5 pb-2.5 flex flex-col gap-2 shrink-0 touch-none cursor-grab active:cursor-grabbing bg-transparent border-0 text-left"
              >
                <span className="w-9 h-1 rounded-full bg-[var(--ct3)] self-center" aria-hidden="true" />

                <div className="w-full flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="caption font-bold uppercase tracking-wide truncate">
                      {routeHeaderTitle}
                    </span>
                    {isCollapsed ? (
                      <ChevronUp size={15} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
                    ) : (
                      <ChevronDown size={15} strokeWidth={2} className="text-[var(--ct2)] shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {typeof selectedDay === 'number' && selectedDay > 0 && selectedDayWeather && (
                      <WeatherChip
                        weather={selectedDayWeather}
                        dateISO={selectedDayIsoDate}
                        isOffline={isWeatherOffline}
                        isRefreshing={isWeatherRefreshing}
                        compact
                      />
                    )}
                    {!canEdit && (
                      <EL02Chip
                        tone="neutral"
                        className="!bg-[var(--field)]"
                        icon={<Eye size={11} strokeWidth={2.2} />}
                        label="View only"
                      />
                    )}
                    <EL02Chip
                      tone="accent"
                      className="!bg-[var(--tint)]"
                      label={
                        <span className="tabular-nums">
                          {filteredPlaces.length} {filteredPlaces.length === 1 ? 'stop' : 'stops'}
                        </span>
                      }
                    />
                  </div>
                </div>
                {timeZoneInfo && (
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ct2)] tabular-nums truncate">
                    <Clock size={12} strokeWidth={2} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span className="truncate">{timeZoneInfo.fullLabel}</span>
                  </div>
                )}
              </button>

              {(!isCollapsed || isSheetDragging) && (
                <div
                  className={[
                    'flex flex-col min-h-0',
                    isFull || liveHeightPx !== null ? 'flex-1' : 'max-h-[30dvh]',
                  ].join(' ')}
                >
                  {routeListBody}
                </div>
              )}
            </section>
          );
        })()}

        {/* Tablet & Desktop Side Pane: Active Trip Card + Numbered Route List with Travel-Time Connectors */}
        <div className="hidden min-[700px]:flex flex-col gap-4 min-h-0">
          {/* Active Trip Card */}
          <EL05Card className="shrink-0 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[84px]"
              style={{
                background: hasImageCover
                  ? `linear-gradient(180deg, color-mix(in srgb, var(--accent) 18%, transparent) 0%, transparent 100%)`
                  : `linear-gradient(180deg, color-mix(in srgb, ${tripThemeColor} 22%, transparent) 0%, transparent 100%)`,
              }}
            />

            <div className="relative z-10 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: hasImageCover ? 'var(--accent)' : tripThemeColor,
                    }}
                    aria-hidden="true"
                  />
                  <span className="caption font-bold uppercase tracking-wide truncate">
                    Active trip
                  </span>
                  <EL02Chip
                    tone={daysChip.tone}
                    className={
                      daysChip.tone === 'neutral' ? '!bg-[var(--field)]' : '!bg-[var(--tint)]'
                    }
                    label={daysChip.label}
                  />
                </div>

                <EL01Button
                  variant="tinted"
                  size="sm"
                  startIcon={<List size={14} strokeWidth={2} />}
                  onClick={() => navigate(`/trips/${activeTrip.id}`)}
                >
                  Stops
                </EL01Button>
              </div>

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
                className="w-full"
                menuMaxWidth={320}
              />

              {(activeTrip.destination || tripDateRangeText) && (
                <div className="flex items-center gap-1.5 min-w-0 text-[12px] font-medium text-[var(--ct2)]">
                  <MapPin
                    size={13}
                    strokeWidth={2}
                    className="shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {[activeTrip.destination, tripDateRangeText].filter(Boolean).join(' · ')}
                  </span>
                </div>
              )}

              {timeZoneInfo && (
                <div
                  className="flex items-center gap-1.5 min-w-0 text-[12px] font-medium text-[var(--ct2)] tabular-nums"
                  title={timeZoneInfo.ianaZone ?? undefined}
                >
                  <Clock
                    size={13}
                    strokeWidth={2}
                    className="shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{timeZoneInfo.fullLabel}</span>
                </div>
              )}
            </div>
          </EL05Card>

          {/* Numbered Route List Card */}
          <EL05Card padding="none" className="flex flex-col overflow-hidden flex-1 min-h-0">
            {routeListHeader}
            {routeListBody}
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

