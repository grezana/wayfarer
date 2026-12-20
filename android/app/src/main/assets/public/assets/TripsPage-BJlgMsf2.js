import { c as createLucideIcon, d as db, r as reactExports, u as useAuth, a as useCurrencyPreference, b as useDisplayPreferences, e as usePrivacyMode, f as resolveCoverThemeColor, g as getTripDaysChipInfo, h as getLocalISODate, i as convertTripBudgetToCurrency, j as getTripRole, k as canEditTrip, l as isTripOwner, m as canViewTripBudget, n as jsxRuntimeExports, E as EL05Card, C as Cloud, M as MapPin, o as Calendar, p as formatCurrency, q as EL08IconButton, G as GlassMenuPortal, U as Users, P as Pencil, T as Trash, s as isCustomCoverImage, t as resolveCoverStyle, v as getTripDurationDays, w as formatDateRangePreference, x as useNavigate, y as useTrips, z as useAllExpenses, A as useAllPlaces, B as convertExpenseToDisplayCurrency, D as splitFormattedCurrency, F as Compass, H as EL01Button, I as Plus, S as Sparkles, J as Wallet, K as TrendingUp, L as EL02Chip, X, N as Search, O as EL03Input, Q as navigateWithTransition, R as EL08Fab, V as TripFormDialog, Y as EL15GlassDialog, Z as EL16Toast, _ as reactDomExports } from "./index-D2h1O0-s.js";
import { E as EllipsisVertical, a as EL06StatTile } from "./GlassStatTile-B_Wvl8XH.js";
import { u as useMemberProfiles } from "./useMemberProfiles-rHBPY2Nn.js";
import { M as MemberAvatarStack } from "./MemberAvatarStack-v56ZaBSN.js";
import { E as Eye } from "./eye-BMDhvdGe.js";
import { S as Share2, a as ShareTripDialog } from "./ShareTripDialog-DNYym68N.js";
import "./firebase-BDsNgudU.js";
import "./GlassSwitch-D3Wan8Z5.js";
import "./link-horizontal-off-tqQxnvIW.js";
import "./check-CMfo9FGh.js";
const __iconData$1 = {
  name: "folder-open",
  size: 24,
  node: [
    [
      "path",
      {
        d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
        key: "usdka0"
      }
    ]
  ]
};
__iconData$1.node;
const FolderOpen = createLucideIcon(__iconData$1);
const __iconData = {
  name: "timer",
  size: 24,
  node: [
    ["line", { x1: "10", x2: "14", y1: "2", y2: "2", key: "14vaq8" }],
    ["line", { x1: "12", x2: "15", y1: "14", y2: "11", key: "17fdiu" }],
    ["circle", { cx: "12", cy: "14", r: "8", key: "1e1u0o" }]
  ]
};
__iconData.node;
const Timer = createLucideIcon(__iconData);
const DEMO_SEEDED_KEY = "wayfarer_demo_seeded_v1";
function offsetDateISO(daysFromToday) {
  const date = /* @__PURE__ */ new Date();
  date.setDate(date.getDate() + daysFromToday);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
async function seedSampleTrips() {
  const now = Date.now();
  const penangStart = offsetDateISO(3);
  const penangDay2 = offsetDateISO(4);
  const penangEnd = offsetDateISO(5);
  const japanStart = offsetDateISO(18);
  const japanDay2 = offsetDateISO(19);
  const japanDay3 = offsetDateISO(20);
  const japanEnd = offsetDateISO(22);
  return db.transaction(
    "rw",
    [db.trips, db.places, db.expenses, db.checklistItems],
    async () => {
      const penangTripId = await db.trips.add({
        name: "Penang & KL Escape",
        destination: "Penang & Kuala Lumpur, Malaysia",
        startDate: penangStart,
        endDate: penangEnd,
        currency: "SGD",
        budget: 1200,
        exchangeRates: {
          MYR: 3.182
        },
        cover: "teal-lagoon",
        notes: "Bring Touch ’n Go card for ETS train & tolls.\nMust-try: Penang Assam Laksa at Air Itam, Char Kway Teow on Siam Road.",
        documents: [
          {
            id: "doc-sq-118",
            title: "Singapore Airlines SQ 118",
            type: "flight",
            reference: "7K9M2Q",
            details: "Changi Terminal 2 · Economy Flex · 30kg baggage"
          },
          {
            id: "doc-eo-hotel",
            title: "Eastern & Oriental Hotel",
            type: "hotel",
            reference: "EO-88412",
            details: "Heritage Wing Sea View Suite · Breakfast included"
          }
        ],
        createdAt: now,
        updatedAt: now
      });
      const p1FlightOut = await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 0,
        name: "Singapore Airlines SQ 118 (SIN → PEN)",
        lat: 0,
        lng: 0,
        time: "09:15",
        category: "flights",
        notes: "Check-in counter Row 4, Changi T2",
        flightDetails: {
          airline: "Singapore Airlines",
          flightNumber: "SQ 118",
          from: "SIN",
          to: "PEN",
          departureTime: "09:15",
          arrivalTime: "10:40",
          direction: "departure",
          pnr: "7K9M2Q",
          bookingCode: "Economy Flex",
          terminal: "T2",
          gate: "E4"
        }
      });
      const p1TransitAirport = await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 1,
        name: "Penang Airport → George Town",
        lat: 0,
        lng: 0,
        time: "11:15",
        category: "transit",
        notes: "Grab 6-seater from Arrival Hall Gate 2",
        transitDetails: {
          from: "Penang International Airport",
          to: "George Town Heritage Zone",
          mode: "Grab Car"
        }
      });
      const p1Hotel = await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 2,
        name: "Eastern & Oriental Hotel",
        lat: 5.4235,
        lng: 100.3361,
        time: "14:00",
        category: "lodging",
        notes: "10 Lebuh Farquhar, George Town, Penang",
        lodgingDetails: {
          hotelName: "Eastern & Oriental Hotel",
          checkInDate: penangStart,
          checkInTime: "14:00",
          checkOutDate: penangDay2,
          checkOutTime: "11:00"
        }
      });
      const p1StreetArt = await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 3,
        name: "Armenian Street & Heritage Walk",
        lat: 5.4148,
        lng: 100.3381,
        time: "16:00",
        category: "sightseeing",
        notes: "Murals, clan jetties, and heritage shophouses"
      });
      const p1Gurney = await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 4,
        name: "Gurney Drive Hawker Centre",
        lat: 5.44,
        lng: 100.3095,
        time: "19:30",
        category: "food",
        notes: "Char Kway Teow, Rojak, and Penang Laksa"
      });
      const p1Train = await db.places.add({
        tripId: penangTripId,
        day: 2,
        order: 0,
        name: "Butterworth → KL Sentral",
        lat: 0,
        lng: 0,
        time: "10:30",
        category: "transit",
        notes: "ETS Gold Coach C · Seat 14A",
        transitDetails: {
          from: "Butterworth Station",
          to: "KL Sentral",
          mode: "ETS Express Train"
        }
      });
      const p1Klcc = await db.places.add({
        tripId: penangTripId,
        day: 2,
        order: 1,
        name: "Petronas Twin Towers & KLCC Park",
        lat: 3.1579,
        lng: 101.7116,
        time: "17:00",
        category: "sightseeing",
        notes: "Evening fountain show at 20:00"
      });
      const p1FlightBack = await db.places.add({
        tripId: penangTripId,
        day: 3,
        order: 0,
        name: "AirAsia AK 703 (KUL → SIN)",
        lat: 0,
        lng: 0,
        time: "19:45",
        category: "flights",
        notes: "KLIA Terminal 2 · Arrive 2h early for security",
        flightDetails: {
          airline: "AirAsia",
          flightNumber: "AK 703",
          from: "KUL",
          to: "SIN",
          departureTime: "19:45",
          arrivalTime: "20:55",
          direction: "arrival",
          pnr: "AK892L",
          bookingCode: "Value Pack",
          terminal: "KLIA2",
          gate: "J12"
        }
      });
      await db.expenses.bulkAdd([
        {
          tripId: penangTripId,
          amount: 185,
          currency: "SGD",
          category: "flights",
          date: penangStart,
          note: "Singapore Airlines SQ 118 (SIN → PEN)",
          placeId: p1FlightOut
        },
        {
          tripId: penangTripId,
          amount: 38,
          currency: "MYR",
          category: "transit",
          date: penangStart,
          note: "Penang Airport → George Town",
          placeId: p1TransitAirport
        },
        {
          tripId: penangTripId,
          amount: 950,
          currency: "MYR",
          category: "lodging",
          date: penangStart,
          note: "Eastern & Oriental Hotel",
          placeId: p1Hotel
        },
        {
          tripId: penangTripId,
          amount: 64,
          currency: "MYR",
          category: "food",
          date: penangStart,
          note: "Gurney Drive Hawker Centre",
          placeId: p1Gurney
        },
        {
          tripId: penangTripId,
          amount: 79,
          currency: "MYR",
          category: "transit",
          date: penangDay2,
          note: "Butterworth → KL Sentral",
          placeId: p1Train
        },
        {
          tripId: penangTripId,
          amount: 95,
          currency: "MYR",
          category: "activities",
          date: penangDay2,
          note: "Petronas Twin Towers & KLCC Park",
          placeId: p1Klcc
        },
        {
          tripId: penangTripId,
          amount: 268,
          currency: "MYR",
          category: "flights",
          date: penangEnd,
          note: "AirAsia AK 703 (KUL → SIN)",
          placeId: p1FlightBack
        },
        {
          tripId: penangTripId,
          amount: 120,
          currency: "MYR",
          category: "shopping",
          date: penangEnd,
          note: "Nutmeg balm & local white coffee gifts"
        },
        {
          tripId: penangTripId,
          amount: 18,
          currency: "MYR",
          category: "activities",
          date: penangStart,
          note: "Armenian Street Trishaw & Ice Ball",
          placeId: p1StreetArt
        }
      ]);
      await db.checklistItems.bulkAdd([
        { tripId: penangTripId, text: "Passport & digital boarding pass", category: "Documents", completed: true, order: 0 },
        { tripId: penangTripId, text: "Touch ’n Go card & MYR cash", category: "Essentials", completed: true, order: 1 },
        { tripId: penangTripId, text: "Type-G UK travel adapter", category: "Tech", completed: false, order: 2 },
        { tripId: penangTripId, text: "Lightweight linen shirts & umbrella", category: "Clothing", completed: false, order: 3 }
      ]);
      const japanTripId = await db.trips.add({
        name: "Tokyo & Kyoto Autumn",
        destination: "Tokyo & Kyoto, Japan",
        startDate: japanStart,
        endDate: japanEnd,
        currency: "SGD",
        budget: 3200,
        exchangeRates: {
          JPY: 113.5,
          USD: 0.745
        },
        cover: "sunset-coral",
        notes: "Suica loaded in Apple Wallet.\nReserve Shinkansen oversized luggage seats if carrying >160cm bags.",
        documents: [
          {
            id: "doc-nh-842",
            title: "ANA Flight NH 842",
            type: "flight",
            reference: "ANA402",
            details: "Changi T2 → Haneda Terminal 3"
          }
        ],
        createdAt: now - 1e3,
        updatedAt: now - 1e3
      });
      const jFlightOut = await db.places.add({
        tripId: japanTripId,
        day: 1,
        order: 0,
        name: "ANA NH 842 (SIN → HND)",
        lat: 0,
        lng: 0,
        time: "11:20",
        category: "flights",
        notes: "Window seat 24A · 2x 23kg checked bags included",
        flightDetails: {
          airline: "ANA",
          flightNumber: "NH 842",
          from: "SIN",
          to: "HND",
          departureTime: "11:20",
          arrivalTime: "19:10",
          direction: "departure",
          pnr: "ANA402",
          bookingCode: "Economy Standard",
          terminal: "T2",
          gate: "F31"
        }
      });
      const jHotel = await db.places.add({
        tripId: japanTripId,
        day: 2,
        order: 0,
        name: "Hotel Kanra Kyoto",
        lat: 34.9923,
        lng: 135.7591,
        time: "15:00",
        category: "lodging",
        notes: "Gojo-dori, Shimogyo Ward, Kyoto",
        lodgingDetails: {
          hotelName: "Hotel Kanra Kyoto",
          checkInDate: japanDay2,
          checkInTime: "15:00",
          checkOutDate: japanEnd,
          checkOutTime: "11:00"
        }
      });
      const jShinkansen = await db.places.add({
        tripId: japanTripId,
        day: 2,
        order: 1,
        name: "Tokyo Station → Kyoto Station",
        lat: 0,
        lng: 0,
        time: "09:30",
        category: "transit",
        notes: "Mount Fuji view on right side (Seat E)",
        transitDetails: {
          from: "Tokyo Station",
          to: "Kyoto Station",
          mode: "Shinkansen Nozomi"
        }
      });
      const jFushimi = await db.places.add({
        tripId: japanTripId,
        day: 3,
        order: 0,
        name: "Fushimi Inari Taisha",
        lat: 34.9671,
        lng: 135.7727,
        time: "07:30",
        category: "sightseeing",
        notes: "Arrive early before tour buses for quiet torii gates"
      });
      await db.expenses.bulkAdd([
        {
          tripId: japanTripId,
          amount: 740,
          currency: "SGD",
          category: "flights",
          date: japanStart,
          note: "ANA NH 842 (SIN → HND)",
          placeId: jFlightOut
        },
        {
          tripId: japanTripId,
          amount: 68100,
          currency: "JPY",
          category: "lodging",
          date: japanDay2,
          note: "Hotel Kanra Kyoto",
          placeId: jHotel
        },
        {
          tripId: japanTripId,
          amount: 14170,
          currency: "JPY",
          category: "transit",
          date: japanDay2,
          note: "Tokyo Station → Kyoto Station",
          placeId: jShinkansen
        },
        {
          tripId: japanTripId,
          amount: 4200,
          currency: "JPY",
          category: "food",
          date: japanDay3,
          note: "Matcha parfait & udon near Fushimi Inari",
          placeId: jFushimi
        }
      ]);
      await db.checklistItems.bulkAdd([
        { tripId: japanTripId, text: "Visit Japan Web QR code", category: "Documents", completed: true, order: 0 },
        { tripId: japanTripId, text: "Suica card & Japan eSIM", category: "Tech", completed: false, order: 1 }
      ]);
      try {
        localStorage.setItem(DEMO_SEEDED_KEY, "1");
      } catch {
      }
      return 2;
    }
  );
}
async function seedSampleTripsIfEmpty() {
  try {
    if (localStorage.getItem(DEMO_SEEDED_KEY) === "1") {
      return false;
    }
  } catch {
  }
  const count = await db.trips.count();
  if (count > 0) return false;
  await seedSampleTrips();
  return true;
}
function formatFromToDate(startDate, endDate) {
  return formatDateRangePreference(startDate, endDate);
}
function cleanTripDate(date) {
  return (date == null ? void 0 : date.replace(/\s*\([^)]*\)/g, "").trim()) ?? "";
}
function formatDaysAndNights(startDate, endDate) {
  const cleanStart = cleanTripDate(startDate);
  const cleanEnd = cleanTripDate(endDate) || cleanStart;
  const days = getTripDurationDays(cleanStart, cleanEnd);
  if (days <= 1) {
    return { days: 1, label: "1 Day · Day Trip" };
  }
  const nights = days - 1;
  return {
    days,
    label: `${days} Days · ${nights} ${nights === 1 ? "Night" : "Nights"}`
  };
}
function parseCover(cover) {
  if (isCustomCoverImage(cover)) {
    return { gradientStyle: null, imageUrl: cover.trim() };
  }
  return { gradientStyle: resolveCoverStyle(cover), imageUrl: null };
}
function buildTripMetaCapsule(params) {
  const { isShared, memberCount, placeCount, docCount } = params;
  const parts = [];
  if (placeCount > 0) {
    parts.push(`${placeCount} ${placeCount === 1 ? "Stop" : "Stops"}`);
  } else if (docCount > 0) {
    parts.push(`${docCount} ${docCount === 1 ? "Doc" : "Docs"}`);
  }
  if (isShared && memberCount > 1) {
    parts.push(`${memberCount} Travelers`);
  } else if (isShared) {
    parts.push("Shared Trip");
  } else {
    parts.push("Solo Trip");
  }
  if (parts.length === 1 && placeCount === 0 && docCount === 0) {
    parts.push("Ready to Plan");
  }
  return parts.join(" · ");
}
const TripCard = ({
  trip,
  placeCount = 0,
  onSelect,
  onEdit,
  onDelete,
  onShare,
  onManageMembers
}) => {
  const [menuOpen, setMenuOpen] = reactExports.useState(false);
  const menuContainerRef = reactExports.useRef(null);
  const { user } = useAuth();
  const { defaultCurrency } = useCurrencyPreference();
  useDisplayPreferences();
  const { maskMoney } = usePrivacyMode();
  const { gradientStyle, imageUrl } = parseCover(trip.cover);
  const themeColor = resolveCoverThemeColor(trip.cover);
  const daysChip = getTripDaysChipInfo(
    trip.startDate,
    trip.endDate,
    getLocalISODate(0)
  );
  const durationInfo = formatDaysAndNights(trip.startDate, trip.endDate);
  const displayBudget = convertTripBudgetToCurrency(trip, defaultCurrency);
  const role = getTripRole(trip, user == null ? void 0 : user.uid);
  const editable = canEditTrip(trip, user == null ? void 0 : user.uid);
  const owner = isTripOwner(trip, user == null ? void 0 : user.uid);
  const showBudget = canViewTripBudget(trip, user == null ? void 0 : user.uid);
  const canShare = Boolean(onShare);
  const canManageMembers = Boolean(trip.cloudId && onManageMembers);
  const hasMenuItems = editable || owner || canShare || canManageMembers;
  const memberUids = reactExports.useMemo(() => {
    if (!trip.cloudId) return [];
    const uids = Object.keys(trip.members ?? {});
    if (trip.ownerId && !uids.includes(trip.ownerId)) {
      uids.push(trip.ownerId);
    }
    return uids;
  }, [trip.cloudId, trip.members, trip.ownerId]);
  const memberProfiles = useMemberProfiles(memberUids);
  const isCompleted = daysChip.tone === "neutral";
  const isOngoing = !isCompleted && (daysChip.label === "Today" || daysChip.label === "Last day" || daysChip.label.includes("left"));
  const eyebrowLabel = reactExports.useMemo(() => {
    const prefix = isCompleted ? "COMPLETED TRIP" : isOngoing ? "ONGOING TRIP" : trip.cloudId ? "SHARED TRIP" : "UPCOMING TRIP";
    return `${prefix} · ${durationInfo.days} ${durationInfo.days === 1 ? "DAY" : "DAYS"}`;
  }, [isCompleted, isOngoing, trip.cloudId, durationInfo.days]);
  const detailCapsuleText = reactExports.useMemo(
    () => {
      var _a;
      return buildTripMetaCapsule({
        isShared: Boolean(trip.cloudId),
        memberCount: memberUids.length,
        placeCount,
        docCount: ((_a = trip.documents) == null ? void 0 : _a.length) ?? 0
      });
    },
    [trip.cloudId, memberUids.length, placeCount, trip.documents]
  );
  const countdownChipClass = daysChip.tone === "warning" ? "bg-[#F2A33A] text-[#12151F] shadow-[0_2px_10px_rgba(0,0,0,0.22)]" : daysChip.tone === "neutral" ? "bg-black/48 text-white border border-white/20 backdrop-blur-md" : "bg-[var(--accent)] text-[var(--on-accent)] shadow-[0_2px_10px_rgba(0,0,0,0.22)]";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    EL05Card,
    {
      padding: "none",
      interactive: true,
      className: "group relative flex flex-col overflow-hidden",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onSelect(trip),
            className: "flex h-full w-full flex-col text-left bg-transparent border-0 cursor-pointer p-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex flex-col justify-between min-h-[192px] sm:min-h-[204px] w-full p-4 overflow-hidden", children: [
                imageUrl ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      "aria-hidden": "true",
                      className: "pointer-events-none absolute inset-0 bg-cover bg-center transition-transform duration-500 ease-out group-hover:scale-[1.03]",
                      style: { backgroundImage: `url("${imageUrl}")` }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      "aria-hidden": "true",
                      className: "pointer-events-none absolute inset-0",
                      style: {
                        background: "linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.34) 64%, rgba(0,0,0,0.80) 100%)"
                      }
                    }
                  )
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      "aria-hidden": "true",
                      className: "pointer-events-none absolute inset-0",
                      style: { background: gradientStyle ?? themeColor }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      "aria-hidden": "true",
                      className: "pointer-events-none absolute inset-0",
                      style: {
                        background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 36%, rgba(0,0,0,0.44) 100%)"
                      }
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex items-center flex-wrap gap-2 pr-12", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: [
                        "inline-flex items-center gap-1.5 h-[30px] px-3 rounded-full text-[12.5px] font-bold leading-none whitespace-nowrap shrink-0",
                        countdownChipClass
                      ].join(" "),
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Timer, { size: 13, strokeWidth: 2.2, "aria-hidden": "true" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: daysChip.label })
                      ]
                    }
                  ),
                  trip.cloudId && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        role: "img",
                        "aria-label": "Shared trip",
                        title: "Shared trip",
                        className: "inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 bg-black/42 text-white border border-white/22 backdrop-blur-md",
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Cloud, { size: 12, strokeWidth: 2.2, "aria-hidden": "true" })
                      }
                    ),
                    role === "viewer" && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-black/42 text-white border border-white/22 backdrop-blur-md text-[11px] font-semibold whitespace-nowrap shrink-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 11, strokeWidth: 2.2, "aria-hidden": "true" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "View only" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      MemberAvatarStack,
                      {
                        members: trip.members,
                        ownerId: trip.ownerId,
                        profiles: memberProfiles,
                        currentUid: user == null ? void 0 : user.uid,
                        ringColor: "rgba(255,255,255,0.88)",
                        maxVisible: 3,
                        size: 24
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 mt-10 flex flex-col gap-1 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "text-[10.5px] font-bold tracking-[0.08em] uppercase text-white/90 truncate",
                      style: { textShadow: "0 1px 6px rgba(0,0,0,0.42)" },
                      children: eyebrowLabel
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "h2",
                    {
                      className: "text-[22px] leading-[26px] font-extrabold tracking-[-0.015em] text-white line-clamp-2",
                      style: { textShadow: "0 2px 10px rgba(0,0,0,0.42)" },
                      children: trip.name
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 flex items-center flex-wrap gap-x-2 gap-y-1.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0 max-w-full", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        MapPin,
                        {
                          size: 15,
                          strokeWidth: 2.2,
                          className: "shrink-0",
                          style: { color: "color-mix(in srgb, var(--accent) 68%, #FFFFFF)" },
                          "aria-hidden": "true"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: "text-[13.5px] font-semibold text-white/95 truncate",
                          style: { textShadow: "0 1px 8px rgba(0,0,0,0.46)" },
                          children: trip.destination
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center px-2.5 py-0.5 rounded-full bg-black/48 backdrop-blur-md border border-white/18 text-[11px] font-semibold text-white/95 whitespace-nowrap shrink-0", children: detailCapsuleText })
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "mt-auto flex items-center justify-between gap-3 px-4 py-3.5 border-t border-[var(--divider)]",
                  style: {
                    background: "var(--elevated)"
                  },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        Calendar,
                        {
                          size: 18,
                          strokeWidth: 1.9,
                          className: "shrink-0 text-[var(--ct2)]",
                          "aria-hidden": "true"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[14px] leading-[18px] font-bold text-[var(--ct)] tabular-nums truncate", children: formatFromToDate(trip.startDate, trip.endDate) }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[12px] leading-[16px] font-medium text-[var(--ct2)] tabular-nums truncate mt-0.5", children: durationInfo.label })
                      ] })
                    ] }),
                    showBudget && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: [
                          "shrink-0 inline-flex items-center justify-center rounded-full px-3.5 py-2 text-[14px] leading-none font-extrabold tracking-[-0.01em] tabular-nums whitespace-nowrap",
                          "bg-white text-[var(--accent)] border border-black/[0.06] shadow-[0_3px_10px_-2px_rgba(15,23,42,0.12),0_1px_2px_rgba(15,23,42,0.06)]",
                          "dark:bg-[var(--tint)] dark:text-[var(--accent)] dark:border-[var(--rim)] dark:shadow-none"
                        ].join(" "),
                        children: maskMoney(formatCurrency(displayBudget, defaultCurrency))
                      }
                    )
                  ]
                }
              )
            ]
          }
        ),
        hasMenuItems && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: menuContainerRef, className: "absolute top-3.5 right-3.5 z-20", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL08IconButton,
            {
              variant: "glass",
              "aria-label": "Trip options",
              "aria-expanded": menuOpen,
              onClick: (e) => {
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              },
              className: "!bg-white/78 dark:!bg-black/48 !text-[#12151F] dark:!text-white !backdrop-blur-md !border !border-white/40 dark:!border-white/18 !shadow-[0_2px_10px_rgba(0,0,0,0.16)]",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(EllipsisVertical, { size: 18, strokeWidth: 2.2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            GlassMenuPortal,
            {
              open: menuOpen,
              anchorRef: menuContainerRef,
              onClose: () => setMenuOpen(false),
              width: 184,
              maxHeight: 220,
              offsetY: 6,
              ariaLabel: "Trip options",
              children: [
                canShare && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    onClick: (e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onShare == null ? void 0 : onShare(trip);
                    },
                    className: "flex items-center gap-2.5 w-full h-[var(--h-btn)] px-3 rounded-[14px] text-left text-[13px] font-bold text-[var(--accent)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 14, strokeWidth: 2, className: "shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: trip.cloudId ? "Share & invite" : "Share trip" })
                    ]
                  }
                ),
                canManageMembers && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    onClick: (e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onManageMembers == null ? void 0 : onManageMembers(trip);
                    },
                    className: "flex items-center gap-2.5 w-full h-[var(--h-btn)] px-3 rounded-[14px] text-left text-[13px] font-bold text-[var(--ct)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 14, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Members & roles" })
                    ]
                  }
                ),
                editable && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    onClick: (e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onEdit(trip);
                    },
                    className: "flex items-center gap-2.5 w-full h-[var(--h-btn)] px-3 rounded-[14px] text-left text-[13px] font-bold text-[var(--ct)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 14, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Edit trip" })
                    ]
                  }
                ),
                owner && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    onClick: (e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onDelete(trip);
                    },
                    className: "flex items-center gap-2.5 w-full h-[var(--h-btn)] px-3 rounded-[14px] text-left text-[13px] font-bold text-[var(--danger)] bg-transparent border-0 hover:bg-[var(--surface)] transition-colors cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 14, strokeWidth: 2, className: "shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Delete" })
                    ]
                  }
                )
              ]
            }
          )
        ] })
      ]
    }
  );
};
const DATE_FILTER_OPTIONS = [
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
  { value: "all", label: "All" }
];
const TripsPage = () => {
  const navigate = useNavigate();
  const { user, authReady, signingIn, syncing, signInWithGoogle, shareTrip } = useAuth();
  const { defaultCurrency } = useCurrencyPreference();
  const { trips, isLoading, addTrip, updateTrip, deleteTrip, restoreDeletedTrip } = useTrips();
  const { expenses: allExpenses } = useAllExpenses(trips);
  const { places: allPlaces } = useAllPlaces(trips);
  const placeCountByTripId = reactExports.useMemo(() => {
    const counts = /* @__PURE__ */ new Map();
    for (const place of allPlaces) {
      counts.set(place.tripId, (counts.get(place.tripId) ?? 0) + 1);
    }
    return counts;
  }, [allPlaces]);
  const [dateFilter, setDateFilter] = reactExports.useState("upcoming");
  const [searchOpen, setSearchOpen] = reactExports.useState(false);
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const searchInputRef = reactExports.useRef(null);
  const [dialogOpen, setDialogOpen] = reactExports.useState(false);
  const [editingTrip, setEditingTrip] = reactExports.useState(null);
  const [deletedSnapshot, setDeletedSnapshot] = reactExports.useState(null);
  const [seeding, setSeeding] = reactExports.useState(false);
  const [shareSignInTrip, setShareSignInTrip] = reactExports.useState(null);
  const [shareDialogTripId, setShareDialogTripId] = reactExports.useState(null);
  const [shareToast, setShareToast] = reactExports.useState(null);
  const shareDialogTrip = reactExports.useMemo(
    () => shareDialogTripId !== null ? trips.find((t) => t.id === shareDialogTripId) ?? null : null,
    [trips, shareDialogTripId]
  );
  const todayISO = getLocalISODate(0);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTrips = reactExports.useMemo(() => {
    return trips.filter((trip) => {
      if (dateFilter !== "all") {
        const compareDate = trip.endDate || trip.startDate;
        if (!compareDate) {
          if (dateFilter !== "upcoming") return false;
        } else {
          const isCompleted = compareDate < todayISO;
          if (dateFilter === "completed" ? !isCompleted : isCompleted) {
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
  const portfolioStats = reactExports.useMemo(() => {
    var _a;
    const upcomingList = trips.filter((t) => (t.endDate || t.startDate) >= todayISO).slice().sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));
    const primaryCurrency = defaultCurrency;
    const tripById = /* @__PURE__ */ new Map();
    trips.forEach((t) => {
      if (t.id !== void 0) tripById.set(t.id, t);
    });
    const totalBudget = trips.reduce(
      (sum, t) => canViewTripBudget(t, user == null ? void 0 : user.uid) ? sum + convertTripBudgetToCurrency(t, primaryCurrency) : sum,
      0
    );
    const totalSpent = allExpenses.reduce((sum, exp) => {
      const parentTrip = tripById.get(exp.tripId);
      if (!parentTrip) return sum + (Number(exp.amount) || 0);
      if (!canViewTripBudget(parentTrip, user == null ? void 0 : user.uid)) return sum;
      return sum + convertExpenseToDisplayCurrency(
        exp.amount,
        exp.currency,
        parentTrip,
        primaryCurrency
      );
    }, 0);
    const hasConvertedTrips = trips.some(
      (t) => canViewTripBudget(t, user == null ? void 0 : user.uid) && t.currency && t.currency.toUpperCase() !== primaryCurrency
    );
    const pct = totalBudget > 0 ? Math.round(totalSpent / totalBudget * 100) : 0;
    const budgetParts = splitFormattedCurrency(totalBudget, primaryCurrency);
    const spentParts = splitFormattedCurrency(totalSpent, primaryCurrency);
    return {
      upcomingCount: upcomingList.length,
      nextTripName: ((_a = upcomingList[0]) == null ? void 0 : _a.name) ?? "No upcoming dates",
      primaryCurrency,
      totalBudget,
      totalSpent,
      budgetParts,
      spentParts,
      hasConvertedTrips,
      pct
    };
  }, [trips, allExpenses, todayISO, defaultCurrency, user == null ? void 0 : user.uid]);
  reactExports.useEffect(() => {
    if (searchOpen) {
      const timer = window.setTimeout(() => {
        var _a;
        (_a = searchInputRef.current) == null ? void 0 : _a.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [searchOpen]);
  reactExports.useEffect(() => {
    if (authReady && !user) {
      void seedSampleTripsIfEmpty();
    }
  }, [authReady, user]);
  const handleLoadSamples = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      await seedSampleTrips();
    } finally {
      setSeeding(false);
    }
  };
  const handleOpenCreate = () => {
    setEditingTrip(null);
    setDialogOpen(true);
  };
  const handleOpenEdit = (trip) => {
    setEditingTrip(trip);
    setDialogOpen(true);
  };
  const handleSaveTrip = async (data, existingId) => {
    if (existingId !== void 0) {
      await updateTrip(existingId, data);
    } else {
      await addTrip(data);
      const compareDate = data.endDate || data.startDate;
      if (compareDate && dateFilter !== "all") {
        const isCompleted = compareDate < todayISO;
        setDateFilter(isCompleted ? "completed" : "upcoming");
      }
    }
  };
  const handleDeleteTrip = async (trip) => {
    if (trip.id === void 0) return;
    const tripId = trip.id;
    const [places, expenses, checklistItems] = await Promise.all([
      db.places.where("tripId").equals(tripId).toArray(),
      db.expenses.where("tripId").equals(tripId).toArray(),
      db.checklistItems.where("tripId").equals(tripId).toArray()
    ]);
    await deleteTrip(tripId);
    setDeletedSnapshot({ trip, places, expenses, checklistItems });
  };
  const handleUndoDelete = async () => {
    if (!deletedSnapshot) return;
    const snapshot = deletedSnapshot;
    setDeletedSnapshot(null);
    await restoreDeletedTrip(snapshot);
  };
  const handleShareTrip = async (trip) => {
    if (trip.id === void 0) return;
    if (trip.cloudId) {
      setShareDialogTripId(trip.id);
      return;
    }
    if (!user) {
      setShareSignInTrip(trip);
      return;
    }
    const cloudId = await shareTrip(trip.id);
    if (cloudId) {
      setShareToast(`Shared "${trip.name}" to cloud`);
      setShareDialogTripId(trip.id);
    }
  };
  const handleConfirmSignInAndShare = async () => {
    const target = shareSignInTrip;
    const signedInUser = await signInWithGoogle();
    if (!signedInUser || !(target == null ? void 0 : target.id)) return;
    setShareSignInTrip(null);
    const cloudId = await shareTrip(target.id);
    if (cloudId) {
      setShareToast(`Shared "${target.name}" to cloud`);
      setShareDialogTripId(target.id);
    }
  };
  const handleSelectTrip = (trip) => {
    if (trip.id !== void 0) {
      navigateWithTransition(() => reactDomExports.flushSync(() => navigate(`/trips/${trip.id}`)), false);
    }
  };
  if (isLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-1 items-center justify-center py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent",
        role: "status",
        "aria-label": "Loading trips"
      }
    ) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-1 flex-col gap-5", children: [
    trips.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "mt-2 max-w-[540px] w-full mx-auto border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-4 py-10 px-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "w-20 h-20 rounded-full flex items-center justify-center",
          style: {
            background: "linear-gradient(180deg, color-mix(in srgb, var(--accent) 84%, #fff), var(--accent))",
            color: "var(--on-accent)",
            boxShadow: "0 10px 28px color-mix(in srgb, var(--accent) 40%, transparent)"
          },
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { size: 34, strokeWidth: 2 })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "large-title text-[var(--ct)]", children: "No trips yet" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-[360px] text-[14px] font-medium text-[var(--ct2)] leading-relaxed", children: "Plan your next getaway with day-by-day itineraries, offline maps, and multi-currency budgets." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full max-w-[380px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "primary",
            fullWidth: true,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 18, strokeWidth: 2 }),
            onClick: handleOpenCreate,
            children: "Plan a trip"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            fullWidth: true,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(FolderOpen, { size: 17, strokeWidth: 2 }),
            onClick: () => navigate("/settings/backup"),
            children: "Restore JSON"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleLoadSamples,
          disabled: seeding,
          className: "inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--accent)] hover:underline px-3 min-h-[44px] bg-transparent border-0 cursor-pointer disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 14, strokeWidth: 2 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: seeding ? "Loading sample trips..." : "or load sample trips" })
          ]
        }
      )
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden min-[700px]:grid min-[700px]:grid-cols-3 gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL06StatTile,
          {
            label: "Upcoming",
            value: portfolioStats.upcomingCount,
            subtitle: portfolioStats.nextTripName,
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { size: 18, strokeWidth: 2 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL06StatTile,
          {
            label: "Total budget",
            prefix: portfolioStats.budgetParts.currencyLabel,
            value: portfolioStats.budgetParts.numberText,
            fitToWidth: true,
            subtitle: portfolioStats.hasConvertedTrips ? `In ${defaultCurrency} · ${trips.length} ${trips.length === 1 ? "trip" : "trips"}` : `Across ${trips.length} ${trips.length === 1 ? "trip" : "trips"}`,
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { size: 18, strokeWidth: 2 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL06StatTile,
          {
            label: "Spent so far",
            prefix: portfolioStats.spentParts.currencyLabel,
            value: portfolioStats.spentParts.numberText,
            fitToWidth: true,
            subtitle: `${portfolioStats.pct}% of total budget`,
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(TrendingUp, { size: 18, strokeWidth: 2 })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              role: "group",
              "aria-label": "Filter trips by date",
              className: "flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-3 -my-3 px-2 -mx-2 min-w-0",
              children: DATE_FILTER_OPTIONS.map((option) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  label: option.label,
                  ariaLabel: `${option.label} trips`,
                  selected: dateFilter === option.value,
                  glass: dateFilter !== option.value,
                  onClick: () => setDateFilter(option.value)
                },
                option.value
              ))
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-[700px]:hidden shrink-0 relative z-10", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL08IconButton,
            {
              variant: searchOpen || normalizedQuery ? "tinted" : "glass",
              "aria-label": searchOpen ? "Close search" : "Search trips",
              "aria-expanded": searchOpen,
              onClick: () => {
                if (searchOpen) {
                  setSearchOpen(false);
                  setSearchQuery("");
                } else {
                  setSearchOpen(true);
                }
              },
              children: searchOpen ? /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 18, strokeWidth: 2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { size: 18, strokeWidth: 2 })
            }
          ) })
        ] }),
        searchOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-[700px]:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL03Input,
          {
            ref: searchInputRef,
            variant: "search",
            value: searchQuery,
            onChange: (e) => setSearchQuery(e.target.value),
            placeholder: "Search trip by name or destination...",
            "aria-label": "Search trips by name or destination",
            leadingIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { size: 16, strokeWidth: 2 }),
            trailingElement: searchQuery ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                "aria-label": "Clear search query",
                onClick: () => {
                  var _a;
                  setSearchQuery("");
                  (_a = searchInputRef.current) == null ? void 0 : _a.focus();
                },
                className: "touch-target-44 inline-flex items-center justify-center w-8 h-8 -mr-1.5 rounded-full bg-transparent border-0 text-[var(--ct2)] hover:text-[var(--ct)] cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 15, strokeWidth: 2 })
              }
            ) : null
          }
        ) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between px-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "caption font-bold uppercase tracking-wide", children: [
        filteredTrips.length,
        " ",
        filteredTrips.length === 1 ? "Trip" : "Trips"
      ] }) }),
      filteredTrips.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3 py-8", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: normalizedQuery ? `No trips matching "${searchQuery.trim()}"` : dateFilter === "completed" ? "No completed trips yet" : "No upcoming trips" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-[320px] text-[14px] text-[var(--ct2)]", children: normalizedQuery ? "Try a different trip name or destination, or switch date filters." : dateFilter === "completed" ? "Trips whose end date has passed will appear here." : "Trips starting today or in the future will appear here." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 flex items-center gap-2.5", children: [
          normalizedQuery && /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              size: "sm",
              onClick: () => setSearchQuery(""),
              children: "Clear Search"
            }
          ),
          dateFilter !== "all" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "tinted",
              size: "sm",
              onClick: () => setDateFilter("all"),
              children: "Show All Trips"
            }
          )
        ] })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 min-[700px]:grid-cols-2 min-[1101px]:grid-cols-3 gap-4 min-[1101px]:gap-5 items-stretch", children: [
        filteredTrips.map((trip) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          TripCard,
          {
            trip,
            placeCount: trip.id !== void 0 ? placeCountByTripId.get(trip.id) ?? 0 : 0,
            onSelect: handleSelectTrip,
            onEdit: handleOpenEdit,
            onDelete: handleDeleteTrip,
            onShare: handleShareTrip,
            onManageMembers: (t) => {
              if (t.id !== void 0) {
                navigateWithTransition(
                  () => reactDomExports.flushSync(() => navigate(`/trips/${t.id}/members`)),
                  false
                );
              }
            }
          },
          trip.id
        )),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleOpenCreate,
            style: { borderRadius: "var(--r-card)", borderColor: "var(--divider)" },
            className: "hidden min-[700px]:flex flex-col items-center justify-center gap-3 min-h-[268px] border-2 border-dashed p-5 text-center bg-transparent cursor-pointer transition-all duration-150 hover:bg-[var(--surface)] active:scale-[0.98]",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: "inline-flex items-center justify-center w-12 h-12 rounded-full",
                  style: {
                    backgroundColor: "var(--surface)",
                    color: "var(--accent)"
                  },
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 22, strokeWidth: 2 })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[16px] font-bold text-[var(--ct)]", children: "Plan a new trip" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption mt-0.5", children: "Add destination, dates & budget" })
              ] })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fab-slot", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL08Fab,
      {
        "aria-label": "New Trip",
        title: "New Trip",
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 24, strokeWidth: 2 }),
        onClick: handleOpenCreate
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      TripFormDialog,
      {
        open: dialogOpen,
        initialTrip: editingTrip,
        onClose: () => {
          setDialogOpen(false);
          setEditingTrip(null);
        },
        onSave: handleSaveTrip
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: Boolean(shareSignInTrip),
        onClose: () => setShareSignInTrip(null),
        title: "Sign in to Share Trip",
        subtitle: "Upload this local trip to Firestore so you can collaborate and sync across devices.",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              onClick: () => setShareSignInTrip(null),
              disabled: signingIn || syncing,
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "primary",
              loading: signingIn || syncing,
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 16, strokeWidth: 2 }),
              onClick: () => void handleConfirmSignInAndShare(),
              children: "Sign in with Google"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[14px] text-[var(--ct2)] leading-relaxed py-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: shareSignInTrip == null ? void 0 : shareSignInTrip.name }),
          " is currently stored only on this device. Sign in with Google to migrate and share it in the cloud."
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(deletedSnapshot),
        onClose: () => setDeletedSnapshot(null),
        autoHideDuration: 5e3,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 18, strokeWidth: 2 }),
        message: deletedSnapshot ? `Deleted "${deletedSnapshot.trip.name}"` : "",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "tinted", size: "sm", onClick: handleUndoDelete, children: "Undo" })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ShareTripDialog,
      {
        open: Boolean(shareDialogTrip),
        trip: shareDialogTrip,
        onClose: () => setShareDialogTripId(null),
        onNotify: (msg) => setShareToast(msg)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(shareToast),
        onClose: () => setShareToast(null),
        autoHideDuration: 3500,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Cloud, { size: 18, strokeWidth: 2 }),
        message: shareToast ?? ""
      }
    )
  ] });
};
export {
  TripsPage
};
