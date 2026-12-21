import { c as createLucideIcon, r as reactExports, by as APIProviderContext, b3 as useApiLoadingStatus, b4 as APILoadingStatus, aj as React, _ as reactDomExports, bz as useApiIsLoaded, bA as useCallbackRef, bB as __rest, bC as useDeepCompareEffect, bD as logErrorOnce, b6 as useMapsLibrary, bE as useMemoized, bF as usePropBinding, bG as useDomEventListener, bH as useForceUpdate, bI as deepEqual, bJ as useEffectEvent, bK as createSvgIcon, n as jsxRuntimeExports, h as getLocalISODate, aU as formatDatePreference, bL as formatTimePreference, M as MapPin, bM as ShoppingBag, S as Sparkles, ac as TrainFront, a9 as Plane, aa as Hotel, bN as Utensils, aX as CircleCheck, bO as RestaurantIcon, bP as HotelIcon, bQ as FlightIcon, bR as DirectionsTransitIcon, bS as LocalActivityIcon, bT as ShoppingBagIcon } from "./index-8qpYqzyj.js";
const __iconData$2 = {
  name: "camera",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z",
        key: "18u6gg"
      }
    ],
    ["circle", { cx: "12", cy: "13", r: "3", key: "1vg3eu" }]
  ]
};
__iconData$2.node;
const Camera = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "circle-x",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "m15 9-6 6", key: "1uzhvr" }],
    ["path", { d: "m9 9 6 6", key: "z0biqf" }]
  ],
  aliases: ["x-circle"]
};
__iconData$1.node;
const CircleX = createLucideIcon(__iconData$1);
const __iconData = {
  name: "circle",
  size: 24,
  node: [["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]]
};
__iconData.node;
const Circle$1 = createLucideIcon(__iconData);
function useMapEvents(map, props) {
  for (const propName of eventPropNames) {
    const handler = props[propName];
    const eventType = propNameToEventType[propName];
    reactExports.useEffect(() => {
      if (!map)
        return;
      if (!handler)
        return;
      const listener = google.maps.event.addListener(map, eventType, (ev) => {
        const mapEvent = createMapEvent(eventType, map, ev);
        if (mapEvent)
          handler(mapEvent);
      });
      return () => listener.remove();
    }, [map, eventType, handler]);
  }
}
function createMapEvent(type, map, srcEvent) {
  var _a;
  const ev = {
    type,
    map,
    detail: {},
    stoppable: false,
    stop: () => {
    }
  };
  if (cameraEventTypes.includes(type)) {
    const camEvent = ev;
    const center = map.getCenter();
    const zoom = map.getZoom();
    const heading = map.getHeading() || 0;
    const tilt = map.getTilt() || 0;
    const bounds = map.getBounds();
    if (!center || !bounds || !Number.isFinite(zoom)) {
      console.warn("[createEvent] at least one of the values from the map returned undefined. This is not expected to happen. Please report an issue at https://github.com/visgl/react-google-maps/issues/new");
      return null;
    }
    camEvent.detail = {
      center: center.toJSON(),
      zoom,
      heading,
      tilt,
      bounds: bounds.toJSON()
    };
    return camEvent;
  } else if (mouseEventTypes.includes(type)) {
    if (!srcEvent)
      throw new Error("[createEvent] mouse events must provide a srcEvent");
    const mouseEvent = ev;
    mouseEvent.domEvent = srcEvent.domEvent;
    mouseEvent.stoppable = true;
    mouseEvent.stop = () => srcEvent.stop();
    mouseEvent.detail = {
      latLng: ((_a = srcEvent.latLng) === null || _a === void 0 ? void 0 : _a.toJSON()) || null,
      placeId: srcEvent.placeId
    };
    return mouseEvent;
  }
  return ev;
}
const propNameToEventType = {
  onBoundsChanged: "bounds_changed",
  onCenterChanged: "center_changed",
  onClick: "click",
  onContextmenu: "contextmenu",
  onDblclick: "dblclick",
  onDrag: "drag",
  onDragend: "dragend",
  onDragstart: "dragstart",
  onHeadingChanged: "heading_changed",
  onIdle: "idle",
  onIsFractionalZoomEnabledChanged: "isfractionalzoomenabled_changed",
  onMapCapabilitiesChanged: "mapcapabilities_changed",
  onMapTypeIdChanged: "maptypeid_changed",
  onMousemove: "mousemove",
  onMouseout: "mouseout",
  onMouseover: "mouseover",
  onProjectionChanged: "projection_changed",
  onRenderingTypeChanged: "renderingtype_changed",
  onTilesLoaded: "tilesloaded",
  onTiltChanged: "tilt_changed",
  onZoomChanged: "zoom_changed",
  // note: onCameraChanged is an alias for the bounds_changed event,
  // since that is going to be fired in every situation where the camera is
  // updated.
  onCameraChanged: "bounds_changed"
};
const cameraEventTypes = [
  "bounds_changed",
  "center_changed",
  "heading_changed",
  "tilt_changed",
  "zoom_changed"
];
const mouseEventTypes = [
  "click",
  "contextmenu",
  "dblclick",
  "mousemove",
  "mouseout",
  "mouseover"
];
const eventPropNames = Object.keys(propNameToEventType);
const mapOptionKeys = /* @__PURE__ */ new Set([
  "backgroundColor",
  "clickableIcons",
  "controlSize",
  "disableDefaultUI",
  "disableDoubleClickZoom",
  "draggable",
  "draggableCursor",
  "draggingCursor",
  "fullscreenControl",
  "fullscreenControlOptions",
  "gestureHandling",
  "headingInteractionEnabled",
  "isFractionalZoomEnabled",
  "keyboardShortcuts",
  "mapTypeControl",
  "mapTypeControlOptions",
  "mapTypeId",
  "maxZoom",
  "minZoom",
  "noClear",
  "panControl",
  "panControlOptions",
  "restriction",
  "rotateControl",
  "rotateControlOptions",
  "scaleControl",
  "scaleControlOptions",
  "scrollwheel",
  "streetView",
  "streetViewControl",
  "streetViewControlOptions",
  "styles",
  "tiltInteractionEnabled",
  "zoomControl",
  "zoomControlOptions"
]);
function useMapOptions(map, mapProps) {
  const mapOptions = {};
  const keys = Object.keys(mapProps);
  for (const key of keys) {
    if (!mapOptionKeys.has(key))
      continue;
    mapOptions[key] = mapProps[key];
  }
  useDeepCompareEffect(() => {
    if (!map)
      return;
    map.setOptions(mapOptions);
  }, [mapOptions]);
}
function useDeckGLCameraUpdate(map, props) {
  const { viewport, viewState } = props;
  const isDeckGlControlled = !!viewport;
  reactExports.useLayoutEffect(() => {
    if (!map || !viewState)
      return;
    const { latitude, longitude, bearing: heading, pitch: tilt, zoom } = viewState;
    map.moveCamera({
      center: { lat: latitude, lng: longitude },
      heading,
      tilt,
      zoom: zoom + 1
    });
  }, [map, viewState]);
  return isDeckGlControlled;
}
function isLatLngLiteral(obj) {
  if (!obj || typeof obj !== "object")
    return false;
  if (!("lat" in obj && "lng" in obj))
    return false;
  return Number.isFinite(obj.lat) && Number.isFinite(obj.lng);
}
function latLngEquals(a, b) {
  if (!a || !b)
    return false;
  const A = toLatLngLiteral(a);
  const B = toLatLngLiteral(b);
  if (A.lat !== B.lat || A.lng !== B.lng)
    return false;
  return true;
}
function toLatLngLiteral(obj) {
  if (isLatLngLiteral(obj))
    return obj;
  return obj.toJSON();
}
function toLatLngBoundsLiteral(obj) {
  if ("north" in obj && "south" in obj && "east" in obj && "west" in obj) {
    return obj;
  }
  const ne = obj.getNorthEast().toJSON();
  const sw = obj.getSouthWest().toJSON();
  return {
    north: ne.lat,
    east: ne.lng,
    south: sw.lat,
    west: sw.lng
  };
}
function boundsEquals(a, b) {
  if (!a || !b)
    return false;
  const A = toLatLngBoundsLiteral(a);
  const B = toLatLngBoundsLiteral(b);
  return A.north === B.north && A.south === B.south && A.east === B.east && A.west === B.west;
}
function pathEquals(a, b) {
  if (!a || !b)
    return a === b;
  const arrayB = "getArray" in b ? b.getArray() : b;
  if (a.length !== arrayB.length)
    return false;
  for (let i = 0; i < a.length; i++) {
    if (!latLngEquals(a[i], arrayB[i]))
      return false;
  }
  return true;
}
function pathsEquals(a, b) {
  if (!a || !b)
    return a === b;
  const arrayB = "getArray" in b ? b.getArray().map((inner) => inner.getArray()) : b;
  if (a.length !== arrayB.length)
    return false;
  for (let i = 0; i < a.length; i++) {
    if (!pathEquals(a[i], arrayB[i]))
      return false;
  }
  return true;
}
function useMapCameraParams(map, cameraStateRef, mapProps) {
  const center = mapProps.center ? toLatLngLiteral(mapProps.center) : null;
  let lat = null;
  let lng = null;
  if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
    lat = center.lat;
    lng = center.lng;
  }
  const zoom = Number.isFinite(mapProps.zoom) ? mapProps.zoom : null;
  const heading = Number.isFinite(mapProps.heading) ? mapProps.heading : null;
  const tilt = Number.isFinite(mapProps.tilt) ? mapProps.tilt : null;
  reactExports.useLayoutEffect(() => {
    if (!map)
      return;
    const nextCamera = {};
    let needsUpdate = false;
    if (lat !== null && lng !== null && (cameraStateRef.current.center.lat !== lat || cameraStateRef.current.center.lng !== lng)) {
      nextCamera.center = { lat, lng };
      needsUpdate = true;
    }
    if (zoom !== null && cameraStateRef.current.zoom !== zoom) {
      nextCamera.zoom = zoom;
      needsUpdate = true;
    }
    if (heading !== null && cameraStateRef.current.heading !== heading) {
      nextCamera.heading = heading;
      needsUpdate = true;
    }
    if (tilt !== null && cameraStateRef.current.tilt !== tilt) {
      nextCamera.tilt = tilt;
      needsUpdate = true;
    }
    if (needsUpdate) {
      map.moveCamera(nextCamera);
      Object.assign(cameraStateRef.current, nextCamera);
    }
  });
}
const AuthFailureMessage = () => {
  const style = {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    zIndex: 999,
    display: "flex",
    flexFlow: "column nowrap",
    textAlign: "center",
    justifyContent: "center",
    fontSize: ".8rem",
    color: "rgba(0,0,0,0.6)",
    background: "#dddddd",
    padding: "1rem 1.5rem"
  };
  return React.createElement(
    "div",
    { style },
    React.createElement("h2", null, "Error: AuthFailure"),
    React.createElement(
      "p",
      null,
      "A problem with your API key prevents the map from rendering correctly. Please make sure the value of the ",
      React.createElement("code", null, "APIProvider.apiKey"),
      " prop is correct. Check the error-message in the console for further details."
    )
  );
};
function handleBoundsChange(map, ref) {
  const center = map.getCenter();
  const zoom = map.getZoom();
  const heading = map.getHeading() || 0;
  const tilt = map.getTilt() || 0;
  if (!center || !Number.isFinite(zoom)) {
    console.warn("[useTrackedCameraState] at least one of the values from the map returned undefined. This is not expected to happen. Please report an issue at https://github.com/visgl/react-google-maps/issues/new");
    return;
  }
  Object.assign(ref.current, {
    center: center.toJSON(),
    zoom,
    heading,
    tilt
  });
}
function useTrackedCameraStateRef(map) {
  const forceUpdate = useForceUpdate();
  const ref = reactExports.useRef({
    center: { lat: 0, lng: 0 },
    heading: 0,
    tilt: 0,
    zoom: 0
  });
  reactExports.useEffect(() => {
    if (!map)
      return;
    const listener = google.maps.event.addListener(map, "bounds_changed", () => {
      handleBoundsChange(map, ref);
      forceUpdate();
    });
    return () => listener.remove();
  }, [map, forceUpdate]);
  return ref;
}
class CachedMapStack {
  static has(key) {
    return this.entries[key] && this.entries[key].length > 0;
  }
  static pop(key) {
    if (!this.entries[key])
      return null;
    return this.entries[key].pop() || null;
  }
  static push(key, value) {
    if (!this.entries[key])
      this.entries[key] = [];
    this.entries[key].push(value);
  }
}
CachedMapStack.entries = {};
function useMapInstance(props, context) {
  const apiIsLoaded = useApiIsLoaded();
  const [map, setMap] = reactExports.useState(null);
  const [container, containerRef] = useCallbackRef();
  const cameraStateRef = useTrackedCameraStateRef(map);
  const { id, defaultBounds, defaultCenter, defaultZoom, defaultHeading, defaultTilt, reuseMaps, renderingType, colorScheme } = props, mapOptions = __rest(props, ["id", "defaultBounds", "defaultCenter", "defaultZoom", "defaultHeading", "defaultTilt", "reuseMaps", "renderingType", "colorScheme"]);
  const hasZoom = props.zoom !== void 0 || props.defaultZoom !== void 0;
  const hasCenter = props.center !== void 0 || props.defaultCenter !== void 0;
  if (!defaultBounds && (!hasZoom || !hasCenter)) {
    console.warn("<Map> component is missing configuration. You have to provide zoom and center (via the `zoom`/`defaultZoom` and `center`/`defaultCenter` props) or specify the region to show using `defaultBounds`. See https://visgl.github.io/react-google-maps/docs/api-reference/components/map#required");
  }
  if (!mapOptions.center && defaultCenter)
    mapOptions.center = defaultCenter;
  if (!mapOptions.zoom && Number.isFinite(defaultZoom))
    mapOptions.zoom = defaultZoom;
  if (!mapOptions.heading && Number.isFinite(defaultHeading))
    mapOptions.heading = defaultHeading;
  if (!mapOptions.tilt && Number.isFinite(defaultTilt))
    mapOptions.tilt = defaultTilt;
  const customIds = mapOptions.internalUsageAttributionIds;
  if (customIds == null) {
    mapOptions.internalUsageAttributionIds = context.internalUsageAttributionIds;
  } else {
    mapOptions.internalUsageAttributionIds = [
      ...context.internalUsageAttributionIds || [],
      ...customIds
    ];
  }
  for (const key of Object.keys(mapOptions))
    if (mapOptions[key] === void 0)
      delete mapOptions[key];
  const savedMapStateRef = reactExports.useRef(void 0);
  const reuseMapsRef = reactExports.useRef(reuseMaps);
  reactExports.useEffect(() => {
    reuseMapsRef.current = reuseMaps;
  }, [reuseMaps]);
  reactExports.useEffect(
    () => {
      if (!container || !apiIsLoaded)
        return;
      const { addMapInstance, removeMapInstance } = context;
      const { mapId } = props;
      const cacheKey = `${mapId || "default"}:${renderingType || "default"}:${colorScheme || "LIGHT"}`;
      let mapDiv;
      let map2;
      const cachedMap = reuseMapsRef.current && CachedMapStack.has(cacheKey) ? CachedMapStack.pop(cacheKey) : null;
      const cachedMapDiv = cachedMap === null || cachedMap === void 0 ? void 0 : cachedMap.getDiv();
      const reusedMap = cachedMap && cachedMapDiv instanceof Node ? cachedMap : null;
      if (reusedMap) {
        map2 = reusedMap;
        mapDiv = cachedMapDiv;
        container.appendChild(mapDiv);
        map2.setOptions(mapOptions);
        setTimeout(() => map2.moveCamera({}), 0);
      } else {
        if (cachedMap)
          google.maps.event.clearInstanceListeners(cachedMap);
        mapDiv = document.createElement("div");
        mapDiv.style.height = "100%";
        container.appendChild(mapDiv);
        map2 = new google.maps.Map(mapDiv, Object.assign(Object.assign(Object.assign({}, mapOptions), renderingType ? { renderingType } : {}), colorScheme ? { colorScheme } : {}));
      }
      setMap(map2);
      addMapInstance(map2, id);
      if (defaultBounds) {
        const { padding } = defaultBounds, defBounds = __rest(defaultBounds, ["padding"]);
        map2.fitBounds(defBounds, padding);
      } else if (!hasZoom || !hasCenter) {
        map2.fitBounds({ east: 180, west: -180, south: -90, north: 90 });
      }
      if (savedMapStateRef.current) {
        const { mapId: savedMapId, cameraState: savedCameraState } = savedMapStateRef.current;
        if (savedMapId !== mapId) {
          map2.moveCamera(savedCameraState);
        }
      }
      return () => {
        savedMapStateRef.current = {
          mapId,
          // eslint-disable-next-line react-hooks/exhaustive-deps
          cameraState: cameraStateRef.current
        };
        mapDiv.remove();
        if (reuseMapsRef.current) {
          CachedMapStack.push(cacheKey, map2);
        } else {
          google.maps.event.clearInstanceListeners(map2);
        }
        setMap(null);
        removeMapInstance(id);
      };
    },
    // some dependencies are ignored in the list below:
    //  - defaultBounds and the default* camera props will only be used once, and
    //    changes should be ignored
    //  - mapOptions has special hooks that take care of updating the options
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      container,
      apiIsLoaded,
      id,
      // these props can't be changed after initialization and require a new
      // instance to be created
      props.mapId,
      props.renderingType,
      props.colorScheme
    ]
  );
  return [map, containerRef, cameraStateRef];
}
const GoogleMapsContext = React.createContext(null);
const ColorScheme = {
  DARK: "DARK",
  LIGHT: "LIGHT"
};
const Map = (props) => {
  const { children, id, className, style } = props;
  const context = reactExports.useContext(APIProviderContext);
  const loadingStatus = useApiLoadingStatus();
  if (!context) {
    throw new Error("<Map> can only be used inside an <ApiProvider> component.");
  }
  const [map, mapRef, cameraStateRef] = useMapInstance(props, context);
  useMapCameraParams(map, cameraStateRef, props);
  useMapEvents(map, props);
  useMapOptions(map, props);
  const isDeckGlControlled = useDeckGLCameraUpdate(map, props);
  const isControlledExternally = !!props.controlled;
  reactExports.useEffect(() => {
    if (!map)
      return;
    if (isDeckGlControlled) {
      map.setOptions({ disableDefaultUI: true });
    }
    if (isDeckGlControlled || isControlledExternally) {
      map.setOptions({
        gestureHandling: "none",
        keyboardShortcuts: false
      });
    }
    return () => {
      map.setOptions({
        gestureHandling: props.gestureHandling,
        keyboardShortcuts: props.keyboardShortcuts
      });
    };
  }, [
    map,
    isDeckGlControlled,
    isControlledExternally,
    props.gestureHandling,
    props.keyboardShortcuts
  ]);
  const center = props.center ? toLatLngLiteral(props.center) : null;
  let lat = null;
  let lng = null;
  if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
    lat = center.lat;
    lng = center.lng;
  }
  const cameraOptions = reactExports.useMemo(() => {
    var _a, _b, _c;
    return {
      center: { lat: lat !== null && lat !== void 0 ? lat : 0, lng: lng !== null && lng !== void 0 ? lng : 0 },
      zoom: (_a = props.zoom) !== null && _a !== void 0 ? _a : 0,
      heading: (_b = props.heading) !== null && _b !== void 0 ? _b : 0,
      tilt: (_c = props.tilt) !== null && _c !== void 0 ? _c : 0
    };
  }, [lat, lng, props.zoom, props.heading, props.tilt]);
  reactExports.useLayoutEffect(() => {
    if (!map || !isControlledExternally)
      return;
    map.moveCamera(cameraOptions);
    const listener = map.addListener("bounds_changed", () => {
      map.moveCamera(cameraOptions);
    });
    return () => listener.remove();
  }, [map, isControlledExternally, cameraOptions]);
  const combinedStyle = reactExports.useMemo(() => Object.assign({
    width: "100%",
    height: "100%",
    position: "relative",
    // when using deckgl, the map should be sent to the back
    zIndex: isDeckGlControlled ? -1 : 0
  }, style), [style, isDeckGlControlled]);
  const contextValue = reactExports.useMemo(() => ({ map }), [map]);
  if (loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return React.createElement(
      "div",
      { style: Object.assign({ position: "relative" }, className ? {} : combinedStyle), className },
      React.createElement(AuthFailureMessage, null)
    );
  }
  return React.createElement("div", Object.assign({ ref: mapRef, "data-testid": "map", style: className ? void 0 : combinedStyle, className }, id ? { id } : {}), map ? React.createElement(GoogleMapsContext.Provider, { value: contextValue }, children) : null);
};
Map.deckGLViewProps = true;
const useMap = (id = null) => {
  const ctx = reactExports.useContext(APIProviderContext);
  const { map } = reactExports.useContext(GoogleMapsContext) || {};
  if (ctx === null) {
    logErrorOnce("useMap(): failed to retrieve APIProviderContext. Make sure that the <APIProvider> component exists and that the component you are calling `useMap()` from is a sibling of the <APIProvider>.");
    return null;
  }
  const { mapInstances } = ctx;
  if (id !== null)
    return mapInstances[id] || null;
  if (map)
    return map;
  return mapInstances["default"] || null;
};
const noop = () => {
};
function useMapsEventListener(target, name, callback) {
  const eventFn = useEffectEvent(callback !== null && callback !== void 0 ? callback : noop);
  const isCallbackDefined = Boolean(callback);
  reactExports.useEffect(() => {
    if (!target || !name || !isCallbackDefined)
      return;
    const listener = google.maps.event.addListener(target, name, eventFn);
    return () => listener.remove();
  }, [target, name, isCallbackDefined]);
}
class GlobalStyleManager {
  constructor() {
    this.renderedStyles = /* @__PURE__ */ new Set();
    this.styleElement = null;
  }
  getStyleElement() {
    if (!this.styleElement) {
      this.styleElement = document.createElement("style");
      this.styleElement.setAttribute("data-rgm-anchor-styles", "");
      document.head.appendChild(this.styleElement);
    }
    return this.styleElement;
  }
  addAdvancedMarkerPointerEventsOverwrite() {
    if (this.renderedStyles.has("marker-pointer-events")) {
      return;
    }
    const styleElement = this.getStyleElement();
    styleElement.textContent += `
      gmp-advanced-marker[data-origin='rgm'] {
        pointer-events: none !important;
      }
    `;
    this.renderedStyles.add("marker-pointer-events");
  }
  cleanup() {
    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
      this.renderedStyles.clear();
    }
  }
}
const globalStyleManager = new GlobalStyleManager();
function isVersionGreaterEqual(major, minor) {
  var _a;
  if (!((_a = google === null || google === void 0 ? void 0 : google.maps) === null || _a === void 0 ? void 0 : _a.version))
    return void 0;
  const version = google.maps.version.split(".");
  const currentMajor = parseInt(version[0], 10);
  const currentMinor = parseInt(version[1], 10);
  return currentMajor > major || currentMajor === major && currentMinor >= minor;
}
const AdvancedMarkerContext = React.createContext(null);
const AdvancedMarkerAnchorPoint = {
  BOTTOM: ["50%", "100%"]
};
const AdvancedMarker = reactExports.forwardRef((props, ref) => {
  const { children, style, className, anchorPoint } = props;
  const [marker, contentContainer] = useAdvancedMarker(props);
  const advancedMarkerContextValue = reactExports.useMemo(() => marker ? { marker } : null, [marker]);
  reactExports.useImperativeHandle(ref, () => marker, [marker]);
  if (!contentContainer)
    return null;
  return React.createElement(AdvancedMarkerContext.Provider, { value: advancedMarkerContextValue }, reactDomExports.createPortal(React.createElement(MarkerContent, { anchorPoint, styles: style, className }, children), contentContainer));
});
AdvancedMarker.displayName = "AdvancedMarker";
function isElementNode(node) {
  return node.nodeType === Node.ELEMENT_NODE;
}
const MarkerContent = ({ children, styles, className }) => {
  return React.createElement("div", { className, style: styles }, children);
};
function useAdvancedMarker(props) {
  const [marker, setMarker] = reactExports.useState(null);
  const [contentContainer, setContentContainer] = reactExports.useState(null);
  const map = useMap();
  const markerLibrary = useMapsLibrary("marker");
  const { children, onClick, onKeyDown, onKeyUp, className, onMouseEnter, onMouseLeave, onDrag, onDragStart, onDragEnd, collisionBehavior, clickable, draggable, position, title, zIndex, anchorPoint, anchorLeft, anchorTop } = props;
  const numChildren = reactExports.Children.count(children);
  reactExports.useEffect(() => {
    if (!map || !markerLibrary)
      return;
    const newMarker = new markerLibrary.AdvancedMarkerElement();
    newMarker.map = map;
    setMarker(newMarker);
    let contentElement = null;
    if (numChildren > 0) {
      contentElement = document.createElement("div");
      newMarker.content = contentElement;
      setContentContainer(contentElement);
    }
    return () => {
      newMarker.map = null;
      contentElement === null || contentElement === void 0 ? void 0 : contentElement.remove();
      setMarker(null);
      setContentContainer(null);
    };
  }, [map, markerLibrary, numChildren]);
  reactExports.useEffect(() => {
    if (!(marker === null || marker === void 0 ? void 0 : marker.content) || !isElementNode(marker.content) || numChildren > 0)
      return;
    marker.content.className = className !== null && className !== void 0 ? className : "";
  }, [marker, className, numChildren]);
  useAdvancedMarkerAnchoring(marker, anchorPoint, anchorLeft, anchorTop, numChildren > 0);
  usePropBinding(marker, "position", position);
  usePropBinding(marker, "title", title !== null && title !== void 0 ? title : "");
  usePropBinding(marker, "zIndex", zIndex);
  usePropBinding(marker, "collisionBehavior", collisionBehavior);
  reactExports.useEffect(() => {
    if (!marker)
      return;
    if (draggable !== void 0)
      marker.gmpDraggable = draggable;
    else if (onDrag || onDragStart || onDragEnd)
      marker.gmpDraggable = true;
    else
      marker.gmpDraggable = false;
  }, [marker, draggable, onDrag, onDragEnd, onDragStart]);
  reactExports.useEffect(() => {
    if (!marker)
      return;
    const gmpClickable = clickable !== void 0 ? clickable : Boolean(onClick) || Boolean(onKeyDown) || Boolean(onKeyUp) || Boolean(onMouseEnter) || Boolean(onMouseLeave);
    marker.gmpClickable = gmpClickable;
    if ((marker === null || marker === void 0 ? void 0 : marker.content) && isElementNode(marker.content)) {
      marker.content.style.pointerEvents = gmpClickable ? "all" : "none";
      marker.content.style.cursor = gmpClickable && onClick ? "pointer" : "";
    }
  }, [
    marker,
    clickable,
    onClick,
    onKeyDown,
    onKeyUp,
    onMouseEnter,
    onMouseLeave
  ]);
  useMapsEventListener(marker, "drag", onDrag);
  useMapsEventListener(marker, "dragstart", onDragStart);
  useMapsEventListener(marker, "dragend", onDragEnd);
  useDomEventListener(marker, "gmp-click", onClick);
  useDomEventListener(marker, "keydown", onKeyDown);
  useDomEventListener(marker, "keyup", onKeyUp);
  useDomEventListener(marker, "mouseenter", onMouseEnter);
  useDomEventListener(marker, "mouseleave", onMouseLeave);
  return [marker, contentContainer];
}
function useAdvancedMarkerAnchoring(marker, anchorPoint, anchorLeft, anchorTop, hasChildren) {
  reactExports.useEffect(() => {
    if (!marker || !hasChildren)
      return;
    const anchorOptionsSupported = isVersionGreaterEqual(3, 62);
    const contentElement = marker.content;
    if (!contentElement || !isElementNode(contentElement))
      return;
    if (anchorLeft !== void 0 || anchorTop !== void 0) {
      if (!anchorOptionsSupported) {
        console.warn(`AdvancedMarker: The anchorLeft and anchorTop props are only supported in Google Maps API version 3.62 and above. The current version is ${google.maps.version}.`);
      }
      marker.anchorLeft = anchorLeft;
      marker.anchorTop = anchorTop;
      if (anchorPoint !== void 0) {
        console.warn("AdvancedMarker: the anchorPoint prop is ignored when anchorLeft and/or anchorTop are set.");
      }
      return;
    }
    if (anchorPoint !== void 0) {
      const [x, y] = anchorPoint !== null && anchorPoint !== void 0 ? anchorPoint : AdvancedMarkerAnchorPoint["BOTTOM"];
      const translateX = `calc(-1 * ${x})`;
      const translateY = `calc(-1 * ${y})`;
      if (anchorOptionsSupported) {
        marker.anchorLeft = translateX;
        marker.anchorTop = translateY;
        contentElement.style.transform = "";
      } else {
        contentElement.style.transform = `translate(50%, 100%) translate(${translateX}, ${translateY})`;
        marker.dataset.origin = "rgm";
        globalStyleManager.addAdvancedMarkerPointerEventsOverwrite();
      }
    }
  }, [marker, anchorPoint, anchorLeft, anchorTop, hasChildren]);
}
const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const UNSET = null;
function getChangedOptions(nextOptions, trackedOptions) {
  let changedOptions = null;
  const keys = /* @__PURE__ */ new Set([
    ...Object.keys(trackedOptions),
    ...Object.keys(nextOptions)
  ]);
  for (const key of keys) {
    if (!hasOwn(nextOptions, key)) {
      changedOptions !== null && changedOptions !== void 0 ? changedOptions : changedOptions = /* @__PURE__ */ Object.create(null);
      changedOptions[key] = UNSET;
      continue;
    }
    if (hasOwn(trackedOptions, key) && deepEqual(trackedOptions[key], nextOptions[key]))
      continue;
    changedOptions !== null && changedOptions !== void 0 ? changedOptions : changedOptions = /* @__PURE__ */ Object.create(null);
    changedOptions[key] = nextOptions[key];
  }
  return changedOptions;
}
function snapshotOptions(value) {
  if (Array.isArray(value))
    return value.map((entry) => snapshotOptions(entry));
  if (value === null || typeof value !== "object")
    return value;
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype)
    return value;
  const copy = {};
  for (const key of Object.keys(value))
    copy[key] = snapshotOptions(value[key]);
  return copy;
}
const appliedOptionsByObject = /* @__PURE__ */ new WeakMap();
function setMapObjectOptions(object, options, { alreadyApplied = false } = {}) {
  var _a;
  if (alreadyApplied) {
    appliedOptionsByObject.set(object, snapshotOptions(options));
    return;
  }
  const appliedOptions = (_a = appliedOptionsByObject.get(object)) !== null && _a !== void 0 ? _a : {};
  const changedOptions = getChangedOptions(options, appliedOptions);
  if (!changedOptions)
    return;
  object.setOptions(changedOptions);
  appliedOptionsByObject.set(object, snapshotOptions(options));
}
function useCircle(props) {
  var _a, _b, _c;
  const { onClick, onDrag, onDragStart, onDragEnd, onMouseOver, onMouseOut, onRadiusChanged, onCenterChanged, center, defaultCenter, radius, defaultRadius } = props, destructuredOptions = __rest(props, ["onClick", "onDrag", "onDragStart", "onDragEnd", "onMouseOver", "onMouseOut", "onRadiusChanged", "onCenterChanged", "center", "defaultCenter", "radius", "defaultRadius"]);
  const [circle, setCircle] = reactExports.useState(null);
  const map = useMap();
  const circleOptions = useMemoized(Object.assign(Object.assign({}, destructuredOptions), { clickable: (_a = destructuredOptions.clickable) !== null && _a !== void 0 ? _a : Boolean(onClick), draggable: (_b = destructuredOptions.draggable) !== null && _b !== void 0 ? _b : Boolean(onDrag || onDragStart || onDragEnd || onCenterChanged), editable: (_c = destructuredOptions.editable) !== null && _c !== void 0 ? _c : Boolean(onRadiusChanged) }), deepEqual);
  reactExports.useEffect(() => {
    if (!map) {
      if (map === void 0)
        console.error("<Circle> has to be inside a Map component.");
      return;
    }
    const newCircle = new google.maps.Circle(Object.assign(Object.assign({}, circleOptions), { center: center !== null && center !== void 0 ? center : defaultCenter, radius: radius !== null && radius !== void 0 ? radius : defaultRadius }));
    setMapObjectOptions(newCircle, circleOptions, { alreadyApplied: true });
    newCircle.setMap(map);
    setCircle(newCircle);
    return () => {
      newCircle.setMap(null);
      setCircle(null);
    };
  }, [map]);
  useMapsEventListener(circle, "click", onClick);
  useMapsEventListener(circle, "drag", onDrag);
  useMapsEventListener(circle, "dragstart", onDragStart);
  useMapsEventListener(circle, "dragend", onDragEnd);
  useMapsEventListener(circle, "mouseover", onMouseOver);
  useMapsEventListener(circle, "mouseout", onMouseOut);
  useMapsEventListener(circle, "radius_changed", onRadiusChanged ? () => {
    const newRadius = circle === null || circle === void 0 ? void 0 : circle.getRadius();
    if (newRadius !== void 0)
      onRadiusChanged(newRadius);
  } : null);
  useMapsEventListener(circle, "center_changed", onCenterChanged ? () => {
    onCenterChanged(circle === null || circle === void 0 ? void 0 : circle.getCenter());
  } : null);
  reactExports.useEffect(() => {
    if (!circle)
      return;
    setMapObjectOptions(circle, circleOptions);
  }, [circle, circleOptions]);
  reactExports.useEffect(() => {
    if (!circle || !center)
      return;
    if (!latLngEquals(center, circle.getCenter())) {
      circle.setCenter(center);
    }
  }, [circle, center]);
  reactExports.useEffect(() => {
    if (!circle || radius === void 0)
      return;
    if (radius !== circle.getRadius()) {
      circle.setRadius(radius);
    }
  }, [circle, radius]);
  return circle;
}
const Circle = reactExports.forwardRef((props, ref) => {
  const circle = useCircle(props);
  reactExports.useImperativeHandle(ref, () => circle, [circle]);
  return React.createElement(React.Fragment, null);
});
Circle.displayName = "Circle";
function getPathsArray(polygon) {
  const mvcPaths = polygon.getPaths();
  const result = [];
  for (let i = 0; i < mvcPaths.getLength(); i++) {
    result.push(mvcPaths.getAt(i).getArray());
  }
  return result;
}
function usePolygon(props) {
  var _a, _b, _c;
  const { onClick, onDrag, onDragStart, onDragEnd, onMouseOver, onMouseOut, onPathsChanged, polygon: externalPolygon, encodedPaths, paths, defaultPaths } = props, destructuredOptions = __rest(props, ["onClick", "onDrag", "onDragStart", "onDragEnd", "onMouseOver", "onMouseOut", "onPathsChanged", "polygon", "encodedPaths", "paths", "defaultPaths"]);
  const [polygon, setPolygon] = reactExports.useState(null);
  const map = useMap();
  const geometryLibrary = useMapsLibrary("geometry");
  const isUpdatingRef = reactExports.useRef(false);
  const polygonOptions = useMemoized(Object.assign(Object.assign({}, destructuredOptions), { clickable: (_a = destructuredOptions.clickable) !== null && _a !== void 0 ? _a : Boolean(onClick), draggable: (_b = destructuredOptions.draggable) !== null && _b !== void 0 ? _b : Boolean(onDrag || onDragStart || onDragEnd || onPathsChanged), editable: (_c = destructuredOptions.editable) !== null && _c !== void 0 ? _c : Boolean(onPathsChanged) }), deepEqual);
  reactExports.useEffect(() => {
    if (!map) {
      if (map === void 0)
        console.error("<Polygon> has to be inside a Map component.");
      return;
    }
    let instance;
    if (externalPolygon) {
      instance = externalPolygon;
      const initialPaths = paths !== null && paths !== void 0 ? paths : defaultPaths;
      if (initialPaths && Array.isArray(initialPaths)) {
        instance.setPaths(initialPaths);
      }
      instance.setOptions(polygonOptions);
    } else {
      const initialPaths = paths !== null && paths !== void 0 ? paths : defaultPaths;
      const polygonOptionsWithPaths = Object.assign({}, polygonOptions);
      if (initialPaths && Array.isArray(initialPaths)) {
        polygonOptionsWithPaths.paths = initialPaths;
      }
      instance = new google.maps.Polygon(polygonOptionsWithPaths);
    }
    setMapObjectOptions(instance, polygonOptions, { alreadyApplied: true });
    instance.setMap(map);
    setPolygon(instance);
    return () => {
      instance.setMap(null);
      setPolygon(null);
    };
  }, [map, externalPolygon]);
  useMapsEventListener(polygon, "click", onClick);
  useMapsEventListener(polygon, "drag", onDrag);
  useMapsEventListener(polygon, "dragstart", onDragStart);
  useMapsEventListener(polygon, "mouseover", onMouseOver);
  useMapsEventListener(polygon, "mouseout", onMouseOut);
  useMapsEventListener(polygon, "dragend", (e) => {
    onDragEnd === null || onDragEnd === void 0 ? void 0 : onDragEnd(e);
    if (onPathsChanged && polygon && !isUpdatingRef.current) {
      onPathsChanged(getPathsArray(polygon));
    }
  });
  reactExports.useEffect(() => {
    if (!polygon || !onPathsChanged)
      return;
    const listeners = [];
    const mvcPaths = polygon.getPaths();
    if (typeof mvcPaths.getLength !== "function" || typeof mvcPaths.getAt !== "function") {
      return;
    }
    const handlePathsChange = () => {
      if (!isUpdatingRef.current) {
        onPathsChanged(getPathsArray(polygon));
      }
    };
    const subscribeToInnerPath = (innerPath) => {
      listeners.push(google.maps.event.addListener(innerPath, "insert_at", handlePathsChange));
      listeners.push(google.maps.event.addListener(innerPath, "remove_at", handlePathsChange));
      listeners.push(google.maps.event.addListener(innerPath, "set_at", handlePathsChange));
    };
    for (let i = 0; i < mvcPaths.getLength(); i++) {
      subscribeToInnerPath(mvcPaths.getAt(i));
    }
    listeners.push(google.maps.event.addListener(mvcPaths, "insert_at", (index) => {
      subscribeToInnerPath(mvcPaths.getAt(index));
      handlePathsChange();
    }));
    listeners.push(google.maps.event.addListener(mvcPaths, "set_at", (index) => {
      subscribeToInnerPath(mvcPaths.getAt(index));
      handlePathsChange();
    }));
    listeners.push(google.maps.event.addListener(mvcPaths, "remove_at", handlePathsChange));
    return () => {
      listeners.forEach((listener) => listener.remove());
    };
  }, [
    polygon,
    onPathsChanged,
    paths,
    encodedPaths,
    polygonOptions.editable,
    polygonOptions.draggable
  ]);
  reactExports.useEffect(() => {
    if (!polygon)
      return;
    setMapObjectOptions(polygon, polygonOptions);
  }, [polygon, polygonOptions]);
  reactExports.useEffect(() => {
    if (!polygon || !paths)
      return;
    if (!Array.isArray(paths))
      return;
    const firstPath = paths[0];
    const normalizedPaths = Array.isArray(firstPath) ? paths : [paths];
    const currentPaths = polygon.getPaths();
    if (!pathsEquals(normalizedPaths, currentPaths)) {
      isUpdatingRef.current = true;
      polygon.setPaths(paths);
      isUpdatingRef.current = false;
    }
  }, [polygon, paths]);
  reactExports.useEffect(() => {
    if (!polygon || !encodedPaths || !geometryLibrary)
      return;
    isUpdatingRef.current = true;
    const decodedPaths = encodedPaths.map((encodedPath) => geometryLibrary.encoding.decodePath(encodedPath));
    polygon.setPaths(decodedPaths);
    isUpdatingRef.current = false;
  }, [polygon, encodedPaths, geometryLibrary]);
  return polygon;
}
const Polygon = reactExports.forwardRef((props, ref) => {
  const polygon = usePolygon(props);
  reactExports.useImperativeHandle(ref, () => polygon, [polygon]);
  return React.createElement(React.Fragment, null);
});
Polygon.displayName = "Polygon";
function usePolyline(props) {
  var _a, _b, _c;
  const { onClick, onDrag, onDragStart, onDragEnd, onMouseOver, onMouseOut, onPathChanged, polyline: externalPolyline, encodedPath, path, defaultPath } = props, destructuredOptions = __rest(props, ["onClick", "onDrag", "onDragStart", "onDragEnd", "onMouseOver", "onMouseOut", "onPathChanged", "polyline", "encodedPath", "path", "defaultPath"]);
  const [polyline, setPolyline] = reactExports.useState(null);
  const map = useMap();
  const geometryLibrary = useMapsLibrary("geometry");
  const isUpdatingRef = reactExports.useRef(false);
  const polylineOptions = useMemoized(Object.assign(Object.assign({}, destructuredOptions), { clickable: (_a = destructuredOptions.clickable) !== null && _a !== void 0 ? _a : Boolean(onClick), draggable: (_b = destructuredOptions.draggable) !== null && _b !== void 0 ? _b : Boolean(onDrag || onDragStart || onDragEnd || onPathChanged), editable: (_c = destructuredOptions.editable) !== null && _c !== void 0 ? _c : Boolean(onPathChanged) }), deepEqual);
  reactExports.useEffect(() => {
    if (!map) {
      if (map === void 0)
        console.error("<Polyline> has to be inside a Map component.");
      return;
    }
    let instance;
    if (externalPolyline) {
      instance = externalPolyline;
      const initialPath = path !== null && path !== void 0 ? path : defaultPath;
      if (initialPath && Array.isArray(initialPath)) {
        instance.setPath(initialPath);
      }
      instance.setOptions(polylineOptions);
    } else {
      const initialPath = path !== null && path !== void 0 ? path : defaultPath;
      const polylineOptionsWithPath = Object.assign({}, polylineOptions);
      if (initialPath && Array.isArray(initialPath)) {
        polylineOptionsWithPath.path = initialPath;
      }
      instance = new google.maps.Polyline(polylineOptionsWithPath);
    }
    setMapObjectOptions(instance, polylineOptions, { alreadyApplied: true });
    instance.setMap(map);
    setPolyline(instance);
    return () => {
      instance.setMap(null);
      setPolyline(null);
    };
  }, [map, externalPolyline]);
  useMapsEventListener(polyline, "click", onClick);
  useMapsEventListener(polyline, "drag", onDrag);
  useMapsEventListener(polyline, "dragstart", onDragStart);
  useMapsEventListener(polyline, "mouseover", onMouseOver);
  useMapsEventListener(polyline, "mouseout", onMouseOut);
  useMapsEventListener(polyline, "dragend", (e) => {
    onDragEnd === null || onDragEnd === void 0 ? void 0 : onDragEnd(e);
    if (onPathChanged && polyline && !isUpdatingRef.current) {
      onPathChanged(polyline.getPath().getArray());
    }
  });
  reactExports.useEffect(() => {
    if (!polyline || !onPathChanged)
      return;
    const mvcPath = polyline.getPath();
    if (!mvcPath)
      return;
    const handlePathChange = () => {
      if (!isUpdatingRef.current) {
        onPathChanged(mvcPath.getArray());
      }
    };
    const listeners = [
      google.maps.event.addListener(mvcPath, "insert_at", handlePathChange),
      google.maps.event.addListener(mvcPath, "remove_at", handlePathChange),
      google.maps.event.addListener(mvcPath, "set_at", handlePathChange)
    ];
    return () => {
      listeners.forEach((listener) => listener.remove());
    };
  }, [
    polyline,
    onPathChanged,
    path,
    encodedPath,
    polylineOptions.editable,
    polylineOptions.draggable
  ]);
  reactExports.useEffect(() => {
    if (!polyline)
      return;
    setMapObjectOptions(polyline, polylineOptions);
  }, [polyline, polylineOptions]);
  reactExports.useEffect(() => {
    if (!polyline || !path)
      return;
    const currentPath = polyline.getPath();
    if (!pathEquals(path, currentPath)) {
      isUpdatingRef.current = true;
      polyline.setPath(path);
      isUpdatingRef.current = false;
    }
  }, [polyline, path]);
  reactExports.useEffect(() => {
    if (!polyline || !encodedPath || !geometryLibrary)
      return;
    isUpdatingRef.current = true;
    const decodedPath = geometryLibrary.encoding.decodePath(encodedPath);
    polyline.setPath(decodedPath);
    isUpdatingRef.current = false;
  }, [polyline, encodedPath, geometryLibrary]);
  return polyline;
}
const Polyline = reactExports.forwardRef((props, ref) => {
  const polyline = usePolyline(props);
  reactExports.useImperativeHandle(ref, () => polyline, [polyline]);
  return React.createElement(React.Fragment, null);
});
Polyline.displayName = "Polyline";
function useMarker(props) {
  const [marker, setMarker] = reactExports.useState(null);
  const map = useMap();
  const { onClick, onDrag, onDragStart, onDragEnd, onMouseOver, onMouseOut } = props, markerOptions = __rest(props, ["onClick", "onDrag", "onDragStart", "onDragEnd", "onMouseOver", "onMouseOut"]);
  const { position, draggable } = markerOptions;
  reactExports.useEffect(() => {
    if (!map) {
      if (map === void 0)
        console.error("<Marker> has to be inside a Map component.");
      return;
    }
    const newMarker = new google.maps.Marker(markerOptions);
    newMarker.setMap(map);
    setMarker(newMarker);
    return () => {
      newMarker.setMap(null);
      setMarker(null);
    };
  }, [map]);
  reactExports.useEffect(() => {
    if (!marker)
      return;
    const m = marker;
    const gme = google.maps.event;
    if (onClick)
      gme.addListener(m, "click", onClick);
    if (onDrag)
      gme.addListener(m, "drag", onDrag);
    if (onDragStart)
      gme.addListener(m, "dragstart", onDragStart);
    if (onDragEnd)
      gme.addListener(m, "dragend", onDragEnd);
    if (onMouseOver)
      gme.addListener(m, "mouseover", onMouseOver);
    if (onMouseOut)
      gme.addListener(m, "mouseout", onMouseOut);
    marker.setDraggable(Boolean(draggable));
    return () => {
      gme.clearInstanceListeners(m);
    };
  }, [
    marker,
    draggable,
    onClick,
    onDrag,
    onDragStart,
    onDragEnd,
    onMouseOver,
    onMouseOut
  ]);
  reactExports.useEffect(() => {
    if (!marker)
      return;
    if (markerOptions)
      marker.setOptions(markerOptions);
  }, [marker, markerOptions]);
  reactExports.useEffect(() => {
    if (draggable || !position || !marker)
      return;
    marker.setPosition(position);
  }, [draggable, position, marker]);
  return marker;
}
const Marker = reactExports.forwardRef((props, ref) => {
  const marker = useMarker(props);
  reactExports.useImperativeHandle(ref, () => marker, [marker]);
  return React.createElement(React.Fragment, null);
});
Marker.displayName = "Marker";
function useRectangle(props) {
  var _a, _b, _c;
  const { onClick, onDrag, onDragStart, onDragEnd, onMouseOver, onMouseOut, onBoundsChanged, bounds, defaultBounds } = props, destructuredOptions = __rest(props, ["onClick", "onDrag", "onDragStart", "onDragEnd", "onMouseOver", "onMouseOut", "onBoundsChanged", "bounds", "defaultBounds"]);
  const [rectangle, setRectangle] = reactExports.useState(null);
  const map = useMap();
  const rectangleOptions = useMemoized(Object.assign(Object.assign({}, destructuredOptions), { clickable: (_a = destructuredOptions.clickable) !== null && _a !== void 0 ? _a : Boolean(onClick), draggable: (_b = destructuredOptions.draggable) !== null && _b !== void 0 ? _b : Boolean(onDrag || onDragStart || onDragEnd || onBoundsChanged), editable: (_c = destructuredOptions.editable) !== null && _c !== void 0 ? _c : Boolean(onBoundsChanged) }), deepEqual);
  reactExports.useEffect(() => {
    if (!map) {
      if (map === void 0)
        console.error("<Rectangle> has to be inside a Map component.");
      return;
    }
    const newRectangle = new google.maps.Rectangle(Object.assign(Object.assign({}, rectangleOptions), { bounds: bounds !== null && bounds !== void 0 ? bounds : defaultBounds }));
    setMapObjectOptions(newRectangle, rectangleOptions, { alreadyApplied: true });
    newRectangle.setMap(map);
    setRectangle(newRectangle);
    return () => {
      newRectangle.setMap(null);
      setRectangle(null);
    };
  }, [map]);
  useMapsEventListener(rectangle, "click", onClick);
  useMapsEventListener(rectangle, "drag", onDrag);
  useMapsEventListener(rectangle, "dragstart", onDragStart);
  useMapsEventListener(rectangle, "dragend", onDragEnd);
  useMapsEventListener(rectangle, "mouseover", onMouseOver);
  useMapsEventListener(rectangle, "mouseout", onMouseOut);
  useMapsEventListener(rectangle, "bounds_changed", onBoundsChanged ? () => {
    onBoundsChanged(rectangle === null || rectangle === void 0 ? void 0 : rectangle.getBounds());
  } : null);
  reactExports.useEffect(() => {
    if (!rectangle)
      return;
    setMapObjectOptions(rectangle, rectangleOptions);
  }, [rectangle, rectangleOptions]);
  reactExports.useEffect(() => {
    if (!rectangle || !bounds)
      return;
    if (!boundsEquals(bounds, rectangle.getBounds())) {
      rectangle.setBounds(bounds);
    }
  }, [rectangle, bounds]);
  return rectangle;
}
const Rectangle = reactExports.forwardRef((props, ref) => {
  const rectangle = useRectangle(props);
  reactExports.useImperativeHandle(ref, () => rectangle, [
    rectangle
  ]);
  return React.createElement(React.Fragment, null);
});
Rectangle.displayName = "Rectangle";
function extractFirstName(displayName, fallback = "Member") {
  const clean = displayName == null ? void 0 : displayName.trim();
  if (!clean) return fallback;
  const first = clean.split(/\s+/)[0];
  return first || fallback;
}
function resolveMemberFirstName(uid, currentUid, profiles, fallback = "Collaborator") {
  if (!uid) return null;
  if (uid === currentUid) return "You";
  const profile = profiles[uid];
  if (profile == null ? void 0 : profile.displayName) {
    return extractFirstName(profile.displayName, fallback);
  }
  return fallback;
}
function formatLastEditedBy(updatedByUid, currentUid, profiles) {
  const firstName = resolveMemberFirstName(updatedByUid, currentUid, profiles);
  if (!firstName) return null;
  return `Last edited by ${firstName}`;
}
const CameraAltIcon = createSvgIcon([/* @__PURE__ */ jsxRuntimeExports.jsx("circle", {
  cx: "12",
  cy: "12",
  r: "3.2"
}, "0"), /* @__PURE__ */ jsxRuntimeExports.jsx("path", {
  d: "M9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5"
}, "1")], "CameraAlt");
const PushPinIcon = createSvgIcon(/* @__PURE__ */ jsxRuntimeExports.jsx("path", {
  fillRule: "evenodd",
  d: "M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3"
}), "PushPin");
const RadioButtonUncheckedRoundedIcon = createSvgIcon(/* @__PURE__ */ jsxRuntimeExports.jsx("path", {
  d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8"
}), "RadioButtonUncheckedRounded");
const CheckCircleOutlineRoundedIcon = createSvgIcon(/* @__PURE__ */ jsxRuntimeExports.jsx("path", {
  d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8m3.88-11.71L10 14.17l-1.88-1.88a.996.996 0 0 0-1.41 0c-.39.39-.39 1.02 0 1.41l2.59 2.59c.39.39 1.02.39 1.41 0L17.3 9.7c.39-.39.39-1.02 0-1.41s-1.03-.39-1.42 0"
}), "CheckCircleOutlineRounded");
const CancelOutlinedIcon = createSvgIcon(/* @__PURE__ */ jsxRuntimeExports.jsx("path", {
  d: "M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8m3.59-13L12 10.59 8.41 7 7 8.41 10.59 12 7 15.59 8.41 17 12 13.41 15.59 17 17 15.59 13.41 12 17 8.41z"
}), "CancelOutlined");
const PLACE_CATEGORIES = [
  {
    value: "sightseeing",
    label: "Sightseeing",
    color: "var(--thm-1, #00796B)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CameraAltIcon, { fontSize: "small" })
  },
  {
    value: "food",
    label: "Food & Drink",
    color: "var(--cat-food, #F08A24)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(RestaurantIcon, { fontSize: "small" })
  },
  {
    value: "lodging",
    label: "Lodging",
    color: "var(--cat-lodging, #8E6BD0)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(HotelIcon, { fontSize: "small" })
  },
  {
    value: "flights",
    label: "Flights",
    color: "var(--cat-flights, #2E86C1)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FlightIcon, { fontSize: "small" })
  },
  {
    value: "transit",
    label: "Transit",
    color: "var(--cat-transit, #14A39A)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(DirectionsTransitIcon, { fontSize: "small" })
  },
  {
    value: "activity",
    label: "Activity",
    color: "var(--thm-4, #2E7D32)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(LocalActivityIcon, { fontSize: "small" })
  },
  {
    value: "shopping",
    label: "Shopping",
    color: "var(--thm-6, #6A1B9A)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ShoppingBagIcon, { fontSize: "small" })
  },
  {
    value: "other",
    label: "Other",
    color: "var(--accent)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(PushPinIcon, { fontSize: "small" })
  }
];
function getCategoryMeta(category) {
  return PLACE_CATEGORIES.find((c) => c.value === category) ?? PLACE_CATEGORIES[PLACE_CATEGORIES.length - 1];
}
function getCategoryLucideIcon(category, size = 15) {
  switch (category) {
    case "sightseeing":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Camera, { size, strokeWidth: 2 });
    case "food":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Utensils, { size, strokeWidth: 2 });
    case "lodging":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Hotel, { size, strokeWidth: 2 });
    case "flights":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Plane, { size, strokeWidth: 2 });
    case "transit":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(TrainFront, { size, strokeWidth: 2 });
    case "activity":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size, strokeWidth: 2 });
    case "shopping":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(ShoppingBag, { size, strokeWidth: 2 });
    case "other":
    default:
      return /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size, strokeWidth: 2 });
  }
}
const STATUS_ELIGIBLE_CATEGORIES = [
  "sightseeing",
  "food",
  "activity",
  "shopping",
  "other"
];
function supportsPlaceStatus(category) {
  return STATUS_ELIGIBLE_CATEGORIES.includes(category);
}
const PLACE_STATUS_OPTIONS = [
  {
    value: "plan",
    label: "Plan",
    color: "#0284C7",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(RadioButtonUncheckedRoundedIcon, { fontSize: "small" })
  },
  {
    value: "completed",
    label: "Completed",
    color: "#15803D",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CheckCircleOutlineRoundedIcon, { fontSize: "small" })
  },
  {
    value: "cancelled",
    label: "Cancelled",
    color: "#DC2626",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CancelOutlinedIcon, { fontSize: "small" })
  }
];
function getPlaceStatusMeta(status) {
  return PLACE_STATUS_OPTIONS.find((s) => s.value === status) ?? PLACE_STATUS_OPTIONS[0];
}
function getPlaceStatusLucideIcon(status, size = 14) {
  switch (status) {
    case "completed":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size, strokeWidth: 2 });
    case "cancelled":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { size, strokeWidth: 2 });
    case "plan":
    default:
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Circle$1, { size, strokeWidth: 2 });
  }
}
function mapPlaceCategoryToExpenseCategory(category) {
  switch (category) {
    case "flights":
      return "flights";
    case "lodging":
      return "lodging";
    case "food":
      return "food";
    case "transit":
      return "transit";
    case "activity":
    case "sightseeing":
      return "activities";
    case "shopping":
      return "shopping";
    case "other":
    default:
      return "other";
  }
}
function getDateForTripDay(startDate, dayNumber) {
  if (dayNumber <= 0 || !startDate) return "Unscheduled";
  const base = /* @__PURE__ */ new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return `Day ${dayNumber}`;
  base.setDate(base.getDate() + (dayNumber - 1));
  return formatDatePreference(base, { includeYear: false, includeWeekday: true });
}
function getISODateForTripDay(startDate, dayNumber) {
  if (!startDate) return getLocalISODate(0);
  if (dayNumber <= 0) return startDate;
  const base = /* @__PURE__ */ new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return startDate;
  base.setDate(base.getDate() + (dayNumber - 1));
  const year = base.getFullYear();
  const month = String(base.getMonth() + 1).padStart(2, "0");
  const day = String(base.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function formatTime12h(time24) {
  if (!time24) return "";
  return formatTimePreference(time24, { padHour12: true, fallback: time24 });
}
function computeFlightDuration(depTime, arrTime) {
  if (!depTime || !arrTime) return null;
  const [dh, dm] = depTime.split(":").map(Number);
  const [ah, am] = arrTime.split(":").map(Number);
  if ([dh, dm, ah, am].some((n) => Number.isNaN(n))) return null;
  const depMins = dh * 60 + dm;
  let arrMins = ah * 60 + am;
  if (arrMins < depMins) {
    arrMins += 24 * 60;
  }
  const diff = arrMins - depMins;
  if (diff <= 0) return null;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}
function formatShortDisplayDate(isoDate) {
  if (!isoDate) return "";
  return formatDatePreference(isoDate, { includeYear: true });
}
function computeNights(checkInDate, checkOutDate) {
  if (!checkInDate || !checkOutDate) return null;
  const start = (/* @__PURE__ */ new Date(`${checkInDate}T00:00:00`)).getTime();
  const end = (/* @__PURE__ */ new Date(`${checkOutDate}T00:00:00`)).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return Math.round((end - start) / (1e3 * 60 * 60 * 24));
}
function getAirlineMonogram(airline, flightNumber) {
  const cleanedFlight = flightNumber.trim().toUpperCase();
  const prefixMatch = cleanedFlight.match(/^[A-Z0-9]{2}/);
  if (prefixMatch) return prefixMatch[0];
  const words = airline.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return airline.trim().slice(0, 2).toUpperCase() || "FL";
}
export {
  AdvancedMarker as A,
  ColorScheme as C,
  Map as M,
  PLACE_STATUS_OPTIONS as P,
  getPlaceStatusMeta as a,
  getCategoryLucideIcon as b,
  getPlaceStatusLucideIcon as c,
  getDateForTripDay as d,
  computeFlightDuration as e,
  formatTime12h as f,
  getCategoryMeta as g,
  getAirlineMonogram as h,
  formatShortDisplayDate as i,
  getISODateForTripDay as j,
  computeNights as k,
  formatLastEditedBy as l,
  mapPlaceCategoryToExpenseCategory as m,
  Polyline as n,
  Camera as o,
  extractFirstName as p,
  PLACE_CATEGORIES as q,
  resolveMemberFirstName as r,
  supportsPlaceStatus as s,
  useMap as u
};
