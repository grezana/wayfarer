import { c as createLucideIcon, n as jsxRuntimeExports, Y as EL15GlassDialog, L as EL02Chip, p as formatCurrency, J as Wallet, M as MapPin, H as EL01Button, x as useNavigate, aB as useSearchParams, a$ as useGoogleMapsStatus, u as useAuth, y as useTrips, r as reactExports, k as canEditTrip, m as canViewTripBudget, aD as usePlaces, aE as useExpenses, v as getTripDurationDays, h as getLocalISODate, E as EL05Card, a4 as EL14IconTile, F as Compass, f as resolveCoverThemeColor, s as isCustomCoverImage, g as getTripDaysChipInfo, b0 as formatDateRange, aj as React, b1 as ChevronDown, a9 as Plane, ac as TrainFront, aw as useThemePreference, b2 as resolveAccentTokens, b3 as useApiLoadingStatus, b4 as APILoadingStatus, b5 as TriangleExclamationPoint, q as EL08IconButton, I as Plus, b6 as useMapsLibrary } from "./index-8qpYqzyj.js";
import { g as getCategoryMeta, s as supportsPlaceStatus, a as getPlaceStatusMeta, b as getCategoryLucideIcon, c as getPlaceStatusLucideIcon, d as getDateForTripDay, j as getISODateForTripDay, l as formatLastEditedBy, M as Map, C as ColorScheme, n as Polyline, A as AdvancedMarker, u as useMap } from "./placeCategories-DzN8w81X.js";
import { u as useMemberProfiles } from "./useMemberProfiles-D3Wd_R6s.js";
import { G as GlassSelect } from "./GlassSelect-E_7AN4k8.js";
import { L as ListChecks, u as useTripDestinationMeta, h as hasValidCoordinates, r as renderWeatherIcon, W as WeatherChip, e as estimateTravelLeg, F as Footprints } from "./WeatherChip-C06855UP.js";
import { C as Clock } from "./clock-DLFGyRN6.js";
import { E as Eye } from "./eye-CLBSPY5x.js";
import { C as ChevronUp } from "./chevron-up-cSkFP0XY.js";
import { M as Minus } from "./minus-CJNQXIYZ.js";
import "./firebase-BDsNgudU.js";
import "./check-C-y3LFAg.js";
const __iconData$2 = {
  name: "external-link",
  size: 24,
  node: [
    ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
    ["path", { d: "M10 14 21 3", key: "gplh6r" }],
    ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
  ]
};
__iconData$2.node;
const ExternalLink = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "list",
  size: 24,
  node: [
    ["path", { d: "M3 5h.01", key: "18ugdj" }],
    ["path", { d: "M3 12h.01", key: "nlz23k" }],
    ["path", { d: "M3 19h.01", key: "noohij" }],
    ["path", { d: "M8 5h13", key: "1pao27" }],
    ["path", { d: "M8 12h13", key: "1za7za" }],
    ["path", { d: "M8 19h13", key: "m83p4d" }]
  ]
};
__iconData$1.node;
const List = createLucideIcon(__iconData$1);
const __iconData = {
  name: "locate-fixed",
  size: 24,
  node: [
    ["line", { x1: "2", x2: "5", y1: "12", y2: "12", key: "bvdh0s" }],
    ["line", { x1: "19", x2: "22", y1: "12", y2: "12", key: "1tbv5k" }],
    ["line", { x1: "12", x2: "12", y1: "2", y2: "5", key: "11lu5j" }],
    ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }],
    ["circle", { cx: "12", cy: "12", r: "7", key: "fim9np" }],
    ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
  ]
};
__iconData.node;
const LocateFixed = createLucideIcon(__iconData);
const PlaceDetailSheet = ({
  place,
  linkedExpense,
  stopIndex,
  tripStartDate,
  onClose,
  onOpenItinerary,
  lastEditedLabel
}) => {
  const meta = place ? getCategoryMeta(place.category) : null;
  const showStatus = place ? supportsPlaceStatus(place.category) : false;
  const statusMeta = place ? getPlaceStatusMeta(place.status ?? "plan") : null;
  const externalMapsUrl = place ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}` : "#";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    EL15GlassDialog,
    {
      open: Boolean(place),
      onClose,
      ariaLabel: (place == null ? void 0 : place.name) ?? "Place details",
      footer: place ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3 w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            fullWidth: true,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(ListChecks, { size: 16, strokeWidth: 2 }),
            onClick: () => {
              onClose();
              onOpenItinerary(place.tripId);
            },
            children: "Itinerary"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "a",
          {
            href: externalMapsUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn--primary w-full no-underline",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 16, strokeWidth: 2 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Open Map" })
            ]
          }
        )
      ] }) : void 0,
      children: place && meta && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4 py-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-10 h-10 rounded-full text-[15px] font-extrabold bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center shrink-0 mt-0.5 tabular-nums", children: stopIndex + 1 }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1.5 mb-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  tone: "neutral",
                  className: "!bg-[var(--field)]",
                  icon: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { color: meta.color }, children: getCategoryLucideIcon(place.category, 14) }),
                  label: meta.label
                }
              ),
              showStatus && statusMeta && /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  tone: place.status === "completed" ? "accent" : place.status === "cancelled" ? "danger" : "neutral",
                  className: place.status !== "completed" && place.status !== "cancelled" ? "!bg-[var(--field)]" : void 0,
                  icon: getPlaceStatusLucideIcon(place.status, 13),
                  label: statusMeta.label
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  tone: "neutral",
                  className: "!bg-[var(--field)]",
                  label: place.day === 0 ? "Saved Idea" : `Day ${place.day} · ${getDateForTripDay(tripStartDate, place.day)}`
                }
              ),
              place.time && /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  tone: "neutral",
                  className: "!bg-[var(--field)]",
                  icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 13, strokeWidth: 2 }),
                  label: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: place.time })
                }
              ),
              linkedExpense && linkedExpense.amount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  tone: "accent",
                  icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { size: 13, strokeWidth: 2 }),
                  label: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: formatCurrency(linkedExpense.amount, linkedExpense.currency) })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)] leading-snug", children: place.name })
          ] })
        ] }),
        place.lodgingDetails && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide mb-1", children: "Check-in" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)] tabular-nums", children: place.lodgingDetails.checkInDate || "—" }),
            place.lodgingDetails.checkInTime && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption tabular-nums mt-0.5", children: place.lodgingDetails.checkInTime })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide mb-1", children: "Check-out" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)] tabular-nums", children: place.lodgingDetails.checkOutDate || "—" }),
            place.lodgingDetails.checkOutTime && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption tabular-nums mt-0.5", children: place.lodgingDetails.checkOutTime })
          ] })
        ] }),
        place.notes && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] p-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide mb-1", children: "Notes" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable text-[13px] text-[var(--ct)] whitespace-pre-line", children: place.notes })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-[var(--ct2)] px-1 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size: 15, strokeWidth: 2, className: "text-[var(--accent)]" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "selectable caption font-semibold tabular-nums", children: [
              place.lat.toFixed(5),
              ", ",
              place.lng.toFixed(5)
            ] })
          ] }),
          lastEditedLabel && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-medium", children: lastEditedLabel })
        ] })
      ] })
    }
  );
};
const DEFAULT_CENTER = { lat: 1.3521, lng: 103.8198 };
function getPlaceSubtitle(place) {
  var _a;
  if (place.flightDetails) {
    const { airline, flightNumber, from, to } = place.flightDetails;
    const codeStr = [airline, flightNumber].filter(Boolean).join(" ");
    const routeStr = from && to ? `${from} → ${to}` : "";
    const combined = [codeStr, routeStr].filter(Boolean).join(" · ");
    if (combined) return combined;
  }
  if (place.transitDetails) {
    const { mode, from, to } = place.transitDetails;
    const stationStr = from && to ? `${from} → ${to}` : "";
    const combined = [mode, stationStr].filter(Boolean).join(" · ");
    if (combined) return combined;
  }
  if ((_a = place.lodgingDetails) == null ? void 0 : _a.checkInDate) {
    return `Check-in ${place.lodgingDetails.checkInDate}`;
  }
  if (place.notes) {
    const firstLine = place.notes.split("\n").map((l) => l.trim()).find(Boolean);
    if (firstLine) return firstLine;
  }
  return getCategoryMeta(place.category).label;
}
function getTravelLegIcon(mode) {
  if (mode === "flight") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Plane, { size: 12, strokeWidth: 2, className: "shrink-0" });
  }
  if (mode === "walk") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Footprints, { size: 12, strokeWidth: 2, className: "shrink-0" });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(TrainFront, { size: 12, strokeWidth: 2, className: "shrink-0" });
}
const MapCameraController = ({
  places,
  selectedPlace,
  recenterNonce,
  onMapInstance
}) => {
  const map = useMap();
  const coreLib = useMapsLibrary("core");
  reactExports.useEffect(() => {
    onMapInstance(map ?? null);
    return () => onMapInstance(null);
  }, [map, onMapInstance]);
  reactExports.useEffect(() => {
    var _a;
    if (!map || typeof ResizeObserver === "undefined") return;
    const target = (_a = map.getDiv()) == null ? void 0 : _a.parentElement;
    if (!target) return;
    const triggerResize = () => {
      var _a2;
      if (typeof google !== "undefined" && ((_a2 = google.maps) == null ? void 0 : _a2.event)) {
        google.maps.event.trigger(map, "resize");
      }
    };
    const observer = new ResizeObserver(triggerResize);
    observer.observe(target);
    return () => observer.disconnect();
  }, [map]);
  reactExports.useEffect(() => {
    var _a;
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
    const isPhone = typeof window !== "undefined" && window.matchMedia("(max-width: 699px)").matches;
    const containerHeight = ((_a = map.getDiv()) == null ? void 0 : _a.clientHeight) ?? 0;
    const phonePadding = containerHeight >= 520 ? { top: 150, right: 44, bottom: 220, left: 44 } : containerHeight > 0 ? {
      top: Math.max(24, Math.round(containerHeight * 0.16)),
      right: 32,
      bottom: Math.max(24, Math.round(containerHeight * 0.22)),
      left: 32
    } : 40;
    map.fitBounds(bounds, isPhone ? phonePadding : 56);
  }, [map, coreLib, places, selectedPlace, recenterNonce]);
  return null;
};
const GoogleMapView = ({
  filteredPlaces,
  polylinePath,
  selectedDay,
  selectedPlaceId,
  selectedPlace,
  onSelectPlace
}) => {
  const { resolvedMode, materialYouEnabled, systemAccentHex, accentPaletteId } = useThemePreference();
  const accentTokens = reactExports.useMemo(
    () => resolveAccentTokens(
      resolvedMode,
      materialYouEnabled,
      systemAccentHex,
      accentPaletteId
    ),
    [resolvedMode, materialYouEnabled, systemAccentHex, accentPaletteId]
  );
  const status = useApiLoadingStatus();
  const mapRef = reactExports.useRef(null);
  const [recenterNonce, setRecenterNonce] = reactExports.useState(0);
  const handleMapInstance = reactExports.useCallback((instance) => {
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
  const dottedIcons = reactExports.useMemo(() => {
    var _a;
    if (typeof google === "undefined" || !((_a = google.maps) == null ? void 0 : _a.SymbolPath)) {
      return void 0;
    }
    return [
      {
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillOpacity: 1,
          fillColor: accentTokens.primaryMain,
          strokeOpacity: 0,
          scale: 3.3
        },
        offset: "0",
        repeat: "14px"
      }
    ];
  }, [accentTokens.primaryMain]);
  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-full min-h-[340px] items-center justify-center p-6 max-[699px]:pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+118px)] max-[699px]:pb-[calc(148px+env(safe-area-inset-bottom))]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "alert",
        className: "glass g-sec soft-shadow rounded-[var(--r-card)] max-w-[420px] p-4 flex items-start gap-3",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { style: { backgroundColor: "#F2A33A", color: "#12151F" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleExclamationPoint, { size: 20, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] text-[var(--ct)] leading-relaxed", children: "Unable to load Google Maps. Please check your network connection or API key quota." })
        ]
      }
    ) });
  }
  const showFloatingNamePills = filteredPlaces.length <= 7;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative h-full w-full min-h-[340px] flex-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Map,
      {
        mapId: "DEMO_MAP_ID",
        defaultCenter: DEFAULT_CENTER,
        defaultZoom: 12,
        colorScheme: resolvedMode === "dark" ? ColorScheme.DARK : ColorScheme.LIGHT,
        gestureHandling: "greedy",
        disableDefaultUI: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        zoomControl: false,
        internalUsageAttributionIds: ["gmp_mcp_codeassist_v1_aistudio"],
        style: { width: "100%", height: "100%" },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            MapCameraController,
            {
              places: filteredPlaces,
              selectedPlace,
              recenterNonce,
              onMapInstance: handleMapInstance
            }
          ),
          polylinePath.length > 1 && selectedDay !== 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
            Polyline,
            {
              path: polylinePath,
              strokeColor: accentTokens.primaryMain,
              strokeOpacity: dottedIcons ? 0 : 0.85,
              strokeWeight: dottedIcons ? 0 : 4,
              icons: dottedIcons
            }
          ),
          filteredPlaces.map((place, index) => {
            const isSelected = place.id !== void 0 && place.id === selectedPlaceId;
            const pinSize = isSelected ? 34 : 30;
            const showLabel = showFloatingNamePills || isSelected;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              AdvancedMarker,
              {
                position: { lat: place.lat, lng: place.lng },
                title: place.name,
                clickable: true,
                zIndex: isSelected ? 100 : index + 1,
                anchorLeft: `-${pinSize / 2}px`,
                anchorTop: `-${pinSize / 2}px`,
                onClick: () => {
                  if (place.id !== void 0) {
                    onSelectPlace(place.id);
                  }
                },
                children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    className: "relative cursor-pointer",
                    style: { width: pinSize, height: pinSize },
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: "flex items-center justify-center rounded-full font-extrabold tabular-nums transition-transform duration-150",
                          style: {
                            width: pinSize,
                            height: pinSize,
                            backgroundColor: "var(--accent)",
                            color: "var(--on-accent)",
                            border: isSelected ? "2.5px solid var(--ct)" : "2px solid var(--rim)",
                            fontFamily: "var(--font)",
                            fontSize: isSelected ? "14px" : "12px",
                            boxShadow: isSelected ? "0 0 0 4px color-mix(in srgb, var(--accent) 28%, transparent), 0 6px 20px rgba(0,0,0,.22), 0 2px 6px rgba(0,0,0,.14)" : "0 6px 20px rgba(0,0,0,.22), 0 2px 6px rgba(0,0,0,.14)"
                          },
                          children: index + 1
                        }
                      ),
                      showLabel && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "div",
                        {
                          className: "glass g-bar pointer-events-auto absolute top-1/2 -translate-y-1/2 rounded-[var(--r-pill)] px-2.5 py-1 max-w-[148px]",
                          style: {
                            left: "calc(100% + 7px)",
                            ...isSelected ? {
                              boxShadow: "inset 0 0 0 1.5px var(--accent), 0 6px 20px rgba(0,0,0,.22)"
                            } : void 0
                          },
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "div",
                            {
                              className: "truncate text-[11px] leading-tight text-[var(--ct)]",
                              style: {
                                fontFamily: "var(--font)",
                                fontWeight: isSelected ? 700 : 500
                              },
                              children: place.name
                            }
                          )
                        }
                      )
                    ]
                  }
                )
              },
              place.id ?? `${place.name}-${index}`
            );
          })
        ]
      },
      resolvedMode
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute top-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+60px)] right-[max(12px,env(safe-area-inset-right))] min-[700px]:top-3.5 min-[700px]:right-3.5 z-10 flex flex-col gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL08IconButton,
        {
          variant: "glass",
          "aria-label": "Zoom in",
          title: "Zoom in",
          onClick: handleZoomIn,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 19, strokeWidth: 2 })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL08IconButton,
        {
          variant: "glass",
          "aria-label": "Zoom out",
          title: "Zoom out",
          onClick: handleZoomOut,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { size: 19, strokeWidth: 2 })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL08IconButton,
        {
          variant: "glass",
          "aria-label": "Recenter route",
          title: "Recenter route",
          onClick: handleRecenter,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(LocateFixed, { size: 19, strokeWidth: 2 })
        }
      )
    ] })
  ] });
};
const MapPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isConfigured: isMapsConfigured, isChecking: isMapsChecking } = useGoogleMapsStatus();
  const { user } = useAuth();
  const { trips, isLoading: tripsLoading } = useTrips();
  const paramTripId = searchParams.get("tripId");
  const activeTripId = reactExports.useMemo(() => {
    var _a;
    if (paramTripId && trips.some((t) => t.id === Number(paramTripId))) {
      return Number(paramTripId);
    }
    return (_a = trips[0]) == null ? void 0 : _a.id;
  }, [paramTripId, trips]);
  const activeTrip = reactExports.useMemo(
    () => trips.find((t) => t.id === activeTripId),
    [trips, activeTripId]
  );
  const canEdit = canEditTrip(activeTrip, user == null ? void 0 : user.uid);
  const canViewBudget = canViewTripBudget(activeTrip, user == null ? void 0 : user.uid);
  const { places, isLoading: placesLoading } = usePlaces(activeTripId);
  const { expenses } = useExpenses(activeTripId);
  const [selectedDay, setSelectedDay] = reactExports.useState(1);
  const [selectedPlaceId, setSelectedPlaceId] = reactExports.useState(null);
  const [mobileSheetDetent, setMobileSheetDetent] = reactExports.useState("half");
  const [sheetDragDeltaY, setSheetDragDeltaY] = reactExports.useState(0);
  const [isSheetDragging, setIsSheetDragging] = reactExports.useState(false);
  const routeSheetRef = reactExports.useRef(null);
  const routeSheetHeaderRef = reactExports.useRef(null);
  const sheetSuppressClickRef = reactExports.useRef(false);
  const sheetDragRef = reactExports.useRef(null);
  const totalDays = reactExports.useMemo(() => {
    if (!activeTrip) return 1;
    return getTripDurationDays(activeTrip.startDate, activeTrip.endDate);
  }, [activeTrip]);
  const {
    weatherByIsoDate,
    timeZoneInfo,
    isRefreshing: isWeatherRefreshing,
    isOffline: isWeatherOffline,
    refreshWeather
  } = useTripDestinationMeta(activeTrip, places);
  reactExports.useEffect(() => {
    setSelectedPlaceId(null);
    if (typeof selectedDay === "number" && selectedDay > totalDays) {
      setSelectedDay(1);
    }
  }, [activeTripId, totalDays, selectedDay]);
  const filteredPlaces = reactExports.useMemo(() => {
    const valid = places.filter(hasValidCoordinates);
    if (selectedDay === "all") {
      return valid.filter((p) => p.day >= 1).sort((a, b) => a.day !== b.day ? a.day - b.day : a.order - b.order);
    }
    return valid.filter((p) => p.day === selectedDay).sort((a, b) => a.order - b.order);
  }, [places, selectedDay]);
  const polylinePath = reactExports.useMemo(
    () => filteredPlaces.map((p) => ({ lat: p.lat, lng: p.lng })),
    [filteredPlaces]
  );
  const selectedPlaceIndex = reactExports.useMemo(
    () => filteredPlaces.findIndex((p) => p.id === selectedPlaceId),
    [filteredPlaces, selectedPlaceId]
  );
  const selectedPlace = selectedPlaceIndex >= 0 ? filteredPlaces[selectedPlaceIndex] : null;
  const selectedPlaceEditorUids = reactExports.useMemo(
    () => (selectedPlace == null ? void 0 : selectedPlace.updatedBy) ? [selectedPlace.updatedBy] : [],
    [selectedPlace == null ? void 0 : selectedPlace.updatedBy]
  );
  const selectedPlaceProfiles = useMemberProfiles(selectedPlaceEditorUids);
  const routeHeaderTitle = reactExports.useMemo(() => {
    if (selectedDay === "all") return "ALL DAYS ROUTE";
    if (selectedDay === 0) return "SAVED IDEAS";
    return `DAY ${selectedDay} ROUTE`;
  }, [selectedDay]);
  const todayISO = reactExports.useMemo(() => getLocalISODate(0), []);
  if (tripsLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-1 items-center justify-center max-[699px]:h-full max-[699px]:pt-[calc(var(--h-topbar)+max(10px,var(--sat))+16px)] max-[699px]:pb-[calc(var(--nav-h)+var(--sab)+32px)] py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent",
        role: "status",
        "aria-label": "Loading map"
      }
    ) });
  }
  if (trips.length === 0 || !activeTrip) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-[699px]:px-[max(16px,var(--sal))] max-[699px]:pr-[max(16px,var(--sar))] max-[699px]:pt-[calc(var(--h-topbar)+max(10px,var(--sat))+12px)] max-[699px]:pb-[calc(var(--nav-h)+var(--sab)+32px)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "mt-2 border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { size: 22, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: "No trips to map yet" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-[280px] text-[14px] text-[var(--ct2)]", children: "Create a trip and add stops to visualize your daily walking and transit routes." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "primary", onClick: () => navigate("/trips"), children: "Go to Trips" })
    ] }) });
  }
  const tripThemeColor = resolveCoverThemeColor(activeTrip.cover);
  const hasImageCover = isCustomCoverImage(activeTrip.cover);
  const daysChip = getTripDaysChipInfo(activeTrip.startDate, activeTrip.endDate, todayISO);
  const tripDateRangeText = formatDateRange(activeTrip.startDate, activeTrip.endDate);
  const selectedDayIsoDate = typeof selectedDay === "number" && selectedDay > 0 ? getISODateForTripDay(activeTrip.startDate, selectedDay) : "";
  const selectedDayWeather = selectedDayIsoDate ? weatherByIsoDate[selectedDayIsoDate] : void 0;
  const dayTabsContent = /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "glass g-bar soft-shadow rounded-[var(--r-card)] p-1.5 max-w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      role: "tablist",
      "aria-label": "Select itinerary day",
      className: "flex items-stretch gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      children: [
        Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
          const isSelected = selectedDay === dayNum;
          const dateLabel = getDateForTripDay(activeTrip.startDate, dayNum);
          const dayIso = getISODateForTripDay(activeTrip.startDate, dayNum);
          const dayWeather = dayIso ? weatherByIsoDate[dayIso] : void 0;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": isSelected,
              onClick: () => {
                setSelectedDay(dayNum);
                setSelectedPlaceId(null);
              },
              className: [
                "flex flex-col items-center justify-center min-w-[66px] min-[700px]:min-w-[74px] min-h-[44px] px-2.5 min-[700px]:px-3 py-1.5 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-colors",
                isSelected ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--ct)] hover:bg-[var(--surface)]"
              ].join(" "),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[12px] font-bold leading-tight whitespace-nowrap", children: [
                  "Day ",
                  dayNum
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: [
                      "text-[11px] font-medium tabular-nums whitespace-nowrap mt-0.5 inline-flex items-center gap-1",
                      isSelected ? "text-[var(--on-accent)] opacity-85" : "text-[var(--ct2)]"
                    ].join(" "),
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: dateLabel }),
                      dayWeather && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-0.5 font-semibold", children: [
                        renderWeatherIcon(dayWeather.icon, 10),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                          dayWeather.tempMaxC,
                          "°"
                        ] })
                      ] })
                    ]
                  }
                )
              ]
            },
            dayNum
          );
        }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": selectedDay === "all",
            onClick: () => {
              setSelectedDay("all");
              setSelectedPlaceId(null);
            },
            className: [
              "flex flex-col items-center justify-center min-w-[62px] min-[700px]:min-w-[68px] min-h-[44px] px-2.5 min-[700px]:px-3 py-1.5 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-colors",
              selectedDay === "all" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--ct)] hover:bg-[var(--surface)]"
            ].join(" "),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[12px] font-bold leading-tight", children: "All" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: [
                    "text-[11px] font-medium whitespace-nowrap mt-0.5",
                    selectedDay === "all" ? "text-[var(--on-accent)] opacity-85" : "text-[var(--ct2)]"
                  ].join(" "),
                  children: "Full trip"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": selectedDay === 0,
            onClick: () => {
              setSelectedDay(0);
              setSelectedPlaceId(null);
            },
            className: [
              "flex flex-col items-center justify-center min-w-[60px] min-[700px]:min-w-[66px] min-h-[44px] px-2.5 min-[700px]:px-3 py-1.5 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-colors",
              selectedDay === 0 ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--ct)] hover:bg-[var(--surface)]"
            ].join(" "),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[12px] font-bold leading-tight", children: "Ideas" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: [
                    "text-[11px] font-medium whitespace-nowrap mt-0.5",
                    selectedDay === 0 ? "text-[var(--on-accent)] opacity-85" : "text-[var(--ct2)]"
                  ].join(" "),
                  children: "Saved"
                }
              )
            ]
          }
        )
      ]
    }
  ) });
  const routeListHeader = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 shrink-0 flex-wrap", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: routeHeaderTitle }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0 flex-wrap", children: [
      typeof selectedDay === "number" && selectedDay > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
        WeatherChip,
        {
          weather: selectedDayWeather,
          dateISO: selectedDayIsoDate,
          isOffline: isWeatherOffline,
          isRefreshing: isWeatherRefreshing,
          compact: true,
          onRefresh: () => void refreshWeather()
        }
      ),
      !canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL02Chip,
        {
          tone: "neutral",
          className: "!bg-[var(--field)]",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 11, strokeWidth: 2.2 }),
          label: "View only"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL02Chip,
        {
          tone: "accent",
          className: "!bg-[var(--tint)]",
          label: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
            filteredPlaces.length,
            " ",
            filteredPlaces.length === 1 ? "stop" : "stops"
          ] })
        }
      )
    ] })
  ] });
  const routeListBody = filteredPlaces.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pb-5 pt-2 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)]", children: selectedDay === "all" ? "No mapped stops in this trip yet." : selectedDay === 0 ? "No mapped places in Saved Ideas yet." : `No mapped stops on Day ${selectedDay} yet.` }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col px-2.5 pb-3.5 overflow-y-auto flex-1", children: filteredPlaces.map((place, index) => {
    const isSelected = place.id !== void 0 && place.id === selectedPlaceId;
    const subtitle = getPlaceSubtitle(place);
    const categoryMeta = getCategoryMeta(place.category);
    const rightMeta = place.time || categoryMeta.label;
    const nextPlace = selectedDay !== 0 && index < filteredPlaces.length - 1 ? filteredPlaces[index + 1] : null;
    const leg = nextPlace ? estimateTravelLeg(place, nextPlace) : null;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(React.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => {
            if (place.id !== void 0) {
              setSelectedPlaceId(place.id);
              if (mobileSheetDetent === "full") {
                setMobileSheetDetent("half");
              }
            }
          },
          style: isSelected ? { boxShadow: "inset 0 0 0 1.5px var(--accent)" } : void 0,
          className: [
            "w-full text-left px-3 py-2.5 min-h-[var(--h-row)] rounded-[var(--r-field)] flex items-center gap-3 cursor-pointer transition-colors",
            isSelected ? "bg-[var(--surface)]" : "hover:bg-[var(--surface)]"
          ].join(" "),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "inline-flex items-center justify-center w-8 h-8 rounded-full text-[13px] font-bold tabular-nums shrink-0",
                style: {
                  backgroundColor: isSelected ? "var(--accent)" : categoryMeta.color,
                  color: isSelected ? "var(--on-accent)" : "#FFFFFF"
                },
                children: index + 1
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)] truncate leading-snug", children: place.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption truncate", children: subtitle })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-semibold tabular-nums shrink-0", children: rightMeta })
          ]
        }
      ),
      leg && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          "aria-hidden": "true",
          className: "flex items-center gap-3 px-3 py-1 select-none",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 flex justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-[2px] h-5 rounded-full bg-[var(--divider)]" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ct2)] tabular-nums", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--accent)]", children: getTravelLegIcon(leg.mode) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                leg.durationLabel,
                " · ",
                leg.distanceLabel
              ] })
            ] })
          ]
        }
      )
    ] }, place.id ?? `${place.name}-${index}`);
  }) });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex flex-col min-w-0 w-full max-[699px]:h-full max-[699px]:min-h-0 max-[699px]:overflow-hidden min-[700px]:flex-1 min-[700px]:min-h-0 min-[700px]:gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-[700px]:hidden pointer-events-none fixed top-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+4px)] left-[max(12px,env(safe-area-inset-left))] right-[max(12px,env(safe-area-inset-right))] z-20 flex items-center gap-2 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        GlassSelect,
        {
          variant: "pill",
          ariaLabel: "Active Trip",
          label: "Active Trip",
          value: String(activeTripId ?? ""),
          onChange: (nextVal) => {
            setSearchParams({ tripId: nextVal });
            setSelectedPlaceId(null);
          },
          options: trips.map((trip) => ({
            value: String(trip.id ?? ""),
            label: trip.name
          })),
          className: "pointer-events-auto flex-1 min-w-0",
          menuMaxWidth: 240
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "glass",
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(List, { size: 17, strokeWidth: 2 }),
          onClick: () => navigate(`/trips/${activeTrip.id}`),
          className: "pointer-events-auto shrink-0",
          children: "Stops"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col max-[699px]:flex-1 max-[699px]:h-full max-[699px]:min-h-0 min-[700px]:grid min-[700px]:grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_300px] min-[1101px]:grid-cols-[minmax(0,1fr)_380px] min-[900px]:grid-rows-[minmax(0,1fr)] min-[700px]:gap-5 min-[1101px]:gap-7 min-[900px]:flex-1 min-[900px]:min-h-[480px] min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        EL05Card,
        {
          padding: "none",
          className: [
            "relative overflow-hidden min-h-[340px] flex flex-col",
            "max-[699px]:flex-1 max-[699px]:h-full max-[699px]:w-full max-[699px]:!rounded-none max-[699px]:!shadow-none max-[699px]:!bg-transparent",
            "min-[700px]:h-[430px] min-[900px]:h-full min-[900px]:min-h-0"
          ].join(" "),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-none absolute top-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+60px)] left-[max(12px,env(safe-area-inset-left))] right-[calc(58px+max(12px,env(safe-area-inset-right)))] min-[700px]:top-3.5 min-[700px]:left-3.5 min-[700px]:right-[64px] z-10 flex justify-start", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-auto max-w-full", children: dayTabsContent }) }),
            placesLoading || isMapsChecking ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-full min-h-[340px] items-center justify-center max-[699px]:pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+118px)] max-[699px]:pb-[calc(148px+env(safe-area-inset-bottom))]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent",
                role: "status",
                "aria-label": "Loading map"
              }
            ) }) : !isMapsConfigured ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-full min-h-[340px] items-center justify-center p-6 max-[699px]:pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+118px)] max-[699px]:pb-[calc(148px+env(safe-area-inset-bottom))]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                role: "alert",
                className: "glass g-sec soft-shadow rounded-[var(--r-card)] max-w-[440px] p-4 flex items-start gap-3",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { size: 20, strokeWidth: 2 }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[14px] text-[var(--ct)] leading-relaxed", children: [
                    "Google Maps API key is not configured. Set",
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("code", { className: "font-mono text-[12.5px] bg-[var(--surface)] px-1.5 py-0.5 rounded-[var(--r-small)]", children: "GOOGLE_MAPS_API_KEY" }),
                    " ",
                    "(server runtime secret) or",
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("code", { className: "font-mono text-[12.5px] bg-[var(--surface)] px-1.5 py-0.5 rounded-[var(--r-small)]", children: "VITE_GOOGLE_MAPS_API_KEY" }),
                    " ",
                    "to display the interactive map."
                  ] })
                ]
              }
            ) }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
              GoogleMapView,
              {
                filteredPlaces,
                polylinePath,
                selectedDay,
                selectedPlaceId,
                selectedPlace,
                onSelectPlace: setSelectedPlaceId
              }
            )
          ]
        }
      ),
      (() => {
        const isFull = mobileSheetDetent === "full";
        const isCollapsed = mobileSheetDetent === "collapsed";
        const dragState = sheetDragRef.current;
        const liveHeightPx = isSheetDragging && dragState ? Math.max(
          dragState.minHeight,
          Math.min(dragState.viewportHeight, dragState.startHeight - sheetDragDeltaY)
        ) : null;
        const fullProgress = isSheetDragging && dragState && liveHeightPx !== null ? Math.max(
          0,
          Math.min(
            1,
            (liveHeightPx - dragState.viewportHeight * 0.52) / Math.max(120, dragState.viewportHeight * 0.48)
          )
        ) : isFull ? 1 : 0;
        const elevatedFullLayer = isFull || fullProgress > 0.25;
        const borderRadiusPx = Math.round(36 * (1 - fullProgress));
        const handleSheetPointerDown = (e) => {
          var _a;
          if (e.button !== 0 && e.pointerType === "mouse") return;
          const sheetEl = routeSheetRef.current;
          const headerEl = routeSheetHeaderRef.current;
          if (!sheetEl || !headerEl) return;
          const viewportHeight = ((_a = window.visualViewport) == null ? void 0 : _a.height) ?? window.innerHeight ?? 760;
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
            captured: false
          };
        };
        const handleSheetPointerMove = (e) => {
          const state = sheetDragRef.current;
          if (!state || state.pointerId !== e.pointerId) return;
          const rawDelta = e.clientY - state.startY;
          if (!state.captured && Math.abs(rawDelta) > 6) {
            state.captured = true;
            setIsSheetDragging(true);
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
            }
          }
          if (state.captured) {
            setSheetDragDeltaY(rawDelta);
          }
        };
        const handleSheetPointerUp = (e) => {
          const state = sheetDragRef.current;
          if (!state || state.pointerId !== e.pointerId) return;
          const rawDelta = e.clientY - state.startY;
          const elapsed = Math.max(1, Date.now() - state.startTime);
          const velocity = rawDelta / elapsed;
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
            }
            if (rawDelta < -180 || velocity < -0.95) {
              setMobileSheetDetent("full");
            } else if (rawDelta > 200 || velocity > 0.95) {
              setMobileSheetDetent("collapsed");
            } else if (rawDelta < -52 || velocity < -0.4) {
              setMobileSheetDetent((prev) => prev === "collapsed" ? "half" : "full");
            } else if (rawDelta > 52 || velocity > 0.4) {
              setMobileSheetDetent((prev) => prev === "full" ? "half" : "collapsed");
            }
          }
        };
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "section",
          {
            ref: routeSheetRef,
            "aria-label": "Route stops sheet",
            style: {
              height: liveHeightPx !== null ? `${liveHeightPx}px` : isFull ? "100dvh" : void 0,
              maxHeight: isFull || liveHeightPx !== null ? "100dvh" : "calc(52dvh + 76px)",
              borderTopLeftRadius: `${borderRadiusPx}px`,
              borderTopRightRadius: `${borderRadiusPx}px`,
              paddingTop: fullProgress > 0.01 ? `calc(var(--sat, 0px) * ${fullProgress.toFixed(3)})` : void 0,
              paddingBottom: elevatedFullLayer ? "max(20px, var(--sab, 0px))" : "calc(76px + var(--sab, 0px))",
              zIndex: elevatedFullLayer ? 50 : 20,
              transition: isSheetDragging ? "none" : "height var(--t-page) var(--spring-press), max-height var(--t-page) var(--spring-press), border-radius var(--t-page) var(--spring-press), padding-top var(--t-page) var(--spring-press), padding-bottom var(--t-page) var(--spring-press)"
            },
            className: "min-[700px]:hidden fixed inset-x-0 bottom-0 glass g-sheet soft-shadow rounded-b-none overflow-hidden flex flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  ref: routeSheetHeaderRef,
                  type: "button",
                  onPointerDown: handleSheetPointerDown,
                  onPointerMove: handleSheetPointerMove,
                  onPointerUp: handleSheetPointerUp,
                  onPointerCancel: handleSheetPointerUp,
                  onClick: () => {
                    if (sheetSuppressClickRef.current) return;
                    setMobileSheetDetent(
                      (prev) => prev === "collapsed" ? "half" : prev === "full" ? "half" : "collapsed"
                    );
                  },
                  "aria-expanded": !isCollapsed,
                  "aria-label": isFull ? "Collapse route sheet" : isCollapsed ? "Expand route sheet" : "Pull up for full screen or tap to collapse route sheet",
                  className: "w-full px-4 pt-2.5 pb-2.5 flex flex-col gap-2 shrink-0 touch-none cursor-grab active:cursor-grabbing bg-transparent border-0 text-left",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-9 h-1 rounded-full bg-[var(--ct3)] self-center", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full flex items-center justify-between gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide truncate", children: routeHeaderTitle }),
                        isCollapsed ? /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronUp, { size: 15, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { size: 15, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
                        typeof selectedDay === "number" && selectedDay > 0 && selectedDayWeather && /* @__PURE__ */ jsxRuntimeExports.jsx(
                          WeatherChip,
                          {
                            weather: selectedDayWeather,
                            dateISO: selectedDayIsoDate,
                            isOffline: isWeatherOffline,
                            isRefreshing: isWeatherRefreshing,
                            compact: true
                          }
                        ),
                        !canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
                          EL02Chip,
                          {
                            tone: "neutral",
                            className: "!bg-[var(--field)]",
                            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 11, strokeWidth: 2.2 }),
                            label: "View only"
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          EL02Chip,
                          {
                            tone: "accent",
                            className: "!bg-[var(--tint)]",
                            label: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
                              filteredPlaces.length,
                              " ",
                              filteredPlaces.length === 1 ? "stop" : "stops"
                            ] })
                          }
                        )
                      ] })
                    ] }),
                    timeZoneInfo && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ct2)] tabular-nums truncate", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 12, strokeWidth: 2, className: "shrink-0 text-[var(--accent)]", "aria-hidden": "true" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: timeZoneInfo.fullLabel })
                    ] })
                  ]
                }
              ),
              (!isCollapsed || isSheetDragging) && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: [
                    "flex flex-col min-h-0",
                    isFull || liveHeightPx !== null ? "flex-1" : "max-h-[30dvh]"
                  ].join(" "),
                  children: routeListBody
                }
              )
            ]
          }
        );
      })(),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden min-[700px]:flex flex-col gap-4 min-h-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "shrink-0 relative overflow-hidden", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              "aria-hidden": "true",
              className: "pointer-events-none absolute inset-x-0 top-0 h-[84px]",
              style: {
                background: hasImageCover ? `linear-gradient(180deg, color-mix(in srgb, var(--accent) 18%, transparent) 0%, transparent 100%)` : `linear-gradient(180deg, color-mix(in srgb, ${tripThemeColor} 22%, transparent) 0%, transparent 100%)`
              }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex flex-col gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "w-2.5 h-2.5 rounded-full shrink-0",
                    style: {
                      backgroundColor: hasImageCover ? "var(--accent)" : tripThemeColor
                    },
                    "aria-hidden": "true"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide truncate", children: "Active trip" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL02Chip,
                  {
                    tone: daysChip.tone,
                    className: daysChip.tone === "neutral" ? "!bg-[var(--field)]" : "!bg-[var(--tint)]",
                    label: daysChip.label
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL01Button,
                {
                  variant: "tinted",
                  size: "sm",
                  startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(List, { size: 14, strokeWidth: 2 }),
                  onClick: () => navigate(`/trips/${activeTrip.id}`),
                  children: "Stops"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              GlassSelect,
              {
                variant: "pill",
                ariaLabel: "Active Trip",
                label: "Active Trip",
                value: String(activeTripId ?? ""),
                onChange: (nextVal) => {
                  setSearchParams({ tripId: nextVal });
                  setSelectedPlaceId(null);
                },
                options: trips.map((trip) => ({
                  value: String(trip.id ?? ""),
                  label: trip.name
                })),
                className: "w-full",
                menuMaxWidth: 320
              }
            ),
            (activeTrip.destination || tripDateRangeText) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0 text-[12px] font-medium text-[var(--ct2)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                MapPin,
                {
                  size: 13,
                  strokeWidth: 2,
                  className: "shrink-0 text-[var(--accent)]",
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: [activeTrip.destination, tripDateRangeText].filter(Boolean).join(" · ") })
            ] }),
            timeZoneInfo && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "flex items-center gap-1.5 min-w-0 text-[12px] font-medium text-[var(--ct2)] tabular-nums",
                title: timeZoneInfo.ianaZone ?? void 0,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Clock,
                    {
                      size: 13,
                      strokeWidth: 2,
                      className: "shrink-0 text-[var(--accent)]",
                      "aria-hidden": "true"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: timeZoneInfo.fullLabel })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "none", className: "flex flex-col overflow-hidden flex-1 min-h-0", children: [
          routeListHeader,
          routeListBody
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PlaceDetailSheet,
      {
        place: selectedPlace,
        linkedExpense: canViewBudget && (selectedPlace == null ? void 0 : selectedPlace.id) !== void 0 ? expenses.find((e) => e.placeId === selectedPlace.id) : void 0,
        stopIndex: selectedPlaceIndex,
        tripStartDate: activeTrip.startDate,
        lastEditedLabel: activeTrip.cloudId && (selectedPlace == null ? void 0 : selectedPlace.cloudId) ? formatLastEditedBy(
          selectedPlace.updatedBy,
          user == null ? void 0 : user.uid,
          selectedPlaceProfiles
        ) : null,
        onClose: () => setSelectedPlaceId(null),
        onOpenItinerary: (id) => navigate(`/trips/${id}`)
      }
    )
  ] });
};
export {
  MapPage
};
