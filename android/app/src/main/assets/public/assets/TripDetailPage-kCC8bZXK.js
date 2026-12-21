import { c as createLucideIcon, n as jsxRuntimeExports, u as useAuth, r as reactExports, $ as useTripComments, a0 as useCommentReadVersion, a1 as useCommentActions, a2 as getCommentLastReadAt, l as isTripOwner, a3 as markCommentThreadRead, Y as EL15GlassDialog, a4 as EL14IconTile, a5 as MessageSquare, a6 as formatRelativeTime, T as Trash, O as EL03Input, H as EL01Button, a7 as useTripActivity, U as Users, J as Wallet, M as MapPin, E as EL05Card, L as EL02Chip, e as usePrivacyMode, p as formatCurrency, q as EL08IconButton, G as GlassMenuPortal, P as Pencil, a8 as ChevronRight, b as useDisplayPreferences, a9 as Plane, aa as Hotel, ab as LogOut, ac as TrainFront, a as useCurrencyPreference, v as getTripDurationDays, B as convertExpenseToDisplayCurrency, i as convertTripBudgetToCurrency, D as splitFormattedCurrency, ad as FileText, X, ae as useChecklist, af as setActiveEditingEntity, ag as clearActiveEditingEntity, ah as EL07ProgressBar, I as Plus, ai as GroupedList, Z as EL16Toast, aj as React, ak as Ticket, al as ShieldCheck, am as useWalletLockConfig, an as isPlatformBiometricAvailable, ao as Lock, ap as FingerprintPattern, aq as KeyRound, ar as LockOpen, as as verifyBiometricPasskey, at as hashWalletPin, au as writeWalletLockConfig, av as enrollBiometricPasskey, f as resolveCoverThemeColor, w as formatDateRangePreference, aw as useThemePreference, o as Calendar, ax as Download, ay as isCapacitorNative, az as nativeShare, aA as useParams, x as useNavigate, aB as useSearchParams, aC as useTrip, y as useTrips, aD as usePlaces, aE as useExpenses, F as Compass, Q as navigateWithTransition, aF as LoaderCircle, C as Cloud, aG as Map$1, R as EL08Fab, aH as getEffectiveExchangeRatesForTarget, _ as reactDomExports } from "./index-8qpYqzyj.js";
import { u as useMemberProfiles } from "./useMemberProfiles-D3Wd_R6s.js";
import { S as Share2, C as Copy, u as useTripPresence, a as ShareTripDialog } from "./ShareTripDialog-BaHgBDYN.js";
import { a as MemberAvatar, g as getSortedMemberEntries, M as MemberAvatarStack } from "./MemberAvatarStack-D-v6wQTC.js";
import { E as EL04Segmented } from "./GlassSegmentedControl-D4t5KE-9.js";
import { S as Send, C as CommentTriggerButton, P as PlaneTakeoff, a as PlaneLanding, A as ArrowRight, g as getThreadCommentStats, b as PlaceFormDialog, c as CommentThreadSheet } from "./PlaceFormDialog-CBibtI1y.js";
import { R as RotateCcwClock } from "./rotate-ccw-clock-BiB2ZdOi.js";
import { g as getCategoryMeta, s as supportsPlaceStatus, a as getPlaceStatusMeta, b as getCategoryLucideIcon, c as getPlaceStatusLucideIcon, P as PLACE_STATUS_OPTIONS, d as getDateForTripDay, f as formatTime12h, e as computeFlightDuration, h as getAirlineMonogram, i as formatShortDisplayDate, j as getISODateForTripDay, k as computeNights, l as formatLastEditedBy, m as mapPlaceCategoryToExpenseCategory } from "./placeCategories-DzN8w81X.js";
import { C as Clock } from "./clock-DLFGyRN6.js";
import { E as EllipsisVertical, a as EL06StatTile } from "./GlassStatTile-DQqRRbxt.js";
import { C as Check } from "./check-C-y3LFAg.js";
import { L as LogIn } from "./log-in-C6CzwlJ8.js";
import { L as ListChecks, h as hasValidCoordinates, c as calculateDistanceKm, u as useTripDestinationMeta, r as renderWeatherIcon, W as WeatherChip, e as estimateTravelLeg, F as Footprints } from "./WeatherChip-C06855UP.js";
import { G as GlassSelect } from "./GlassSelect-E_7AN4k8.js";
import { E as EL10Switch } from "./GlassSwitch-Cdt-z1K0.js";
import { E as Eye } from "./eye-CLBSPY5x.js";
import "./firebase-BDsNgudU.js";
import "./link-horizontal-off-BIXxmW2P.js";
const __iconData$8 = {
  name: "arrow-left",
  size: 24,
  node: [
    ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
    ["path", { d: "M19 12H5", key: "x3x0zl" }]
  ]
};
__iconData$8.node;
const ArrowLeft = createLucideIcon(__iconData$8);
const __iconData$7 = {
  name: "award",
  size: 24,
  node: [
    [
      "path",
      {
        d: "m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526",
        key: "1yiouv"
      }
    ],
    ["circle", { cx: "12", cy: "8", r: "6", key: "1vp47v" }]
  ]
};
__iconData$7.node;
const Award = createLucideIcon(__iconData$7);
const __iconData$6 = {
  name: "backpack",
  size: 24,
  node: [
    [
      "path",
      { d: "M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z", key: "1ol0lm" }
    ],
    ["path", { d: "M8 10h8", key: "c7uz4u" }],
    ["path", { d: "M8 18h8", key: "1no2b1" }],
    ["path", { d: "M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6", key: "1fr6do" }],
    ["path", { d: "M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2", key: "donm21" }]
  ]
};
__iconData$6.node;
const Backpack = createLucideIcon(__iconData$6);
const __iconData$5 = {
  name: "folder-input",
  size: 24,
  node: [
    ["path", { d: "M2 13h8", key: "e3bqtz" }],
    [
      "path",
      {
        d: "M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1",
        key: "fm4g5t"
      }
    ],
    ["path", { d: "m7 16 3-3-3-3", key: "x3q88a" }]
  ]
};
__iconData$5.node;
const FolderInput = createLucideIcon(__iconData$5);
const __iconData$4 = {
  name: "grip-vertical",
  size: 24,
  node: [
    ["circle", { cx: "9", cy: "12", r: "1", key: "1vctgf" }],
    ["circle", { cx: "9", cy: "5", r: "1", key: "hp0tcf" }],
    ["circle", { cx: "9", cy: "19", r: "1", key: "fkjjf6" }],
    ["circle", { cx: "15", cy: "12", r: "1", key: "1tmaij" }],
    ["circle", { cx: "15", cy: "5", r: "1", key: "19l28e" }],
    ["circle", { cx: "15", cy: "19", r: "1", key: "f4zoj3" }]
  ]
};
__iconData$4.node;
const GripVertical = createLucideIcon(__iconData$4);
const __iconData$3 = {
  name: "luggage",
  size: 24,
  node: [
    [
      "path",
      { d: "M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2", key: "1m57jg" }
    ],
    ["path", { d: "M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14", key: "1l99gc" }],
    ["path", { d: "M10 20h4", key: "ni2waw" }],
    ["circle", { cx: "16", cy: "20", r: "2", key: "1vifvg" }],
    ["circle", { cx: "8", cy: "20", r: "2", key: "ckkr5m" }]
  ]
};
__iconData$3.node;
const Luggage = createLucideIcon(__iconData$3);
const __iconData$2 = {
  name: "maximize-2",
  size: 24,
  node: [
    ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
    ["path", { d: "m21 3-7 7", key: "1l2asr" }],
    ["path", { d: "m3 21 7-7", key: "tjx5ai" }],
    ["path", { d: "M9 21H3v-6", key: "wtvkvv" }]
  ]
};
__iconData$2.node;
const Maximize2 = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "sticky-note",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z",
        key: "1dfntj"
      }
    ],
    ["path", { d: "M15 3v5a1 1 0 0 0 1 1h5", key: "6s6qgf" }]
  ]
};
__iconData$1.node;
const StickyNote = createLucideIcon(__iconData$1);
const __iconData = {
  name: "wallet-cards",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M3 11h3.75a2 2 0 0 1 1.6.8l.45.6a4 4 0 0 0 6.4 0l.45-.6a2 2 0 0 1 1.6-.8H21",
        key: "1vwh6y"
      }
    ],
    ["path", { d: "M3 7h18", key: "1uiuf2" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }]
  ]
};
__iconData.node;
const WalletCards = createLucideIcon(__iconData);
const GlassCheckbox = ({
  checked,
  onChange,
  label,
  disabled = false,
  ariaLabel,
  className = ""
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "label",
    {
      className: [
        "inline-flex items-center gap-2 min-h-[var(--h-btn)] min-w-[var(--h-btn)] cursor-pointer select-none",
        disabled ? "opacity-40 pointer-events-none" : "",
        className
      ].join(" "),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "relative inline-flex items-center justify-center w-[var(--h-btn)] h-[var(--h-btn)] -m-2.5 shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              checked,
              disabled,
              "aria-label": ariaLabel,
              onChange: (e) => onChange(e.target.checked),
              className: "peer sr-only"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              "aria-hidden": "true",
              className: [
                "checkbox inline-flex items-center justify-center transition-colors duration-150",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent)]",
                checked ? "on" : ""
              ].filter(Boolean).join(" "),
              children: checked && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 14, strokeWidth: 2.5 })
            }
          )
        ] }),
        label && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[14px] text-[var(--ct)]", children: label })
      ]
    }
  );
};
const EL11Checkbox = GlassCheckbox;
function getTargetBadge(targetType) {
  switch (targetType) {
    case "stop":
      return { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size: 12, strokeWidth: 2.2 }), color: "var(--accent)" };
    case "expense":
      return { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { size: 12, strokeWidth: 2.2 }), color: "#F2A33A" };
    case "packing":
      return { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Luggage, { size: 12, strokeWidth: 2.2 }), color: "var(--accent)" };
    case "comment":
      return { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: 12, strokeWidth: 2.2 }), color: "var(--accent)" };
    case "note":
      return { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(StickyNote, { size: 12, strokeWidth: 2.2 }), color: "#F2A33A" };
    case "member":
    case "invite":
      return { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 12, strokeWidth: 2.2 }), color: "var(--accent)" };
    default:
      return { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcwClock, { size: 12, strokeWidth: 2.2 }), color: "var(--accent)" };
  }
}
const TripActivityList = ({
  trip,
  role,
  maxItems = 30
}) => {
  const { user } = useAuth();
  const rawActivity = useTripActivity(trip.id);
  const [nowMs, setNowMs] = reactExports.useState(() => Date.now());
  reactExports.useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 3e4);
    return () => window.clearInterval(timer);
  }, []);
  const hideBudget = role === "viewer" && Boolean(trip.hideBudgetFromViewers);
  const visibleActivity = reactExports.useMemo(() => {
    const filtered = hideBudget ? rawActivity.filter((item) => item.targetType !== "expense") : rawActivity;
    return filtered.slice(0, maxItems);
  }, [rawActivity, hideBudget, maxItems]);
  const actorUids = reactExports.useMemo(
    () => Array.from(new Set(visibleActivity.map((item) => item.actorId).filter(Boolean))),
    [visibleActivity]
  );
  const profiles = useMemberProfiles(actorUids);
  if (visibleActivity.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-6 text-center flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcwClock, { size: 18, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13.5px] font-bold text-[var(--ct)]", children: "No recent activity yet" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[230px]", children: "Edits to stops, expenses, packing items, and comments appear here live." })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col divide-y divide-[var(--divider)]", children: visibleActivity.map((entry, idx) => {
    const profile = profiles[entry.actorId];
    const isMe = entry.actorId === (user == null ? void 0 : user.uid);
    const displayName = (profile == null ? void 0 : profile.displayName) || entry.actorName || (isMe ? "You" : "Collaborator");
    const photoURL = isMe ? (profile == null ? void 0 : profile.photoURL) || (user == null ? void 0 : user.photoURL) || void 0 : profile == null ? void 0 : profile.photoURL;
    const badge = getTargetBadge(entry.targetType);
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex items-start gap-2.5 py-2.5 first:pt-0.5 last:pb-0.5",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative shrink-0 mt-0.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              MemberAvatar,
              {
                uid: entry.actorId,
                name: displayName,
                photoURL,
                size: 28,
                ringColor: "var(--elevated)"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                "aria-hidden": "true",
                style: {
                  backgroundColor: "var(--bg)",
                  color: badge.color,
                  boxShadow: "0 0 0 1px var(--divider)"
                },
                className: "absolute -bottom-1 -right-1 w-4 h-4 rounded-full inline-flex items-center justify-center",
                children: badge.icon
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[12.5px] font-semibold text-[var(--ct)] leading-snug break-words", children: entry.summary }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium text-[var(--ct2)] tabular-nums", children: formatRelativeTime(entry.createdAt, nowMs) })
          ] })
        ]
      },
      entry.cloudId ?? entry.id ?? idx
    );
  }) });
};
const TripActivitySheet = ({
  open,
  trip,
  role,
  canEdit = false,
  onClose,
  onNotify
}) => {
  const { user } = useAuth();
  const [tab, setTab] = reactExports.useState("activity");
  const [draft, setDraft] = reactExports.useState("");
  const [sending, setSending] = reactExports.useState(false);
  const [deletingId, setDeletingId] = reactExports.useState(null);
  const [nowMs, setNowMs] = reactExports.useState(() => Date.now());
  const allComments = useTripComments(trip.id);
  const commentReadVersion = useCommentReadVersion();
  const { addComment, deleteComment } = useCommentActions(trip);
  const tripLevelComments = reactExports.useMemo(() => {
    if (!trip.cloudId) return [];
    return allComments.filter(
      (c) => !c.deleted && c.targetType === "trip" && c.targetId === trip.cloudId
    );
  }, [allComments, trip.cloudId]);
  const hasUnreadComments = reactExports.useMemo(() => {
    if (!trip.cloudId || tripLevelComments.length === 0) return false;
    const lastReadAt = getCommentLastReadAt(trip.cloudId, "trip", trip.cloudId);
    return tripLevelComments.some(
      (c) => c.authorId !== (user == null ? void 0 : user.uid) && c.createdAt > lastReadAt
    );
  }, [trip.cloudId, tripLevelComments, user == null ? void 0 : user.uid, commentReadVersion]);
  const authorUids = reactExports.useMemo(
    () => Array.from(new Set(tripLevelComments.map((c) => c.authorId).filter(Boolean))),
    [tripLevelComments]
  );
  const commentProfiles = useMemberProfiles(authorUids);
  const owner = isTripOwner(trip, user == null ? void 0 : user.uid);
  reactExports.useEffect(() => {
    if (!open) {
      setDraft("");
      return;
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 3e4);
    return () => window.clearInterval(timer);
  }, [open]);
  reactExports.useEffect(() => {
    if (!open || tab !== "comments" || !trip.cloudId) return;
    const latestCreatedAt = tripLevelComments.reduce(
      (max, c) => c.createdAt > max ? c.createdAt : max,
      0
    );
    markCommentThreadRead(
      trip.cloudId,
      "trip",
      trip.cloudId,
      Math.max(Date.now(), latestCreatedAt + 1)
    );
  }, [open, tab, trip.cloudId, tripLevelComments]);
  const handleSubmitComment = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !trip.cloudId || !canEdit || sending) return;
    setSending(true);
    try {
      await addComment("trip", trip.cloudId, trimmed, trip.name);
      setDraft("");
      markCommentThreadRead(trip.cloudId, "trip", trip.cloudId, Date.now() + 1);
    } catch {
      onNotify == null ? void 0 : onNotify("Could not post comment. Please try again.");
    } finally {
      setSending(false);
    }
  };
  const handleDeleteComment = async (comment) => {
    const key = comment.cloudId ?? String(comment.id ?? "");
    if (!key || deletingId) return;
    setDeletingId(key);
    try {
      await deleteComment(comment);
      onNotify == null ? void 0 : onNotify("Comment deleted");
    } catch {
      onNotify == null ? void 0 : onNotify("Could not delete comment.");
    } finally {
      setDeletingId(null);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    EL15GlassDialog,
    {
      open,
      onClose,
      maxWidth: 480,
      headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: tab === "comments" ? /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: 18, strokeWidth: 2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcwClock, { size: 18, strokeWidth: 2 }) }),
      title: tab === "comments" ? "Trip Comments" : "Trip Activity",
      subtitle: `Collaboration in "${trip.name}"`,
      footer: tab === "comments" && canEdit ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          onSubmit: (e) => void handleSubmitComment(e),
          className: "flex items-center gap-2 w-full",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                placeholder: "Write a trip comment...",
                "aria-label": "Write a trip comment",
                maxLength: 500,
                value: draft,
                onChange: (e) => setDraft(e.target.value)
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL01Button,
              {
                type: "submit",
                variant: "primary",
                size: "sm",
                loading: sending,
                disabled: !draft.trim() || sending,
                startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { size: 14, strokeWidth: 2 }),
                children: "Send"
              }
            )
          ]
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "primary", fullWidth: true, onClick: onClose, children: "Close" }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-1 flex flex-col gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL04Segmented,
          {
            ariaLabel: "Activity and Comments",
            value: tab,
            onChange: setTab,
            options: [
              { value: "activity", label: "Activity" },
              {
                value: "comments",
                ariaLabel: hasUnreadComments ? "Comments (unread)" : "Comments",
                label: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Comments" }),
                  hasUnreadComments && tab !== "comments" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      "aria-hidden": "true",
                      className: "w-1.5 h-1.5 rounded-full bg-[var(--danger)] shrink-0"
                    }
                  )
                ] })
              }
            ]
          }
        ),
        tab === "activity" ? /* @__PURE__ */ jsxRuntimeExports.jsx(TripActivityList, { trip, role, maxItems: 50 }) : tripLevelComments.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-6 text-center flex flex-col items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: 18, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "label text-[var(--ct)]", children: "No trip comments yet" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[240px]", children: canEdit ? "Start a group note or tap the comment icon on any stop." : "Comments posted by trip editors will appear here." })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: tripLevelComments.map((comment, idx) => {
          const key = comment.cloudId ?? String(comment.id ?? idx);
          const profile = commentProfiles[comment.authorId];
          const isMe = comment.authorId === (user == null ? void 0 : user.uid);
          const authorName = (profile == null ? void 0 : profile.displayName) || comment.authorName || (isMe ? "You" : "Member");
          const photoURL = isMe ? (profile == null ? void 0 : profile.photoURL) || (user == null ? void 0 : user.photoURL) || void 0 : profile == null ? void 0 : profile.photoURL;
          const canDelete = canEdit && (owner || isMe);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5 flex items-start gap-2.5",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  MemberAvatar,
                  {
                    uid: comment.authorId,
                    name: authorName,
                    photoURL,
                    size: 28,
                    ringColor: "var(--dialog)"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-bold text-[var(--ct)] truncate", children: authorName }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 shrink-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-[var(--ct2)] tabular-nums", children: formatRelativeTime(comment.createdAt, nowMs) }),
                      canDelete && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          "aria-label": "Delete comment",
                          disabled: deletingId === key,
                          onClick: () => void handleDeleteComment(comment),
                          className: "touch-target-44 inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--ct2)] hover:text-[var(--danger)] hover:bg-[var(--field)] bg-transparent border-0 cursor-pointer transition-colors",
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 12.5, strokeWidth: 2 })
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable mt-0.5 text-[13px] text-[var(--ct)] whitespace-pre-wrap break-words leading-snug", children: comment.text })
                ] })
              ]
            },
            key
          );
        }) })
      ] })
    }
  );
};
const ROLE_LABEL = {
  owner: "Owner",
  editor: "Editor",
  viewer: "Viewer"
};
const TripCollabSidePane = ({
  trip,
  role,
  canEdit,
  profiles,
  activeUids,
  syncing = false,
  onShare,
  onManageMembers,
  onNotify
}) => {
  const { user } = useAuth();
  const [tab, setTab] = reactExports.useState("activity");
  const [draft, setDraft] = reactExports.useState("");
  const [sending, setSending] = reactExports.useState(false);
  const [deletingId, setDeletingId] = reactExports.useState(null);
  const [nowMs, setNowMs] = reactExports.useState(() => Date.now());
  const allComments = useTripComments(trip.id);
  const commentReadVersion = useCommentReadVersion();
  const { addComment, deleteComment } = useCommentActions(trip);
  reactExports.useEffect(() => {
    if (tab !== "comments") return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 3e4);
    return () => window.clearInterval(timer);
  }, [tab]);
  const memberEntries = reactExports.useMemo(
    () => getSortedMemberEntries(trip.members, trip.ownerId, user == null ? void 0 : user.uid),
    [trip.members, trip.ownerId, user == null ? void 0 : user.uid]
  );
  const tripLevelComments = reactExports.useMemo(() => {
    if (!trip.cloudId) return [];
    return allComments.filter(
      (c) => !c.deleted && c.targetType === "trip" && c.targetId === trip.cloudId
    );
  }, [allComments, trip.cloudId]);
  const hasUnreadComments = reactExports.useMemo(() => {
    if (!trip.cloudId || tripLevelComments.length === 0) return false;
    const lastReadAt = getCommentLastReadAt(trip.cloudId, "trip", trip.cloudId);
    return tripLevelComments.some(
      (c) => c.authorId !== (user == null ? void 0 : user.uid) && c.createdAt > lastReadAt
    );
  }, [trip.cloudId, tripLevelComments, user == null ? void 0 : user.uid, commentReadVersion]);
  reactExports.useEffect(() => {
    if (tab !== "comments" || !trip.cloudId) return;
    const latestCreatedAt = tripLevelComments.reduce(
      (max, c) => c.createdAt > max ? c.createdAt : max,
      0
    );
    markCommentThreadRead(
      trip.cloudId,
      "trip",
      trip.cloudId,
      Math.max(Date.now(), latestCreatedAt + 1)
    );
  }, [tab, trip.cloudId, tripLevelComments]);
  const commentAuthorUids = reactExports.useMemo(
    () => Array.from(new Set(tripLevelComments.map((c) => c.authorId).filter(Boolean))),
    [tripLevelComments]
  );
  const commentProfiles = useMemberProfiles(commentAuthorUids);
  const owner = isTripOwner(trip, user == null ? void 0 : user.uid);
  const handleSubmitComment = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !trip.cloudId || !canEdit || sending) return;
    setSending(true);
    try {
      await addComment("trip", trip.cloudId, trimmed, trip.name);
      setDraft("");
    } catch {
      onNotify == null ? void 0 : onNotify("Could not post comment. Please try again.");
    } finally {
      setSending(false);
    }
  };
  const handleDeleteComment = async (comment) => {
    const key = comment.cloudId ?? String(comment.id ?? "");
    if (!key || deletingId) return;
    setDeletingId(key);
    try {
      await deleteComment(comment);
      onNotify == null ? void 0 : onNotify("Comment deleted");
    } catch {
      onNotify == null ? void 0 : onNotify("Could not delete comment.");
    } finally {
      setDeletingId(null);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "flex flex-col gap-3.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL04Segmented,
      {
        ariaLabel: "Collaboration view",
        value: tab,
        onChange: setTab,
        options: [
          { value: "activity", label: "Activity" },
          { value: "members", label: "Members" },
          {
            value: "comments",
            ariaLabel: hasUnreadComments ? "Comments (unread)" : "Comments",
            label: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Comments" }),
              hasUnreadComments && tab !== "comments" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  "aria-hidden": "true",
                  className: "w-1.5 h-1.5 rounded-full bg-[var(--danger)] shrink-0"
                }
              )
            ] })
          }
        ]
      }
    ),
    tab === "activity" && (trip.cloudId ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-[280px] overflow-y-auto pr-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TripActivityList, { trip, role, maxItems: 25 }) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-4 text-center flex flex-col items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcwClock, { size: 18, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)]", children: "Live trip activity" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[240px] leading-relaxed", children: "Share this trip to see collaborator edits, comments, and packing updates in real time." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "tinted",
          size: "sm",
          loading: syncing,
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 15, strokeWidth: 2 }),
          onClick: onShare,
          children: "Share trip"
        }
      )
    ] })),
    tab === "members" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3", children: [
      trip.cloudId && memberEntries.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] divide-y divide-[var(--divider)] overflow-hidden", children: memberEntries.map(([uid, memberRole]) => {
        const profile = profiles[uid];
        const isMe = uid === (user == null ? void 0 : user.uid);
        const displayName = (profile == null ? void 0 : profile.displayName) || (isMe ? (user == null ? void 0 : user.displayName) || "You" : "Collaborator");
        const photoURL = isMe ? (profile == null ? void 0 : profile.photoURL) || (user == null ? void 0 : user.photoURL) || void 0 : profile == null ? void 0 : profile.photoURL;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "list-item !px-3.5 !py-2.5 !gap-3 bg-transparent",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                MemberAvatar,
                {
                  uid,
                  name: displayName,
                  photoURL,
                  size: 32,
                  ringColor: "var(--field)",
                  isOnline: activeUids.has(uid)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[13.5px] font-bold text-[var(--ct)] truncate", children: [
                  displayName,
                  isMe ? " (You)" : ""
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption truncate", children: activeUids.has(uid) ? "Viewing now" : isMe && (user == null ? void 0 : user.email) ? user.email : ROLE_LABEL[memberRole] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  tone: memberRole === "viewer" ? "neutral" : "accent",
                  className: memberRole === "viewer" ? "!bg-[var(--surface)] !h-[26px] !px-2.5 !text-[11.5px]" : "!bg-[var(--tint)] !h-[26px] !px-2.5 !text-[11.5px]",
                  label: ROLE_LABEL[memberRole]
                }
              )
            ]
          },
          uid
        );
      }) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          MemberAvatar,
          {
            uid: (user == null ? void 0 : user.uid) ?? "local-owner",
            name: (user == null ? void 0 : user.displayName) || "You",
            photoURL: (user == null ? void 0 : user.photoURL) || void 0,
            size: 34,
            ringColor: "var(--field)"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13.5px] font-bold text-[var(--ct)] truncate", children: (user == null ? void 0 : user.displayName) || "You (Local)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption truncate", children: "Stored on this device" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            tone: "accent",
            className: "!bg-[var(--tint)] !h-[26px] !px-2.5 !text-[11.5px]",
            label: "Owner"
          }
        )
      ] }),
      trip.cloudId ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "tinted",
          size: "sm",
          fullWidth: true,
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 15, strokeWidth: 2 }),
          onClick: onManageMembers,
          children: "Manage members & roles"
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "tinted",
          size: "sm",
          fullWidth: true,
          loading: syncing,
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 15, strokeWidth: 2 }),
          onClick: onShare,
          children: "Share & invite collaborators"
        }
      )
    ] }),
    tab === "comments" && (trip.cloudId ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3", children: [
      tripLevelComments.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-4 text-center flex flex-col items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: 18, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13.5px] font-bold text-[var(--ct)]", children: "No trip comments yet" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[230px]", children: "Discuss plans here or tap the comment icon on any itinerary stop." })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-[240px] overflow-y-auto pr-1 flex flex-col gap-2", children: tripLevelComments.map((comment, idx) => {
        const key = comment.cloudId ?? String(comment.id ?? idx);
        const profile = commentProfiles[comment.authorId] ?? profiles[comment.authorId];
        const isMe = comment.authorId === (user == null ? void 0 : user.uid);
        const authorName = (profile == null ? void 0 : profile.displayName) || comment.authorName || (isMe ? "You" : "Member");
        const photoURL = isMe ? (profile == null ? void 0 : profile.photoURL) || (user == null ? void 0 : user.photoURL) || void 0 : profile == null ? void 0 : profile.photoURL;
        const canDelete = owner || isMe;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2.5 flex items-start gap-2.5",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                MemberAvatar,
                {
                  uid: comment.authorId,
                  name: authorName,
                  photoURL,
                  size: 26,
                  ringColor: "var(--field)"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[12.5px] font-bold text-[var(--ct)] truncate", children: authorName }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-[var(--ct2)] tabular-nums shrink-0", children: formatRelativeTime(comment.createdAt, nowMs) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable mt-0.5 text-[13px] text-[var(--ct)] break-words leading-snug", children: comment.text })
              ] }),
              canDelete && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  "aria-label": "Delete comment",
                  disabled: deletingId === key,
                  onClick: () => void handleDeleteComment(comment),
                  className: "touch-target-44 p-1.5 rounded-full text-[var(--ct3)] hover:text-[var(--danger)] bg-transparent border-0 cursor-pointer shrink-0 transition-colors",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 13, strokeWidth: 2 })
                }
              )
            ]
          },
          key
        );
      }) }),
      canEdit && /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmitComment, className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: draft,
            onChange: (e) => setDraft(e.target.value),
            placeholder: "Write a trip comment...",
            "aria-label": "Write a trip comment",
            maxLength: 500,
            className: "message-input flex-1 min-w-0 px-4 border-0 text-[16px] font-medium text-[var(--ct)] placeholder:text-[var(--ct2)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "submit",
            disabled: !draft.trim() || sending,
            "aria-label": "Send comment",
            className: "icon-btn shrink-0 bg-[var(--accent)] text-[var(--on-accent)] border-0 cursor-pointer disabled:opacity-40 transition-transform active:scale-95",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { size: 16, strokeWidth: 2 })
          }
        )
      ] })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-4 text-center flex flex-col items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: 18, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)]", children: "Trip comments" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[240px] leading-relaxed", children: "Share this trip to chat about itinerary stops and trip notes with your group." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "tinted",
          size: "sm",
          loading: syncing,
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 15, strokeWidth: 2 }),
          onClick: onShare,
          children: "Share trip"
        }
      )
    ] }))
  ] });
};
const ExpenseBadge = ({ expense, className = "" }) => {
  const { maskMoney } = usePrivacyMode();
  if (!expense || expense.amount <= 0) {
    return null;
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    EL02Chip,
    {
      tone: "accent",
      className: ["!bg-[var(--tint)]", className].filter(Boolean).join(" "),
      label: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: maskMoney(formatCurrency(expense.amount, expense.currency)) })
    }
  );
};
function getStatusChipTone(status) {
  if (status === "completed") return "accent";
  if (status === "cancelled") return "danger";
  return "neutral";
}
const ItineraryStopCard = ({
  place,
  linkedExpense,
  index,
  totalDays,
  tripStartDate,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onEdit,
  onChangeStatus,
  onMoveToDay,
  onDelete,
  readOnly = false,
  lastEditedLabel,
  commentCount = 0,
  hasUnreadComments = false,
  onOpenComments
}) => {
  const [menuOpen, setMenuOpen] = reactExports.useState(false);
  const menuContainerRef = reactExports.useRef(null);
  const meta = getCategoryMeta(place.category);
  const showStatus = supportsPlaceStatus(place.category);
  const activeStatus = place.status ?? "plan";
  const statusMeta = getPlaceStatusMeta(activeStatus);
  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      draggable: !readOnly,
      onDragStart: !readOnly ? onDragStart : void 0,
      onDragOver: !readOnly ? onDragOver : void 0,
      onDrop: !readOnly ? onDrop : void 0,
      onDragEnd: !readOnly ? onDragEnd : void 0,
      className: [
        "list-item relative !py-3 !items-start transition-colors duration-150",
        !readOnly ? "hover:bg-[var(--surface)]/50" : "",
        isDragging ? "opacity-45" : "opacity-100",
        isDropTarget ? "ring-2 ring-inset ring-[var(--accent)] bg-[var(--tint)]/30" : ""
      ].join(" "),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 pt-0.5 shrink-0", children: [
          !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              "aria-hidden": "true",
              className: "text-[var(--ct3)] cursor-grab active:cursor-grabbing py-1.5 -ml-1",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(GripVertical, { size: 15, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: meta.color, fgColor: "#FFFFFF", children: getCategoryLucideIcon(place.category, 17) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold bg-[var(--elevated)] text-[var(--ct)] border border-[var(--divider)] tabular-nums shadow-sm",
                children: index + 1
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            role: !readOnly ? "button" : void 0,
            tabIndex: !readOnly ? 0 : void 0,
            onClick: () => {
              if (!readOnly && !menuOpen) onEdit(place);
            },
            onKeyDown: (e) => {
              if (readOnly) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onEdit(place);
              }
            },
            className: [
              "flex-1 min-w-0 py-0.5 text-left",
              !readOnly ? "cursor-pointer" : ""
            ].join(" "),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "h3",
                {
                  className: [
                    "text-[15px] min-[700px]:text-[15.5px] font-bold text-[var(--ct)] leading-snug break-words",
                    showStatus && activeStatus === "cancelled" ? "line-through opacity-60" : ""
                  ].join(" "),
                  children: place.name
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex items-center gap-1.5 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL02Chip,
                  {
                    tone: "neutral",
                    label: meta.label,
                    className: "!bg-[var(--field)] max-[699px]:!h-[26px] max-[699px]:!px-2.5 max-[699px]:!text-[11.5px]"
                  }
                ),
                showStatus && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL02Chip,
                  {
                    tone: getStatusChipTone(activeStatus),
                    icon: getPlaceStatusLucideIcon(activeStatus, 12),
                    label: statusMeta.label,
                    className: [
                      activeStatus === "completed" ? "!bg-[var(--tint)]" : activeStatus === "plan" ? "!bg-[var(--field)]" : "",
                      "max-[699px]:!h-[26px] max-[699px]:!px-2.5 max-[699px]:!text-[11.5px]"
                    ].filter(Boolean).join(" ")
                  }
                ),
                place.time && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL02Chip,
                  {
                    tone: "neutral",
                    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 11, strokeWidth: 2 }),
                    label: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: place.time }),
                    className: "!bg-[var(--field)] max-[699px]:!h-[26px] max-[699px]:!px-2.5 max-[699px]:!text-[11.5px]"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  ExpenseBadge,
                  {
                    expense: linkedExpense,
                    className: "max-[699px]:!h-[26px] max-[699px]:!px-2.5 max-[699px]:!text-[11.5px]"
                  }
                )
              ] }),
              place.notes && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable mt-1.5 text-[13px] text-[var(--ct2)] line-clamp-2", children: place.notes }),
              (lastEditedLabel || onOpenComments) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "mt-2 flex items-center justify-between gap-2 min-w-0",
                  onClick: (e) => e.stopPropagation(),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption truncate", children: lastEditedLabel ?? "" }),
                    onOpenComments && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      CommentTriggerButton,
                      {
                        compact: true,
                        count: commentCount,
                        hasUnread: hasUnreadComments,
                        ariaLabel: `Comments for ${place.name}`,
                        onClick: () => onOpenComments(place)
                      }
                    )
                  ]
                }
              )
            ]
          }
        ),
        !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-0.5 shrink-0 pt-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: menuContainerRef, className: "relative", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL08IconButton,
              {
                variant: "ghost",
                "aria-label": "Stop options",
                "aria-expanded": menuOpen,
                onClick: (e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                },
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(EllipsisVertical, { size: 18, strokeWidth: 2 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              GlassMenuPortal,
              {
                open: menuOpen,
                anchorRef: menuContainerRef,
                onClose: () => setMenuOpen(false),
                width: 200,
                maxHeight: 300,
                ariaLabel: "Stop options",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      onClick: () => {
                        setMenuOpen(false);
                        onEdit(place);
                      },
                      className: "w-full text-left text-[13px] font-semibold text-[var(--ct)] hover:bg-[var(--surface)] transition-colors cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 14, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Edit stop" })
                      ]
                    }
                  ),
                  showStatus && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide !h-auto !py-1.5", children: "Status" }),
                    PLACE_STATUS_OPTIONS.map((opt) => {
                      const isSelected = activeStatus === opt.value;
                      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          role: "menuitemradio",
                          "aria-checked": isSelected,
                          onClick: () => {
                            setMenuOpen(false);
                            if (opt.value !== activeStatus) {
                              onChangeStatus(place, opt.value);
                            }
                          },
                          className: [
                            "justify-between w-full text-left text-[13px] transition-colors cursor-pointer",
                            isSelected ? "bg-[var(--surface)] text-[var(--accent)] font-bold" : "text-[var(--ct)] font-medium hover:bg-[var(--surface)]"
                          ].join(" "),
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2.5", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx(
                                "span",
                                {
                                  className: opt.value === "cancelled" ? "text-[var(--danger)]" : opt.value === "completed" ? "text-[var(--accent)]" : "text-[var(--ct2)]",
                                  children: getPlaceStatusLucideIcon(opt.value, 14)
                                }
                              ),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: opt.label })
                            ] }),
                            isSelected && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 14, strokeWidth: 2.5 })
                          ]
                        },
                        opt.value
                      );
                    })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide !h-auto !py-1.5", children: "Move to day" }),
                  dayOptions.map((targetDay) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      onClick: () => {
                        setMenuOpen(false);
                        onMoveToDay(place, targetDay);
                      },
                      className: "justify-between w-full text-left hover:bg-[var(--surface)] transition-colors cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2.5 min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(FolderInput, { size: 13, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-semibold text-[var(--ct)] truncate", children: targetDay === 0 ? "Ideas" : `Day ${targetDay}` })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption shrink-0 tabular-nums", children: targetDay === 0 ? "" : getDateForTripDay(tripStartDate, targetDay) })
                      ]
                    },
                    targetDay
                  )),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      onClick: () => {
                        setMenuOpen(false);
                        onDelete(place);
                      },
                      className: "w-full text-left text-[13px] font-semibold text-[var(--danger)] hover:bg-[var(--surface)] transition-colors cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 14, strokeWidth: 2, className: "shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Remove stop" })
                      ]
                    }
                  )
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            ChevronRight,
            {
              size: 17,
              strokeWidth: 2,
              className: "text-[var(--ct3)] shrink-0 -mr-1 pointer-events-none",
              "aria-hidden": "true"
            }
          )
        ] })
      ]
    }
  );
};
const DIRECTION_LABEL = {
  departure: "Departure Flight",
  arrival: "Arrival Flight",
  connecting: "Connecting Flight"
};
const FlightCard = ({
  place,
  linkedExpense,
  totalDays,
  tripStartDate,
  onEdit,
  onMoveToDay,
  onDelete,
  readOnly = false,
  lastEditedLabel,
  commentCount = 0,
  hasUnreadComments = false,
  onOpenComments
}) => {
  const [menuOpen, setMenuOpen] = reactExports.useState(false);
  const [detailsOpen, setDetailsOpen] = reactExports.useState(false);
  const menuContainerRef = reactExports.useRef(null);
  useDisplayPreferences();
  const { maskMoney } = usePrivacyMode();
  const flight = place.flightDetails;
  const airline = (flight == null ? void 0 : flight.airline) || place.name;
  const flightNumber = (flight == null ? void 0 : flight.flightNumber) || "";
  const from = (flight == null ? void 0 : flight.from) || "---";
  const to = (flight == null ? void 0 : flight.to) || "---";
  const depTime = formatTime12h((flight == null ? void 0 : flight.departureTime) || place.time);
  const arrTime = formatTime12h(flight == null ? void 0 : flight.arrivalTime);
  const duration = computeFlightDuration(
    (flight == null ? void 0 : flight.departureTime) || place.time,
    flight == null ? void 0 : flight.arrivalTime
  );
  const monogram = getAirlineMonogram(airline, flightNumber);
  const dateLabel = place.day === 0 ? "Saved Idea" : formatShortDisplayDate(getISODateForTripDay(tripStartDate, place.day));
  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );
  const quickTags = [
    (flight == null ? void 0 : flight.terminal) ? `Terminal ${flight.terminal}` : null,
    (flight == null ? void 0 : flight.gate) ? `Gate ${flight.gate}` : null,
    (flight == null ? void 0 : flight.pnr) ? `PNR ${flight.pnr}` : null
  ].filter(Boolean);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "relative max-[699px]:!p-3.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-3 min-[700px]:mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-[700px]:gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center justify-center w-9 h-9 text-[12px] min-[700px]:w-11 min-[700px]:h-11 min-[700px]:text-[14px] rounded-full font-extrabold tracking-wide shrink-0 bg-[var(--accent)] text-[var(--on-accent)]", children: monogram }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[15px] min-[700px]:text-[16px] font-bold text-[var(--ct)] truncate leading-tight", children: airline }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "caption truncate mt-0.5", children: [
              (flight == null ? void 0 : flight.direction) ? DIRECTION_LABEL[flight.direction] : "Flight",
              (flight == null ? void 0 : flight.bookingCode) ? ` · ${flight.bookingCode}` : ""
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 min-[700px]:gap-1.5 shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL02Chip,
            {
              tone: "neutral",
              className: "!bg-[var(--field)] max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]",
              label: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: dateLabel })
            }
          ),
          !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: menuContainerRef, className: "relative", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL08IconButton,
              {
                variant: "ghost",
                "aria-label": "Flight options",
                "aria-expanded": menuOpen,
                onClick: (e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                },
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(EllipsisVertical, { size: 17, strokeWidth: 2 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              GlassMenuPortal,
              {
                open: menuOpen,
                anchorRef: menuContainerRef,
                onClose: () => setMenuOpen(false),
                width: 200,
                maxHeight: 260,
                ariaLabel: "Flight options",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      onClick: () => {
                        setMenuOpen(false);
                        onEdit(place);
                      },
                      className: "w-full text-left text-[13px] font-semibold text-[var(--ct)] hover:bg-[var(--surface)] transition-colors cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 14, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Edit flight" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide !h-auto !py-1.5", children: "Move to day" }),
                  dayOptions.map((targetDay) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      onClick: () => {
                        setMenuOpen(false);
                        onMoveToDay(place, targetDay);
                      },
                      className: "justify-between w-full text-left hover:bg-[var(--surface)] transition-colors cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2.5 min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(FolderInput, { size: 13, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-semibold text-[var(--ct)] truncate", children: targetDay === 0 ? "Ideas" : `Day ${targetDay}` })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption shrink-0 tabular-nums", children: targetDay === 0 ? "" : getDateForTripDay(tripStartDate, targetDay) })
                      ]
                    },
                    targetDay
                  )),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      onClick: () => {
                        setMenuOpen(false);
                        onDelete(place);
                      },
                      className: "w-full text-left text-[13px] font-semibold text-[var(--danger)] hover:bg-[var(--surface)] transition-colors cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 14, strokeWidth: 2, className: "shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Remove flight" })
                      ]
                    }
                  )
                ]
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 min-[700px]:gap-4 mb-3 min-[700px]:mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[20px] min-[700px]:text-[24px] font-extrabold tracking-[-0.02em] text-[var(--ct)] truncate leading-tight", children: from }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-0.5 min-[700px]:mt-1 flex items-center gap-1 text-[var(--ct2)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(PlaneTakeoff, { size: 13, strokeWidth: 2, className: "shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-semibold tabular-nums truncate", children: depTime || "--:--" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center min-w-[84px] sm:min-w-[112px] px-0.5 min-[700px]:px-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: flightNumber || "FLIGHT" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full flex items-center justify-center gap-1.5 my-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { "aria-hidden": "true", className: "flex-1 flex items-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-1.5 h-1.5 rounded-full bg-[var(--ct3)] shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 border-t border-dashed border-[var(--divider)]" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "glass g-sec relative inline-flex items-center justify-center px-2.5 py-1 rounded-[var(--r-pill)] shrink-0 text-[var(--accent)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plane, { size: 14, strokeWidth: 2 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { "aria-hidden": "true", className: "flex-1 flex items-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 border-t border-dashed border-[var(--divider)]" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" })
            ] })
          ] }),
          duration && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 text-[var(--ct2)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 11, strokeWidth: 2 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-semibold tabular-nums", children: duration })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 text-right", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[20px] min-[700px]:text-[24px] font-extrabold tracking-[-0.02em] text-[var(--ct)] truncate leading-tight", children: to }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-0.5 min-[700px]:mt-1 flex items-center justify-end gap-1 text-[var(--ct2)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(PlaneLanding, { size: 13, strokeWidth: 2, className: "shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-semibold tabular-nums truncate", children: arrTime || "--:--" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-dashed border-[var(--divider)] flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-row min-[700px]:flex-col items-center min-[700px]:items-start flex-wrap gap-1.5 min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            ExpenseBadge,
            {
              expense: linkedExpense,
              className: "max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-medium truncate", children: quickTags.length > 0 ? quickTags.join(" · ") : flightNumber ? `${airline} · ${flightNumber}` : airline }),
          lastEditedLabel && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption truncate", children: lastEditedLabel })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
          onOpenComments && /* @__PURE__ */ jsxRuntimeExports.jsx(
            CommentTriggerButton,
            {
              compact: true,
              count: commentCount,
              hasUnread: hasUnreadComments,
              ariaLabel: `Comments for ${place.name}`,
              onClick: () => onOpenComments(place)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "primary",
              size: "sm",
              className: "shrink-0",
              onClick: () => setDetailsOpen(true),
              children: "View details"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: detailsOpen,
        onClose: () => setDetailsOpen(false),
        phoneCentered: true,
        compact: true,
        maxWidth: 460,
        headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--cat-flights, #2E86C1)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plane, { size: 17, strokeWidth: 2 }) }),
        title: airline,
        subtitle: `${flightNumber ? `${flightNumber} · ` : ""}${dateLabel}`,
        footer: readOnly ? /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "primary", fullWidth: true, onClick: () => setDetailsOpen(false), children: "Done" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5 w-full", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              fullWidth: true,
              onClick: () => {
                setDetailsOpen(false);
                onEdit(place);
              },
              children: "Edit Flight"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "primary", fullWidth: true, onClick: () => setDetailsOpen(false), children: "Done" })
        ] }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5 pt-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[22px] font-extrabold tracking-[-0.02em] text-[var(--ct)] leading-tight truncate", children: from }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-0.5 inline-flex items-center gap-1 caption font-semibold tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(PlaneTakeoff, { size: 12, strokeWidth: 2 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: depTime || "--:--" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center min-w-[78px] px-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-[var(--ct3)] shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1 border-t border-dashed border-[var(--divider)]" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plane, { size: 15, strokeWidth: 2, className: "text-[var(--cat-flights,#2E86C1)] shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1 border-t border-dashed border-[var(--divider)]" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-[var(--cat-flights,#2E86C1)] shrink-0" })
              ] }),
              duration && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-semibold mt-1 tabular-nums", children: duration })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 text-right", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[22px] font-extrabold tracking-[-0.02em] text-[var(--ct)] leading-tight truncate", children: to }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-0.5 inline-flex items-center justify-end gap-1 caption font-semibold tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(PlaneLanding, { size: 12, strokeWidth: 2 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: arrTime || "--:--" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: [
            {
              label: "EXPENSE",
              value: linkedExpense && linkedExpense.amount > 0 ? maskMoney(formatCurrency(linkedExpense.amount, linkedExpense.currency)) : "Not set"
            },
            {
              label: "DIRECTION",
              value: (flight == null ? void 0 : flight.direction) ? DIRECTION_LABEL[flight.direction].replace(" Flight", "") : "Flight"
            },
            { label: "PNR", value: (flight == null ? void 0 : flight.pnr) || "—" },
            { label: "BOOKING", value: (flight == null ? void 0 : flight.bookingCode) || "—" },
            { label: "TERMINAL", value: (flight == null ? void 0 : flight.terminal) || "—" },
            { label: "GATE", value: (flight == null ? void 0 : flight.gate) || "—" }
          ].map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2 min-w-0",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide mb-0.5", children: item.label }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: `text-[14px] font-bold text-[var(--ct)] truncate tabular-nums${item.label === "PNR" || item.label === "BOOKING" ? " selectable" : ""}`,
                    children: item.value
                  }
                )
              ]
            },
            item.label
          )) }),
          place.notes && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide mb-0.5", children: "NOTES" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable text-[13px] text-[var(--ct)] whitespace-pre-line", children: place.notes })
          ] })
        ] })
      }
    )
  ] });
};
const LodgingCard = ({
  place,
  linkedExpense,
  totalDays,
  tripStartDate,
  onEdit,
  onMoveToDay,
  onDelete,
  readOnly = false,
  lastEditedLabel,
  commentCount = 0,
  hasUnreadComments = false,
  onOpenComments
}) => {
  const [menuOpen, setMenuOpen] = reactExports.useState(false);
  const menuContainerRef = reactExports.useRef(null);
  const lodging = place.lodgingDetails;
  const hotelName = (lodging == null ? void 0 : lodging.hotelName) || place.name;
  const checkInDate = lodging == null ? void 0 : lodging.checkInDate;
  const checkInTime = formatTime12h((lodging == null ? void 0 : lodging.checkInTime) || place.time);
  const checkOutDate = lodging == null ? void 0 : lodging.checkOutDate;
  const checkOutTime = formatTime12h(lodging == null ? void 0 : lodging.checkOutTime);
  const nights = computeNights(checkInDate, checkOutDate);
  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "relative max-[699px]:!p-3.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-[700px]:gap-3 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--cat-lodging)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Hotel, { size: 18, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-[15px] min-[700px]:text-[16px] font-bold text-[var(--ct)] truncate leading-snug", children: hotelName }),
          (nights !== null || linkedExpense && linkedExpense.amount > 0) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 flex items-center gap-1.5 flex-wrap", children: [
            nights !== null && /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL02Chip,
              {
                tone: "neutral",
                className: "!bg-[var(--field)] max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]",
                label: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
                  nights,
                  " ",
                  nights === 1 ? "night" : "nights"
                ] })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ExpenseBadge,
              {
                expense: linkedExpense,
                className: "max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
              }
            )
          ] })
        ] })
      ] }),
      !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: menuContainerRef, className: "relative shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL08IconButton,
          {
            variant: "ghost",
            "aria-label": "Lodging options",
            "aria-expanded": menuOpen,
            onClick: (e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(EllipsisVertical, { size: 17, strokeWidth: 2 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          GlassMenuPortal,
          {
            open: menuOpen,
            anchorRef: menuContainerRef,
            onClose: () => setMenuOpen(false),
            width: 200,
            maxHeight: 260,
            ariaLabel: "Lodging options",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    setMenuOpen(false);
                    onEdit(place);
                  },
                  className: "w-full text-left text-[13px] font-semibold text-[var(--ct)] hover:bg-[var(--surface)] transition-colors cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 14, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Edit lodging" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide !h-auto !py-1.5", children: "Move to day" }),
              dayOptions.map((targetDay) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    setMenuOpen(false);
                    onMoveToDay(place, targetDay);
                  },
                  className: "justify-between w-full text-left hover:bg-[var(--surface)] transition-colors cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2.5 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(FolderInput, { size: 13, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-semibold text-[var(--ct)] truncate", children: targetDay === 0 ? "Ideas" : `Day ${targetDay}` })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption shrink-0 tabular-nums", children: targetDay === 0 ? "" : getDateForTripDay(tripStartDate, targetDay) })
                  ]
                },
                targetDay
              )),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    setMenuOpen(false);
                    onDelete(place);
                  },
                  className: "w-full text-left text-[13px] font-semibold text-[var(--danger)] hover:bg-[var(--surface)] transition-colors cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 14, strokeWidth: 2, className: "shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Remove lodging" })
                  ]
                }
              )
            ]
          }
        )
      ] })
    ] }),
    (checkInDate || checkOutDate || checkInTime || checkOutTime) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 min-[700px]:mt-4 grid grid-cols-2 gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[var(--ct2)] mb-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(LogIn, { size: 12, strokeWidth: 2 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Check-in" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline justify-between gap-1.5 min-[700px]:block min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13.5px] min-[700px]:text-[14px] font-bold text-[var(--ct)] truncate tabular-nums", children: checkInDate ? formatShortDisplayDate(checkInDate) : "Not set" }),
          checkInTime && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption tabular-nums shrink-0 min-[700px]:mt-0.5", children: checkInTime })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[var(--ct2)] mb-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { size: 12, strokeWidth: 2 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Check-out" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline justify-between gap-1.5 min-[700px]:block min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13.5px] min-[700px]:text-[14px] font-bold text-[var(--ct)] truncate tabular-nums", children: checkOutDate ? formatShortDisplayDate(checkOutDate) : "Not set" }),
          checkOutTime && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption tabular-nums shrink-0 min-[700px]:mt-0.5", children: checkOutTime })
        ] })
      ] })
    ] }),
    place.notes && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable mt-2.5 min-[700px]:mt-3 text-[13px] text-[var(--ct2)] line-clamp-2", children: place.notes }),
    (lastEditedLabel || onOpenComments) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 pt-2.5 border-t border-dashed border-[var(--divider)] flex items-center justify-between gap-2 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption truncate", children: lastEditedLabel ?? "" }),
      onOpenComments && /* @__PURE__ */ jsxRuntimeExports.jsx(
        CommentTriggerButton,
        {
          compact: true,
          count: commentCount,
          hasUnread: hasUnreadComments,
          ariaLabel: `Comments for ${hotelName}`,
          onClick: () => onOpenComments(place)
        }
      )
    ] })
  ] });
};
const TransitCard = ({
  place,
  linkedExpense,
  totalDays,
  tripStartDate,
  onEdit,
  onMoveToDay,
  onDelete,
  readOnly = false,
  lastEditedLabel,
  commentCount = 0,
  hasUnreadComments = false,
  onOpenComments
}) => {
  const [menuOpen, setMenuOpen] = reactExports.useState(false);
  const menuContainerRef = reactExports.useRef(null);
  const transit = place.transitDetails;
  const from = (transit == null ? void 0 : transit.from) || place.name;
  const to = (transit == null ? void 0 : transit.to) || "";
  const mode = transit == null ? void 0 : transit.mode;
  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsx(EL05Card, { className: "relative max-[699px]:!p-3.5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5 min-[700px]:gap-3 min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--cat-transit)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TrainFront, { size: 18, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-wrap mb-1.5", children: [
          mode && /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL02Chip,
            {
              tone: "accent",
              label: mode,
              className: "!bg-[var(--tint)] max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
            }
          ),
          place.time && /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL02Chip,
            {
              tone: "neutral",
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 12, strokeWidth: 2 }),
              label: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: formatTime12h(place.time) }),
              className: "!bg-[var(--field)] max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            ExpenseBadge,
            {
              expense: linkedExpense,
              className: "max-[699px]:!h-[28px] max-[699px]:!px-2.5 max-[699px]:!text-[12px]"
            }
          )
        ] }),
        to ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-[700px]:gap-2 flex-wrap text-[15px] min-[700px]:text-[16px] font-bold text-[var(--ct)] leading-snug", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: from }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { size: 15, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: to })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[15px] min-[700px]:text-[16px] font-bold text-[var(--ct)] leading-snug", children: place.name }),
        place.notes && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable mt-1.5 text-[13px] text-[var(--ct2)] line-clamp-2", children: place.notes }),
        (lastEditedLabel || onOpenComments) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex items-center justify-between gap-2 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption truncate", children: lastEditedLabel ?? "" }),
          onOpenComments && /* @__PURE__ */ jsxRuntimeExports.jsx(
            CommentTriggerButton,
            {
              compact: true,
              count: commentCount,
              hasUnread: hasUnreadComments,
              ariaLabel: `Comments for ${place.name}`,
              onClick: () => onOpenComments(place)
            }
          )
        ] })
      ] })
    ] }),
    !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: menuContainerRef, className: "relative shrink-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL08IconButton,
        {
          variant: "ghost",
          "aria-label": "Transit options",
          "aria-expanded": menuOpen,
          onClick: (e) => {
            e.stopPropagation();
            setMenuOpen((prev) => !prev);
          },
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(EllipsisVertical, { size: 18, strokeWidth: 2 })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        GlassMenuPortal,
        {
          open: menuOpen,
          anchorRef: menuContainerRef,
          onClose: () => setMenuOpen(false),
          width: 200,
          maxHeight: 260,
          ariaLabel: "Transit options",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  setMenuOpen(false);
                  onEdit(place);
                },
                className: "w-full text-left text-[13px] font-semibold text-[var(--ct)] hover:bg-[var(--surface)] transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 14, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Edit transit" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide !h-auto !py-1.5", children: "Move to day" }),
            dayOptions.map((targetDay) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  setMenuOpen(false);
                  onMoveToDay(place, targetDay);
                },
                className: "justify-between w-full text-left hover:bg-[var(--surface)] transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(FolderInput, { size: 13, strokeWidth: 2, className: "text-[var(--ct2)] shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-semibold text-[var(--ct)] truncate", children: targetDay === 0 ? "Ideas" : `Day ${targetDay}` })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption shrink-0 tabular-nums", children: targetDay === 0 ? "" : getDateForTripDay(tripStartDate, targetDay) })
                ]
              },
              targetDay
            )),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider !h-px !p-0 my-1 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  setMenuOpen(false);
                  onDelete(place);
                },
                className: "w-full text-left text-[13px] font-semibold text-[var(--danger)] hover:bg-[var(--surface)] transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 14, strokeWidth: 2, className: "shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Remove transit" })
                ]
              }
            )
          ]
        }
      )
    ] })
  ] }) });
};
const TripSummaryCard = ({
  trip,
  places,
  expenses,
  checklistItems,
  hideBudget = false,
  activeSection,
  onNavigateBudget,
  onSwitchSection
}) => {
  var _a, _b;
  const { defaultCurrency } = useCurrencyPreference();
  const { effectiveHidden, maskMoney } = usePrivacyMode();
  const totalDays = getTripDurationDays(trip.startDate, trip.endDate);
  const scheduledStops = places.filter((p) => p.day >= 1).length;
  const packedCount = checklistItems.filter((i) => i.completed).length;
  const docCount = ((_a = trip.documents) == null ? void 0 : _a.length) ?? 0;
  const totalSpent = reactExports.useMemo(
    () => hideBudget ? 0 : expenses.reduce(
      (sum, exp) => sum + convertExpenseToDisplayCurrency(
        exp.amount,
        exp.currency,
        trip,
        defaultCurrency
      ),
      0
    ),
    [expenses, trip, defaultCurrency, hideBudget]
  );
  const displayBudget = reactExports.useMemo(
    () => hideBudget ? 0 : convertTripBudgetToCurrency(trip, defaultCurrency),
    [trip, defaultCurrency, hideBudget]
  );
  const spentParts = splitFormattedCurrency(totalSpent, defaultCurrency);
  const stats = [
    {
      label: "ITINERARY",
      value: scheduledStops,
      unit: scheduledStops === 1 ? "stop" : "stops",
      subtitle: `${totalDays} ${totalDays === 1 ? "day" : "days"}`,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size: 15, strokeWidth: 2 }),
      active: activeSection === "itinerary",
      onClick: () => onSwitchSection("itinerary")
    },
    hideBudget ? {
      label: "SPENT",
      value: "Hidden",
      subtitle: "Owner restricted",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { size: 16, strokeWidth: 2 }),
      active: false,
      onClick: onNavigateBudget
    } : {
      label: "SPENT",
      prefix: spentParts.currencyLabel,
      value: effectiveHidden ? "••••" : spentParts.numberText,
      subtitle: `of ${maskMoney(formatCurrency(displayBudget, defaultCurrency))}`,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { size: 16, strokeWidth: 2 }),
      fitToWidth: true,
      active: false,
      onClick: onNavigateBudget
    },
    {
      label: "PACKED",
      value: `${packedCount}/${checklistItems.length}`,
      subtitle: checklistItems.length === 0 ? "Add items" : "Checklist",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Backpack, { size: 15, strokeWidth: 2 }),
      active: activeSection === "checklist",
      onClick: () => onSwitchSection("checklist")
    },
    {
      label: "DOCS",
      value: `${docCount}`,
      subtitle: ((_b = trip.notes) == null ? void 0 : _b.trim()) ? "Has notes" : "Bookings",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { size: 15, strokeWidth: 2 }),
      active: activeSection === "notes",
      onClick: () => onSwitchSection("notes")
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "relative z-10 grid grid-cols-2 min-[960px]:grid-cols-4 gap-3 min-[1101px]:gap-3.5", children: stats.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    EL06StatTile,
    {
      label: item.label,
      prefix: item.prefix,
      value: item.value,
      unit: item.unit,
      subtitle: item.subtitle,
      icon: item.icon,
      fitToWidth: item.fitToWidth,
      active: item.active,
      onClick: item.onClick
    },
    item.label
  )) });
};
const SwipeableChecklistItem = ({
  item,
  readOnly = false,
  isEditing,
  editingText,
  onEditingTextChange,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onToggle,
  onDelete,
  isSwipeOpen,
  onSwipeOpenChange
}) => {
  const [offsetX, setOffsetX] = reactExports.useState(isSwipeOpen ? -76 : 0);
  const [isDragging, setIsDragging] = reactExports.useState(false);
  const [isDeleting, setIsDeleting] = reactExports.useState(false);
  const currentOffsetRef = reactExports.useRef(isSwipeOpen ? -76 : 0);
  const applyOffset = (next) => {
    currentOffsetRef.current = next;
    setOffsetX(next);
  };
  const gestureRef = reactExports.useRef({
    pointerId: null,
    startX: 0,
    startY: 0,
    baseOffset: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    mode: "idle",
    moved: false
  });
  const deleteTimerRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (isDragging || isDeleting) return;
    applyOffset(isEditing ? 0 : isSwipeOpen ? -76 : 0);
  }, [isSwipeOpen, isDragging, isDeleting, isEditing]);
  reactExports.useEffect(() => {
    return () => {
      if (deleteTimerRef.current !== null) {
        window.clearTimeout(deleteTimerRef.current);
      }
    };
  }, []);
  const triggerDelete = () => {
    if (readOnly || isDeleting) return;
    setIsDeleting(true);
    setIsDragging(false);
    applyOffset(-320);
    deleteTimerRef.current = window.setTimeout(() => {
      onDelete(item);
    }, 180);
  };
  const handlePointerDown = (e) => {
    if (readOnly || isEditing || isDeleting || e.button > 0) return;
    gestureRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseOffset: isSwipeOpen ? -76 : 0,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      mode: "idle",
      moved: false
    };
  };
  const handlePointerMove = (e) => {
    const g = gestureRef.current;
    if (readOnly || g.pointerId !== e.pointerId || isEditing || isDeleting) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (g.mode === "idle") {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.1) {
        g.mode = "vertical";
        return;
      }
      g.mode = "horizontal";
      g.moved = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
    }
    if (g.mode !== "horizontal") return;
    const now = performance.now();
    const dt = Math.max(1, now - g.lastTime);
    g.velocityX = (e.clientX - g.lastX) / dt;
    g.lastX = e.clientX;
    g.lastTime = now;
    const raw = g.baseOffset + dx;
    const clamped = Math.min(0, Math.max(-196, raw));
    applyOffset(clamped);
  };
  const finishGesture = (e, cancelled = false) => {
    const g = gestureRef.current;
    if (g.pointerId !== e.pointerId || isDeleting) return;
    const wasHorizontal = g.mode === "horizontal";
    const velocityX = g.velocityX;
    g.pointerId = null;
    g.mode = "idle";
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
    }
    if (!wasHorizontal) return;
    if (cancelled) {
      applyOffset(isSwipeOpen ? -76 : 0);
      return;
    }
    const currentOffset = currentOffsetRef.current;
    if (currentOffset <= -148 || velocityX < -0.55 && currentOffset < -64) {
      triggerDelete();
      return;
    }
    if (currentOffset <= -76 * 0.45) {
      applyOffset(-76);
      onSwipeOpenChange(true);
    } else {
      applyOffset(0);
      onSwipeOpenChange(false);
    }
  };
  const handleRowClick = () => {
    if (readOnly || isEditing) return;
    if (gestureRef.current.moved || isDeleting) {
      gestureRef.current.moved = false;
      return;
    }
    if (isSwipeOpen || currentOffsetRef.current < -8) {
      applyOffset(0);
      onSwipeOpenChange(false);
      return;
    }
    onStartEdit(item);
  };
  const revealWidth = readOnly ? 0 : Math.max(0, -offsetX - 6);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: [
        "relative overflow-hidden select-none transition-[opacity] duration-200",
        isDeleting ? "opacity-0" : "opacity-100"
      ].join(" "),
      children: [
        !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            "aria-label": `Delete ${item.text}`,
            tabIndex: isSwipeOpen ? 0 : -1,
            onClick: (e) => {
              e.stopPropagation();
              triggerDelete();
            },
            style: {
              width: `${revealWidth}px`,
              opacity: revealWidth > 4 ? Math.min(1, revealWidth / 28) : 0,
              background: "var(--danger)"
            },
            className: "absolute right-0 top-0 bottom-0 flex flex-col items-center justify-center gap-0.5 text-[#FFFFFF] cursor-pointer overflow-hidden border-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 16, strokeWidth: 2.2, className: "shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold tracking-[0.02em] leading-none", children: "Delete" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            role: readOnly || isEditing ? void 0 : "button",
            tabIndex: readOnly || isEditing ? void 0 : 0,
            "aria-label": readOnly || isEditing ? void 0 : `Edit "${item.text}"`,
            onPointerDown: readOnly ? void 0 : handlePointerDown,
            onPointerMove: readOnly ? void 0 : handlePointerMove,
            onPointerUp: readOnly ? void 0 : (e) => finishGesture(e, false),
            onPointerCancel: readOnly ? void 0 : (e) => finishGesture(e, true),
            onClick: readOnly ? void 0 : handleRowClick,
            onKeyDown: (e) => {
              if (readOnly || isEditing) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onStartEdit(item);
              } else if (e.key === "Delete" || e.key === "Backspace") {
                e.preventDefault();
                triggerDelete();
              }
            },
            style: {
              touchAction: "pan-y",
              transform: `translate3d(${readOnly ? 0 : offsetX}px, 0, 0)`,
              transition: isDragging ? "none" : "transform 220ms var(--ease-decel)"
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: [
                  "list-item !py-2.5 bg-[var(--elevated)] transition-colors",
                  !readOnly && !isDragging && !isEditing ? "cursor-pointer hover:bg-[var(--surface)]/50" : ""
                ].filter(Boolean).join(" "),
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      onClick: (e) => e.stopPropagation(),
                      onPointerDown: (e) => e.stopPropagation(),
                      onKeyDown: (e) => e.stopPropagation(),
                      className: "shrink-0 flex items-center",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                        EL11Checkbox,
                        {
                          checked: item.completed,
                          disabled: isEditing || readOnly,
                          ariaLabel: readOnly ? `${item.text} (${item.completed ? "packed" : "not packed"})` : `Mark "${item.text}" as ${item.completed ? "unpacked" : "packed"}`,
                          onChange: () => {
                            if (!readOnly) onToggle(item);
                          }
                        }
                      )
                    }
                  ),
                  isEditing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "div",
                    {
                      className: "flex items-center gap-1.5 flex-1 min-w-0",
                      onClick: (e) => e.stopPropagation(),
                      onPointerDown: (e) => e.stopPropagation(),
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                          EL03Input,
                          {
                            compact: true,
                            autoFocus: true,
                            maxLength: 240,
                            value: editingText,
                            onChange: (e) => onEditingTextChange(e.target.value),
                            onKeyDown: (e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                onSaveEdit();
                              } else if (e.key === "Escape") {
                                e.stopPropagation();
                                onCancelEdit();
                              }
                            },
                            "aria-label": "Edit packing item"
                          }
                        ) }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          EL08IconButton,
                          {
                            variant: "tinted",
                            "aria-label": "Save item",
                            disabled: !editingText.trim(),
                            onClick: onSaveEdit,
                            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 16, strokeWidth: 2.2 })
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          EL08IconButton,
                          {
                            variant: "ghost",
                            "aria-label": "Cancel edit",
                            onClick: onCancelEdit,
                            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 16, strokeWidth: 2 })
                          }
                        )
                      ]
                    }
                  ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: [
                        "flex-1 min-w-0 text-[15px] font-semibold break-words leading-snug",
                        item.completed ? "line-through text-[var(--ct2)] opacity-75" : "text-[var(--ct)]"
                      ].join(" "),
                      children: item.text
                    }
                  )
                ]
              }
            )
          }
        )
      ]
    }
  );
};
const STARTER_PACKING_ITEMS = [
  "Passport & travel insurance PDF",
  "Universal travel adapter & charger",
  "Power bank & charging cables",
  "Local currency / travel card",
  "Daily medications & basic first-aid",
  "Comfortable walking shoes"
];
const TripChecklistSection = ({
  tripId,
  readOnly = false
}) => {
  const {
    items,
    addChecklistItem,
    updateChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    restoreChecklistItem
  } = useChecklist(tripId);
  const [text, setText] = reactExports.useState("");
  const [adding, setAdding] = reactExports.useState(false);
  const [editingId, setEditingId] = reactExports.useState(null);
  const [editingText, setEditingText] = reactExports.useState("");
  const [swipedItemId, setSwipedItemId] = reactExports.useState(null);
  const [deletedItemSnapshot, setDeletedItemSnapshot] = reactExports.useState(
    null
  );
  const [toastMessage, setToastMessage] = reactExports.useState(null);
  reactExports.useEffect(() => {
    setEditingId(null);
    setEditingText("");
    setSwipedItemId(null);
    setDeletedItemSnapshot(null);
    setToastMessage(null);
  }, [tripId]);
  reactExports.useEffect(() => {
    if (readOnly || editingId === null) return;
    const editingItem = items.find((i) => i.id === editingId);
    if (!(editingItem == null ? void 0 : editingItem.cloudId)) return;
    const entityKey = `packing:${editingItem.cloudId}`;
    setActiveEditingEntity(entityKey, ["text"]);
    return () => clearActiveEditingEntity(entityKey);
  }, [readOnly, editingId, items]);
  const completedCount = items.filter((i) => i.completed).length;
  const progress = items.length > 0 ? Math.round(completedCount / items.length * 100) : 0;
  const allPacked = progress === 100 && items.length > 0;
  const handleAdd = async (e) => {
    e.preventDefault();
    if (readOnly) return;
    const trimmed = text.trim();
    if (!trimmed || adding) return;
    setAdding(true);
    try {
      await addChecklistItem({
        tripId,
        text: trimmed,
        completed: false,
        order: items.length
      });
      setText("");
      setSwipedItemId(null);
    } finally {
      setAdding(false);
    }
  };
  const handleAddStarterPack = async () => {
    if (readOnly) return;
    const existingTexts = new Set(items.map((i) => i.text.toLowerCase()));
    let nextOrder = items.length;
    for (const starterText of STARTER_PACKING_ITEMS) {
      if (!existingTexts.has(starterText.toLowerCase())) {
        await addChecklistItem({
          tripId,
          text: starterText,
          completed: false,
          order: nextOrder++
        });
      }
    }
  };
  const startEditing = (item) => {
    if (readOnly || item.id === void 0) return;
    setSwipedItemId(null);
    setEditingId(item.id);
    setEditingText(item.text);
  };
  const cancelEditing = () => {
    setEditingId(null);
    setEditingText("");
  };
  const saveEditing = async () => {
    if (readOnly || editingId === null) return;
    const trimmed = editingText.trim();
    if (!trimmed) return;
    const targetId = editingId;
    setEditingId(null);
    setEditingText("");
    await updateChecklistItem(targetId, { text: trimmed });
  };
  const handleDeleteItem = async (item) => {
    if (readOnly || item.id === void 0) return;
    const snapshot = { ...item };
    if (editingId === item.id) {
      setEditingId(null);
      setEditingText("");
    }
    setSwipedItemId(null);
    setToastMessage(null);
    await deleteChecklistItem(item.id);
    setDeletedItemSnapshot(snapshot);
  };
  const handleUndoDelete = async () => {
    if (readOnly || !deletedItemSnapshot) return;
    const snapshot = deletedItemSnapshot;
    setDeletedItemSnapshot(null);
    await restoreChecklistItem(snapshot);
    setToastMessage("Packing item restored");
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 gap-3.5 items-start", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: "Packing" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            tone: allPacked ? "accent" : "neutral",
            className: allPacked ? "!bg-[var(--tint)]" : "!bg-[var(--field)]",
            label: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
              completedCount,
              " / ",
              items.length,
              " packed"
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL07ProgressBar,
        {
          value: progress,
          tone: "accent",
          label: "Progress",
          valueText: `${progress}%`
        }
      ),
      !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleAdd, className: "mt-4 flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL03Input,
          {
            compact: true,
            placeholder: "Add packing item...",
            "aria-label": "Add packing item",
            maxLength: 240,
            value: text,
            onChange: (e) => setText(e.target.value)
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            type: "submit",
            variant: "primary",
            size: "sm",
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16, strokeWidth: 2 }),
            disabled: !text.trim() || adding,
            loading: adding,
            children: "Add"
          }
        )
      ] })
    ] }),
    items.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(ListChecks, { size: 20, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "label text-[var(--ct)]", children: "Empty packing list" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)] max-w-[260px]", children: readOnly ? "No packing items have been added to this trip yet." : "Add your own items or load a starter travel essentials list." }),
      !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "tinted", size: "sm", onClick: handleAddStarterPack, children: "Load Travel Essentials" })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 px-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "caption font-bold uppercase tracking-wide shrink-0", children: [
          "Checklist (",
          items.length,
          ")"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption truncate", children: readOnly ? "View only" : "Tap box to check · Tap item to edit · Swipe to delete" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(GroupedList, { className: "divide-y divide-[var(--divider)]", children: items.map((item, idx) => {
        const isEditing = !readOnly && item.id !== void 0 && editingId === item.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          SwipeableChecklistItem,
          {
            item,
            readOnly,
            isEditing,
            editingText,
            onEditingTextChange: setEditingText,
            onStartEdit: (target) => {
              if (!readOnly) startEditing(target);
            },
            onSaveEdit: () => {
              if (!readOnly) void saveEditing();
            },
            onCancelEdit: cancelEditing,
            onToggle: (target) => {
              if (!readOnly && target.id !== void 0) {
                setSwipedItemId(null);
                void toggleChecklistItem(target.id);
              }
            },
            onDelete: (target) => {
              if (!readOnly) void handleDeleteItem(target);
            },
            isSwipeOpen: !readOnly && item.id !== void 0 && swipedItemId === item.id,
            onSwipeOpenChange: (open) => {
              if (readOnly || item.id === void 0) return;
              setSwipedItemId(open ? item.id : null);
            }
          },
          item.id ?? idx
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(toastMessage),
        autoHideDuration: 2600,
        onClose: () => setToastMessage(null),
        message: toastMessage ?? ""
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(deletedItemSnapshot),
        onClose: () => setDeletedItemSnapshot(null),
        autoHideDuration: 5e3,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 18, strokeWidth: 2 }),
        message: deletedItemSnapshot ? `Removed "${deletedItemSnapshot.text}"` : "",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "tinted",
            size: "sm",
            onClick: () => void handleUndoDelete(),
            children: "Undo"
          }
        )
      }
    )
  ] });
};
const DOC_TYPES = [
  {
    value: "flight",
    label: "Flight",
    color: "var(--cat-flights)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Plane, { size: 18, strokeWidth: 2 })
  },
  {
    value: "hotel",
    label: "Hotel / Stay",
    color: "var(--cat-lodging)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Hotel, { size: 18, strokeWidth: 2 })
  },
  {
    value: "ticket",
    label: "Ticket / Pass",
    color: "var(--cat-transit)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Ticket, { size: 18, strokeWidth: 2 })
  },
  {
    value: "id",
    label: "ID / Insurance",
    color: "var(--cat-food)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { size: 18, strokeWidth: 2 })
  },
  {
    value: "other",
    label: "Document",
    color: "var(--accent)",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { size: 18, strokeWidth: 2 })
  }
];
const TripNotesDocsSection = ({
  trip,
  compact = false,
  readOnly = false,
  onUpdateTrip,
  onOpenWallet,
  onNotify
}) => {
  const [notes, setNotes] = reactExports.useState(trip.notes ?? "");
  const [notesDirty, setNotesDirty] = reactExports.useState(false);
  const [docDialogOpen, setDocDialogOpen] = reactExports.useState(false);
  const [docTitle, setDocTitle] = reactExports.useState("");
  const [docType, setDocType] = reactExports.useState("flight");
  const [docRef, setDocRef] = reactExports.useState("");
  const [docDetails, setDocDetails] = reactExports.useState("");
  const [savingDoc, setSavingDoc] = reactExports.useState(false);
  const [copiedDocId, setCopiedDocId] = reactExports.useState(null);
  const prevTripIdRef = React.useRef(trip.id);
  reactExports.useEffect(() => {
    const tripChanged = prevTripIdRef.current !== trip.id;
    prevTripIdRef.current = trip.id;
    if (tripChanged || !notesDirty) {
      setNotes(trip.notes ?? "");
      if (tripChanged) {
        setNotesDirty(false);
        setCopiedDocId(null);
      }
    }
  }, [trip.id, trip.notes, notesDirty]);
  reactExports.useEffect(() => {
    if (!trip.cloudId) return;
    const entityKey = `trip:${trip.cloudId}`;
    if (!readOnly && notesDirty) {
      setActiveEditingEntity(entityKey, ["notes"]);
      return () => clearActiveEditingEntity(entityKey);
    }
    clearActiveEditingEntity(entityKey);
    return void 0;
  }, [trip.cloudId, readOnly, notesDirty]);
  reactExports.useEffect(() => {
    if (!copiedDocId) return;
    const timer = window.setTimeout(() => setCopiedDocId(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedDocId]);
  const documents = trip.documents ?? [];
  const handleSaveNotes = async () => {
    if (readOnly || trip.id === void 0 || !notesDirty) return;
    await onUpdateTrip(trip.id, { notes });
    setNotesDirty(false);
    onNotify("Trip notes saved");
  };
  const handleAddDocument = async (e) => {
    e.preventDefault();
    if (readOnly || !docTitle.trim() || trip.id === void 0 || savingDoc) return;
    setSavingDoc(true);
    try {
      const newDoc = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: docTitle.trim().slice(0, 120),
        type: docType,
        reference: docRef.trim().slice(0, 120) || void 0,
        details: docDetails.trim().slice(0, 500) || void 0
      };
      await onUpdateTrip(trip.id, {
        documents: [newDoc, ...documents]
      });
      setDocTitle("");
      setDocType("flight");
      setDocRef("");
      setDocDetails("");
      setDocDialogOpen(false);
      onNotify("Document added");
    } finally {
      setSavingDoc(false);
    }
  };
  const handleDeleteDocument = async (docId) => {
    if (readOnly || trip.id === void 0) return;
    await onUpdateTrip(trip.id, {
      documents: documents.filter((d) => d.id !== docId)
    });
    onNotify("Document removed");
  };
  const handleCopyRef = async (docId, refText) => {
    try {
      await navigator.clipboard.writeText(refText);
      setCopiedDocId(docId);
      onNotify(`Copied "${refText}"`);
    } catch {
      onNotify("Unable to copy");
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 gap-4 items-start", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-3.5 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: "Bookings & Documents" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
          onOpenWallet && /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              size: "sm",
              variant: "glass",
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(WalletCards, { size: 15, strokeWidth: 2 }),
              onClick: onOpenWallet,
              children: "Wallet"
            }
          ),
          !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              size: "sm",
              variant: "tinted",
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16, strokeWidth: 2 }),
              onClick: () => setDocDialogOpen(true),
              children: "Add"
            }
          )
        ] })
      ] }),
      documents.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)] leading-relaxed", children: readOnly ? "No bookings or documents have been added to this trip yet." : "Save flight confirmation numbers, hotel check-in codes, eSIM details, or policy numbers for offline access." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2.5", children: documents.map((doc) => {
        const meta = DOC_TYPES.find((t) => t.value === doc.type) ?? DOC_TYPES[4];
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex items-start gap-3",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: meta.color, fgColor: "#FFFFFF", children: meta.icon }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[15px] font-bold text-[var(--ct)] leading-snug break-words", children: doc.title }),
                doc.reference && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => void handleCopyRef(doc.id, doc.reference),
                    "aria-label": `Copy reference ${doc.reference}`,
                    className: "chip gap-1.5 max-w-full bg-[var(--tint)] text-[var(--accent)] font-mono mt-2 cursor-pointer border-0 transition-transform active:scale-95",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "truncate", children: [
                        "Ref: ",
                        doc.reference
                      ] }),
                      copiedDocId === doc.id ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 12, strokeWidth: 2.4, className: "shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { size: 12, strokeWidth: 2, className: "shrink-0" })
                    ]
                  }
                ),
                doc.details && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable mt-2 text-[13px] text-[var(--ct2)] whitespace-pre-line break-words", children: doc.details })
              ] }),
              !readOnly && /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL08IconButton,
                {
                  variant: "ghost",
                  "aria-label": "Delete document",
                  onClick: () => void handleDeleteDocument(doc.id),
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 16, strokeWidth: 2, className: "text-[var(--ct2)]" })
                }
              )
            ]
          },
          doc.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: "Trip Notes" }),
        !readOnly && notesDirty && /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            size: "sm",
            variant: "primary",
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 15, strokeWidth: 2 }),
            onClick: () => void handleSaveNotes(),
            children: "Save"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "textarea",
        {
          rows: compact ? 5 : 6,
          maxLength: 1e4,
          readOnly,
          placeholder: readOnly ? "No trip notes added yet." : "Jot down local phrases, emergency contacts, transit tips, or restaurant recommendations...",
          "aria-label": "Trip Notes",
          value: notes,
          onChange: (e) => {
            if (readOnly) return;
            setNotes(e.target.value);
            setNotesDirty(true);
          },
          onBlur: () => {
            if (!readOnly) void handleSaveNotes();
          },
          className: "field !h-auto w-full !py-3.5 resize-y min-h-[132px] placeholder:text-[var(--ct2)]"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: docDialogOpen,
        onClose: () => setDocDialogOpen(false),
        title: "Add Booking or Document",
        subtitle: "Stored offline with your trip for quick access.",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "glass", onClick: () => setDocDialogOpen(false), children: "Cancel" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              type: "submit",
              form: "add-doc-form",
              variant: "primary",
              disabled: !docTitle.trim(),
              loading: savingDoc,
              children: "Save"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "form",
          {
            id: "add-doc-form",
            onSubmit: handleAddDocument,
            className: "flex flex-col gap-3.5 pt-1",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                GlassSelect,
                {
                  variant: "field",
                  id: "doc-type-select",
                  label: "Type",
                  value: docType,
                  onChange: (val) => setDocType(val),
                  options: DOC_TYPES.map((t) => ({
                    value: t.value,
                    label: t.label,
                    icon: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--accent)]", children: t.icon })
                  })),
                  menuMaxWidth: 220
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL03Input,
                {
                  label: "Title",
                  placeholder: "e.g., SQ638 Outbound Flight, Hotel Check-in",
                  value: docTitle,
                  onChange: (e) => setDocTitle(e.target.value),
                  maxLength: 120,
                  required: true,
                  autoFocus: true
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL03Input,
                {
                  label: "Booking / Reference Code (Optional)",
                  placeholder: "e.g., ABC123",
                  value: docRef,
                  onChange: (e) => setDocRef(e.target.value),
                  maxLength: 120
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "doc-details-textarea", className: "caption font-bold px-1", children: "Details (Optional)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "textarea",
                  {
                    id: "doc-details-textarea",
                    rows: 3,
                    maxLength: 500,
                    placeholder: "Terminal, check-in window, address, seat numbers...",
                    value: docDetails,
                    onChange: (e) => setDocDetails(e.target.value),
                    className: "field !h-auto w-full !py-3 resize-y placeholder:text-[var(--ct2)]"
                  }
                )
              ] })
            ]
          }
        )
      }
    )
  ] });
};
function getPassIcon(kind, size = 18) {
  switch (kind) {
    case "flight":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Plane, { size, strokeWidth: 2 });
    case "hotel":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Hotel, { size, strokeWidth: 2 });
    case "ticket":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Ticket, { size, strokeWidth: 2 });
    case "transit":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(TrainFront, { size, strokeWidth: 2 });
    case "id":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { size, strokeWidth: 2 });
    default:
      return /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { size, strokeWidth: 2 });
  }
}
function getDocMeta(doc) {
  switch (doc.type) {
    case "flight":
      return { kind: "flight", label: "Flight Booking", color: "var(--cat-flights)" };
    case "hotel":
      return { kind: "hotel", label: "Hotel / Stay", color: "var(--cat-lodging)" };
    case "ticket":
      return { kind: "ticket", label: "Ticket / Pass", color: "var(--cat-transit)" };
    case "id":
      return { kind: "id", label: "ID / Insurance", color: "var(--cat-food)" };
    default:
      return { kind: "other", label: "Document", color: "var(--accent)" };
  }
}
function buildWalletPassItems(trip, places) {
  const items = [];
  const sortedPlaces = [...places].sort(
    (a, b) => a.day !== b.day ? a.day - b.day : a.order - b.order
  );
  sortedPlaces.forEach((place) => {
    const dayTag = place.day === 0 ? "Saved Idea" : `Day ${place.day} · ${getDateForTripDay(trip.startDate, place.day)}`;
    if (place.category === "flights") {
      const fd = place.flightDetails;
      const route = (fd == null ? void 0 : fd.from) && (fd == null ? void 0 : fd.to) ? `${fd.from} → ${fd.to}` : place.name;
      const dep = formatTime12h((fd == null ? void 0 : fd.departureTime) || place.time);
      const arr = formatTime12h(fd == null ? void 0 : fd.arrivalTime);
      const metaRows = [
        { label: "DATE", value: dayTag }
      ];
      if (dep || arr) {
        metaRows.push({
          label: "TIME",
          value: [dep || "--:--", arr ? `→ ${arr}` : ""].filter(Boolean).join(" ")
        });
      }
      if (fd == null ? void 0 : fd.terminal) metaRows.push({ label: "TERMINAL", value: fd.terminal });
      if (fd == null ? void 0 : fd.gate) metaRows.push({ label: "GATE", value: fd.gate });
      items.push({
        id: `place-${place.id ?? place.name}`,
        kind: "flight",
        categoryLabel: (fd == null ? void 0 : fd.flightNumber) ? `Flight ${fd.flightNumber}` : "Flight",
        title: (fd == null ? void 0 : fd.airline) || place.name,
        subtitle: route,
        code: (fd == null ? void 0 : fd.pnr) || (fd == null ? void 0 : fd.bookingCode),
        codeLabel: (fd == null ? void 0 : fd.pnr) ? "PNR" : (fd == null ? void 0 : fd.bookingCode) ? "BOOKING REF" : void 0,
        secondaryCode: (fd == null ? void 0 : fd.pnr) && (fd == null ? void 0 : fd.bookingCode) && fd.pnr !== fd.bookingCode ? `Booking: ${fd.bookingCode}` : void 0,
        metaRows,
        notes: place.notes,
        color: "var(--cat-flights)"
      });
      return;
    }
    if (place.category === "lodging") {
      const ld = place.lodgingDetails;
      const metaRows = [
        { label: "SCHEDULE", value: dayTag }
      ];
      if (ld == null ? void 0 : ld.checkInDate) {
        metaRows.push({
          label: "CHECK-IN",
          value: [ld.checkInDate, ld.checkInTime].filter(Boolean).join(" · ")
        });
      }
      if (ld == null ? void 0 : ld.checkOutDate) {
        metaRows.push({
          label: "CHECK-OUT",
          value: [ld.checkOutDate, ld.checkOutTime].filter(Boolean).join(" · ")
        });
      }
      items.push({
        id: `place-${place.id ?? place.name}`,
        kind: "hotel",
        categoryLabel: "Lodging",
        title: (ld == null ? void 0 : ld.hotelName) || place.name,
        subtitle: dayTag,
        metaRows,
        notes: place.notes,
        color: "var(--cat-lodging)"
      });
      return;
    }
    if (place.category === "transit") {
      const td = place.transitDetails;
      const route = (td == null ? void 0 : td.from) && (td == null ? void 0 : td.to) ? `${td.from} → ${td.to}` : void 0;
      items.push({
        id: `place-${place.id ?? place.name}`,
        kind: "transit",
        categoryLabel: (td == null ? void 0 : td.mode) || "Transit",
        title: place.name,
        subtitle: route || dayTag,
        metaRows: [
          { label: "SCHEDULE", value: dayTag },
          ...place.time ? [{ label: "TIME", value: formatTime12h(place.time) }] : []
        ],
        notes: place.notes,
        color: "var(--cat-transit)"
      });
    }
  });
  (trip.documents ?? []).forEach((doc) => {
    const docMeta = getDocMeta(doc);
    items.push({
      id: `doc-${doc.id}`,
      kind: docMeta.kind,
      categoryLabel: docMeta.label,
      title: doc.title,
      code: doc.reference,
      codeLabel: doc.type === "flight" ? "PNR / REF" : "REFERENCE",
      metaRows: [],
      notes: doc.details,
      color: docMeta.color
    });
  });
  return items;
}
const TripWalletDialog = ({
  open,
  trip,
  places,
  canEdit,
  onClose,
  onOpenNotesDocs,
  onNotify
}) => {
  const lockConfig = useWalletLockConfig();
  const passes = reactExports.useMemo(() => buildWalletPassItems(trip, places), [trip, places]);
  const [unlocked, setUnlocked] = reactExports.useState(false);
  const [pinAttempt, setPinAttempt] = reactExports.useState("");
  const [pinError, setPinError] = reactExports.useState(null);
  const [bioChecking, setBioChecking] = reactExports.useState(false);
  const [bioSupported, setBioSupported] = reactExports.useState(false);
  const [setupOpen, setSetupOpen] = reactExports.useState(false);
  const [setupPin, setSetupPin] = reactExports.useState("");
  const [setupPinConfirm, setSetupPinConfirm] = reactExports.useState("");
  const [setupBio, setSetupBio] = reactExports.useState(true);
  const [setupError, setSetupError] = reactExports.useState(null);
  const [savingSetup, setSavingSetup] = reactExports.useState(false);
  const [focusedPass, setFocusedPass] = reactExports.useState(null);
  const [copiedId, setCopiedId] = reactExports.useState(null);
  reactExports.useEffect(() => {
    let active = true;
    void isPlatformBiometricAvailable().then((avail) => {
      if (active) {
        setBioSupported(avail);
        setSetupBio(avail);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  reactExports.useEffect(() => {
    if (!open) {
      setUnlocked(false);
      setPinAttempt("");
      setPinError(null);
      setSetupOpen(false);
      setSetupPin("");
      setSetupPinConfirm("");
      setSetupError(null);
      setFocusedPass(null);
    }
  }, [open]);
  reactExports.useEffect(() => {
    if (!copiedId) return;
    const timer = window.setTimeout(() => setCopiedId(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedId]);
  const isLocked = lockConfig.enabled && !unlocked;
  const handleBiometricUnlock = async () => {
    if (!lockConfig.credentialId || bioChecking) return;
    setBioChecking(true);
    setPinError(null);
    try {
      const ok = await verifyBiometricPasskey(lockConfig.credentialId);
      if (ok) {
        setUnlocked(true);
        setPinAttempt("");
      } else {
        setPinError("Biometric check cancelled or unavailable. Use your 4-digit PIN.");
      }
    } finally {
      setBioChecking(false);
    }
  };
  const handlePinUnlock = async (e) => {
    e.preventDefault();
    if (!lockConfig.pinHash) return;
    const cleaned = pinAttempt.trim();
    if (cleaned.length < 4) {
      setPinError("Enter your 4-digit PIN.");
      return;
    }
    const candidate = await hashWalletPin(cleaned);
    if (candidate === lockConfig.pinHash) {
      setUnlocked(true);
      setPinAttempt("");
      setPinError(null);
    } else {
      setPinError("Incorrect PIN. Please try again.");
    }
  };
  const handleEnableLock = async (e) => {
    e.preventDefault();
    const cleaned = setupPin.trim();
    if (!/^\d{4}$/.test(cleaned)) {
      setSetupError("Enter a 4-digit numeric PIN.");
      return;
    }
    if (cleaned !== setupPinConfirm.trim()) {
      setSetupError("PIN entries do not match.");
      return;
    }
    setSavingSetup(true);
    setSetupError(null);
    try {
      let credentialId;
      let useBiometric = false;
      if (setupBio && bioSupported) {
        const enrolled = await enrollBiometricPasskey();
        if (enrolled) {
          credentialId = enrolled;
          useBiometric = true;
        }
      }
      const pinHash = await hashWalletPin(cleaned);
      await writeWalletLockConfig({
        enabled: true,
        useBiometric,
        pinHash,
        credentialId,
        updatedAt: Date.now()
      });
      setUnlocked(true);
      setSetupOpen(false);
      setSetupPin("");
      setSetupPinConfirm("");
      onNotify(
        useBiometric ? "Wallet biometric & PIN lock enabled" : "Wallet 4-digit PIN lock enabled"
      );
    } finally {
      setSavingSetup(false);
    }
  };
  const handleDisableLock = async () => {
    await writeWalletLockConfig({
      enabled: false,
      useBiometric: false,
      updatedAt: Date.now()
    });
    setUnlocked(false);
    setSetupOpen(false);
    onNotify("Wallet lock disabled");
  };
  const handleCopyCode = async (id, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      onNotify(`Copied "${value}"`);
    } catch {
      onNotify("Unable to copy");
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    EL15GlassDialog,
    {
      open,
      onClose,
      phoneCentered: true,
      maxWidth: 540,
      headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(WalletCards, { size: 18, strokeWidth: 2 }) }),
      title: "Trip Wallet",
      subtitle: `Offline passes & PNRs · ${passes.length} ${passes.length === 1 ? "item" : "items"}`,
      footer: focusedPass ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "glass",
          fullWidth: true,
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { size: 16, strokeWidth: 2 }),
          onClick: () => setFocusedPass(null),
          children: "Back to Wallet"
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "primary", fullWidth: true, onClick: onClose, children: "Done" }),
      children: isLocked ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center text-center gap-4 py-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { className: "!w-[52px] !h-[52px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 24, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-[300px]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: "Wallet is locked" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption mt-1 leading-relaxed", children: [
            "Verify with ",
            lockConfig.useBiometric ? "biometrics or " : "",
            "your 4-digit PIN to view booking codes and PNRs offline."
          ] })
        ] }),
        lockConfig.useBiometric && lockConfig.credentialId && /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "primary",
            fullWidth: true,
            loading: bioChecking,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(FingerprintPattern, { size: 18, strokeWidth: 2 }),
            onClick: () => void handleBiometricUnlock(),
            children: "Unlock with Biometrics"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "form",
          {
            onSubmit: handlePinUnlock,
            className: "w-full flex flex-col gap-2.5 text-left",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL03Input,
                {
                  type: "password",
                  inputMode: "numeric",
                  pattern: "[0-9]*",
                  maxLength: 4,
                  label: "4-digit PIN",
                  placeholder: "••••",
                  value: pinAttempt,
                  onChange: (e) => {
                    setPinAttempt(e.target.value.replace(/\D/g, "").slice(0, 4));
                    setPinError(null);
                  },
                  leadingIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { size: 16, strokeWidth: 2 }),
                  error: Boolean(pinError),
                  helperText: pinError ?? void 0
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL01Button,
                {
                  type: "submit",
                  variant: lockConfig.useBiometric ? "glass" : "primary",
                  fullWidth: true,
                  startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(LockOpen, { size: 16, strokeWidth: 2 }),
                  disabled: pinAttempt.length < 4,
                  children: "Unlock Wallet"
                }
              )
            ]
          }
        )
      ] }) : focusedPass ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3.5 py-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-card)] bg-[var(--field)] p-4 sm:p-5 flex flex-col gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: focusedPass.color, fgColor: "#FFFFFF", children: getPassIcon(focusedPass.kind) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide", children: focusedPass.categoryLabel }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[16px] font-extrabold text-[var(--ct)] truncate", children: focusedPass.title })
          ] })
        ] }) }),
        focusedPass.subtitle && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[18px] font-extrabold text-[var(--ct)] tracking-[-0.01em] leading-snug", children: focusedPass.subtitle }),
        focusedPass.code && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--elevated)] px-4 py-4 text-center flex flex-col items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-widest", children: focusedPass.codeLabel || "BOOKING CODE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "selectable text-[32px] min-[700px]:text-[38px] leading-tight font-extrabold font-mono tracking-[0.14em] text-[var(--ct)] select-all break-all tabular-nums", children: focusedPass.code }),
          focusedPass.secondaryCode && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "selectable caption font-mono", children: focusedPass.secondaryCode }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "tinted",
              size: "sm",
              startIcon: copiedId === focusedPass.id ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 14, strokeWidth: 2.5 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { size: 14, strokeWidth: 2 }),
              onClick: () => void handleCopyCode(focusedPass.id, focusedPass.code),
              children: copiedId === focusedPass.id ? "Copied" : "Copy Code"
            }
          )
        ] }),
        focusedPass.metaRows.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: focusedPass.metaRows.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "rounded-[var(--r-small)] bg-[var(--elevated)] px-3 py-2 min-w-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide", children: row.label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)] truncate tabular-nums", children: row.value })
            ]
          },
          row.label
        )) }),
        focusedPass.notes && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-small)] bg-[var(--elevated)] px-3.5 py-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide mb-0.5", children: "DETAILS" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable text-[13px] text-[var(--ct)] whitespace-pre-line break-words", children: focusedPass.notes })
        ] })
      ] }) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3.5 py-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--accent)] shrink-0", children: lockConfig.enabled ? /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { size: 16, strokeWidth: 2.1 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 16, strokeWidth: 2 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-semibold text-[var(--ct)] truncate", children: lockConfig.enabled ? lockConfig.useBiometric ? "Biometric & PIN lock active" : "PIN lock active" : "Wallet lock off" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5 shrink-0", children: lockConfig.enabled ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL02Chip,
              {
                tone: "neutral",
                className: "!bg-[var(--elevated)]",
                icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 11, strokeWidth: 2 }),
                label: "Lock now",
                onClick: () => setUnlocked(false)
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL02Chip,
              {
                tone: "danger",
                label: "Disable",
                onClick: () => void handleDisableLock()
              }
            )
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL02Chip,
            {
              tone: "accent",
              className: "!bg-[var(--tint)]",
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FingerprintPattern, { size: 12, strokeWidth: 2 }),
              label: setupOpen ? "Cancel" : "Enable lock",
              onClick: () => setSetupOpen((prev) => !prev)
            }
          ) })
        ] }),
        setupOpen && !lockConfig.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "form",
          {
            onSubmit: handleEnableLock,
            className: "rounded-[var(--r-card)] bg-[var(--field)] p-3.5 flex flex-col gap-3",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL03Input,
                  {
                    type: "password",
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                    maxLength: 4,
                    label: "Set 4-digit PIN",
                    placeholder: "••••",
                    value: setupPin,
                    onChange: (e) => {
                      setSetupPin(e.target.value.replace(/\D/g, "").slice(0, 4));
                      setSetupError(null);
                    }
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL03Input,
                  {
                    type: "password",
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                    maxLength: 4,
                    label: "Confirm PIN",
                    placeholder: "••••",
                    value: setupPinConfirm,
                    onChange: (e) => {
                      setSetupPinConfirm(e.target.value.replace(/\D/g, "").slice(0, 4));
                      setSetupError(null);
                    }
                  }
                )
              ] }),
              bioSupported && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 px-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13px] font-bold text-[var(--ct)]", children: "Use device biometrics" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption", children: "Unlock with Face ID, Touch ID, or fingerprint (PIN kept as backup)" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL10Switch,
                  {
                    checked: setupBio,
                    onChange: setSetupBio,
                    "aria-label": "Use device biometrics for Wallet Lock"
                  }
                )
              ] }),
              setupError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[12px] font-semibold text-[var(--danger)] px-1", children: setupError }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL01Button,
                {
                  type: "submit",
                  variant: "primary",
                  size: "sm",
                  loading: savingSetup,
                  fullWidth: true,
                  children: "Save Wallet Lock"
                }
              )
            ]
          }
        ),
        passes.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-card)] bg-[var(--field)] p-5 text-center flex flex-col items-center gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Ticket, { size: 20, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-[15px] font-bold text-[var(--ct)]", children: "No PNRs or bookings yet" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[280px] leading-relaxed", children: "Add flights, hotels, or booking references in Notes & Docs to keep them ready offline in large text." }),
          canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "tinted",
              size: "sm",
              onClick: () => {
                onClose();
                onOpenNotesDocs();
              },
              children: "Open Notes & Docs"
            }
          )
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2.5", children: passes.map((pass) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "rounded-[var(--r-card)] bg-[var(--field)] p-3.5 flex flex-col gap-2.5",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: pass.color, fgColor: "#FFFFFF", children: getPassIcon(pass.kind) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide", children: pass.categoryLabel }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[15px] font-extrabold text-[var(--ct)] truncate", children: pass.title }),
                    pass.subtitle && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13px] font-semibold text-[var(--ct2)] truncate", children: pass.subtitle })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setFocusedPass(pass),
                    "aria-label": `Enlarge ${pass.title}`,
                    className: "chip gap-1 bg-[var(--elevated)] text-[var(--ct)] border-0 cursor-pointer shrink-0 transition-transform active:scale-95",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Maximize2, { size: 12, strokeWidth: 2.2 }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Large" })
                    ]
                  }
                )
              ] }),
              pass.code && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--elevated)] px-3.5 py-2.5 flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide", children: pass.codeLabel || "REF" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "selectable text-[24px] sm:text-[26px] font-extrabold font-mono tracking-[0.1em] text-[var(--ct)] leading-tight truncate select-all tabular-nums", children: pass.code })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL01Button,
                  {
                    variant: "tinted",
                    size: "sm",
                    startIcon: copiedId === pass.id ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 14, strokeWidth: 2.5 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { size: 14, strokeWidth: 2 }),
                    onClick: () => void handleCopyCode(pass.id, pass.code),
                    children: copiedId === pass.id ? "Copied" : "Copy"
                  }
                )
              ] }),
              pass.metaRows.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center flex-wrap gap-x-3 gap-y-1 text-[12px] text-[var(--ct2)] font-medium", children: pass.metaRows.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "text-[var(--ct)]", children: [
                  row.label,
                  ":"
                ] }),
                " ",
                row.value
              ] }, row.label)) }),
              pass.notes && !pass.code && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable text-[12.5px] text-[var(--ct2)] line-clamp-2 break-words", children: pass.notes })
            ]
          },
          pass.id
        )) })
      ] })
    }
  );
};
function formatRecapDateRange(startDate, endDate) {
  return formatDateRangePreference(startDate, endDate);
}
function buildTripRecapSummary(params) {
  var _a;
  const {
    trip,
    places,
    expenses,
    checklistItems,
    displayCurrency,
    hideBudget = false,
    timeZoneLabel
  } = params;
  const totalDays = getTripDurationDays(trip.startDate, trip.endDate);
  const scheduled = places.filter((p) => p.day >= 1).sort((a, b) => a.day !== b.day ? a.day - b.day : a.order - b.order);
  const completedStopsCount = scheduled.filter((p) => p.status === "completed").length;
  let routeDistanceKm = 0;
  for (let day = 1; day <= totalDays; day += 1) {
    const dayValid = scheduled.filter(
      (p) => p.day === day && hasValidCoordinates(p)
    );
    for (let i = 0; i < dayValid.length - 1; i += 1) {
      routeDistanceKm += calculateDistanceKm(dayValid[i], dayValid[i + 1]);
    }
  }
  const categoryCounts = /* @__PURE__ */ new Map();
  scheduled.forEach((p) => {
    const meta = getCategoryMeta(p.category);
    const existing = categoryCounts.get(p.category);
    if (existing) {
      existing.count += 1;
    } else {
      categoryCounts.set(p.category, {
        label: meta.label,
        count: 1,
        color: meta.color
      });
    }
  });
  const topCategories = Array.from(categoryCounts.values()).sort((a, b) => b.count - a.count).slice(0, 3);
  const totalSpent = hideBudget ? 0 : expenses.reduce(
    (sum, exp) => sum + convertExpenseToDisplayCurrency(
      exp.amount,
      exp.currency,
      trip,
      displayCurrency
    ),
    0
  );
  const highlightStops = scheduled.filter((p) => p.category !== "flights" && p.category !== "transit").slice(0, 4).map((p) => ({
    name: p.name,
    day: p.day,
    color: getCategoryMeta(p.category).color
  }));
  const bookingsCount = (((_a = trip.documents) == null ? void 0 : _a.length) ?? 0) + places.filter(
    (p) => {
      var _a2, _b;
      return p.category === "flights" || p.category === "lodging" || Boolean(((_a2 = p.flightDetails) == null ? void 0 : _a2.pnr) || ((_b = p.flightDetails) == null ? void 0 : _b.bookingCode));
    }
  ).length;
  const packedCount = checklistItems.filter((i) => i.completed).length;
  return {
    tripName: trip.name,
    destination: trip.destination.replace(/\s*\([^)]*\)/g, "").trim(),
    dateRangeLabel: formatRecapDateRange(trip.startDate, trip.endDate),
    totalDays,
    scheduledStopsCount: scheduled.length,
    completedStopsCount,
    bookingsCount,
    packedCount,
    checklistTotal: checklistItems.length,
    routeDistanceKm,
    routeDistanceLabel: routeDistanceKm >= 10 ? `~${Math.round(routeDistanceKm)} km` : routeDistanceKm >= 1 ? `~${routeDistanceKm.toFixed(1)} km` : routeDistanceKm > 0 ? "< 1 km" : "0 km",
    totalSpendLabel: hideBudget ? "Hidden" : formatCurrency(totalSpent, displayCurrency),
    hideBudget,
    topCategories,
    highlightStops,
    accentColor: resolveCoverThemeColor(trip.cover),
    timeZoneLabel
  };
}
function formatRecapShareText(summary) {
  const lines = [
    `${summary.tripName} — ${summary.destination}`,
    summary.dateRangeLabel ? `${summary.dateRangeLabel} (${summary.totalDays} days)` : `${summary.totalDays} days`,
    `• ${summary.scheduledStopsCount} stops planned · ${summary.routeDistanceLabel} mapped`
  ];
  if (!summary.hideBudget) {
    lines.push(`• Total spend: ${summary.totalSpendLabel}`);
  }
  if (summary.highlightStops.length > 0) {
    lines.push(
      `• Highlights: ${summary.highlightStops.map((s) => s.name).join(", ")}`
    );
  }
  return lines.join("\n");
}
function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = text.trim().split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 1) {
      last = last.slice(0, -1);
    }
    if (text.length > lines.join(" ").length) {
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}
async function renderTripRecapPngBlob(summary, mode) {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const isDark = mode === "dark";
  const bg = isDark ? "#000000" : "#F0F1F2";
  const cardBg = isDark ? "#1D1D1F" : "#FFFFFF";
  const tileBg = isDark ? "#2B2B2E" : "#F2F3F6";
  const textMain = isDark ? "rgba(255,255,255,0.92)" : "rgba(0,0,0,0.90)";
  const textSec = isDark ? "rgba(255,255,255,0.58)" : "rgba(0,0,0,0.56)";
  const divider = isDark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.10)";
  const accentHex = summary.accentColor.startsWith("#") ? summary.accentColor : isDark ? "#1A8CFF" : "#0080FF";
  const fontFamily = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  const wash = ctx.createRadialGradient(180, 140, 20, 280, 220, 780);
  wash.addColorStop(0, `${accentHex}${isDark ? "44" : "2E"}`);
  wash.addColorStop(1, "transparent");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);
  const pad = 64;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 16;
  drawRoundedRect(ctx, pad, pad, cardW, cardH, 44);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.restore();
  drawRoundedRect(ctx, pad, pad, cardW, cardH, 44);
  ctx.strokeStyle = divider;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  drawRoundedRect(ctx, pad, pad, cardW, cardH, 44);
  ctx.clip();
  const topGrad = ctx.createLinearGradient(pad, pad, pad, pad + 320);
  topGrad.addColorStop(0, `${accentHex}${isDark ? "38" : "22"}`);
  topGrad.addColorStop(1, "transparent");
  ctx.fillStyle = topGrad;
  ctx.fillRect(pad, pad, cardW, 320);
  ctx.restore();
  const innerX = pad + 56;
  const innerW = cardW - 112;
  let y = pad + 64;
  const badgeText = `TRIP RECAP · ${summary.totalDays} ${summary.totalDays === 1 ? "DAY" : "DAYS"}`;
  ctx.font = `700 22px ${fontFamily}`;
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = badgeMetrics.width + 44;
  drawRoundedRect(ctx, innerX, y, badgeW, 50, 25);
  ctx.fillStyle = `${accentHex}${isDark ? "33" : "1F"}`;
  ctx.fill();
  ctx.fillStyle = accentHex;
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, innerX + 22, y + 26);
  y += 84;
  ctx.fillStyle = textMain;
  ctx.font = `800 56px ${fontFamily}`;
  ctx.textBaseline = "top";
  const titleLines = wrapLines(ctx, summary.tripName, innerW, 2);
  titleLines.forEach((line) => {
    ctx.fillText(line, innerX, y);
    y += 68;
  });
  y += 10;
  ctx.fillStyle = textSec;
  ctx.font = `600 28px ${fontFamily}`;
  const metaParts = [summary.destination, summary.dateRangeLabel].filter(Boolean);
  const metaLines = wrapLines(ctx, metaParts.join("  ·  "), innerW, 2);
  metaLines.forEach((line) => {
    ctx.fillText(line, innerX, y);
    y += 38;
  });
  if (summary.timeZoneLabel) {
    y += 4;
    ctx.font = `600 22px ${fontFamily}`;
    ctx.fillStyle = accentHex;
    ctx.fillText(summary.timeZoneLabel, innerX, y);
    y += 34;
  }
  y += 34;
  const tileGap = 24;
  const tileW = (innerW - tileGap) / 2;
  const tileH = 176;
  const statTiles = [
    {
      label: "ITINERARY",
      value: `${summary.scheduledStopsCount}`,
      sub: summary.completedStopsCount > 0 ? `${summary.completedStopsCount} completed` : summary.scheduledStopsCount === 1 ? "Planned stop" : "Planned stops"
    },
    {
      label: "DISTANCE MAPPED",
      value: summary.routeDistanceLabel,
      sub: `${summary.totalDays} itinerary ${summary.totalDays === 1 ? "day" : "days"}`
    },
    {
      label: summary.hideBudget ? "BUDGET" : "TOTAL SPEND",
      value: summary.totalSpendLabel,
      sub: summary.hideBudget ? "Viewer restricted" : "Trip expense total"
    },
    {
      label: "WALLET & PACKING",
      value: summary.checklistTotal > 0 ? `${summary.packedCount}/${summary.checklistTotal}` : `${summary.bookingsCount}`,
      sub: summary.checklistTotal > 0 ? `Packed · ${summary.bookingsCount} bookings` : "Saved bookings"
    }
  ];
  statTiles.forEach((tile, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const tx = innerX + col * (tileW + tileGap);
    const ty = y + row * (tileH + tileGap);
    drawRoundedRect(ctx, tx, ty, tileW, tileH, 28);
    ctx.fillStyle = tileBg;
    ctx.fill();
    ctx.fillStyle = textSec;
    ctx.font = `700 18px ${fontFamily}`;
    ctx.fillText(tile.label, tx + 28, ty + 26);
    ctx.fillStyle = textMain;
    ctx.font = `800 44px ${fontFamily}`;
    let displayVal = tile.value;
    while (ctx.measureText(displayVal).width > tileW - 56 && displayVal.length > 4) {
      displayVal = `${displayVal.slice(0, -2)}…`;
    }
    ctx.fillText(displayVal, tx + 28, ty + 62);
    ctx.fillStyle = textSec;
    ctx.font = `500 21px ${fontFamily}`;
    ctx.fillText(tile.sub, tx + 28, ty + 124);
  });
  y += tileH * 2 + tileGap + 36;
  if (summary.highlightStops.length > 0) {
    ctx.fillStyle = textSec;
    ctx.font = `700 19px ${fontFamily}`;
    ctx.fillText("TRIP HIGHLIGHTS", innerX, y);
    y += 38;
    const rowsH = summary.highlightStops.length * 64 + 16;
    drawRoundedRect(ctx, innerX, y, innerW, rowsH, 28);
    ctx.fillStyle = tileBg;
    ctx.fill();
    summary.highlightStops.forEach((stop, idx) => {
      const ry = y + 22 + idx * 64;
      ctx.beginPath();
      ctx.arc(innerX + 36, ry + 18, 9, 0, Math.PI * 2);
      ctx.fillStyle = stop.color;
      ctx.fill();
      ctx.fillStyle = textMain;
      ctx.font = `700 25px ${fontFamily}`;
      const stopName = wrapLines(ctx, stop.name, innerW - 180, 1)[0] ?? stop.name;
      ctx.fillText(stopName, innerX + 64, ry + 4);
      ctx.fillStyle = textSec;
      ctx.font = `700 20px ${fontFamily}`;
      const dayTag = `Day ${stop.day}`;
      const dayWidth = ctx.measureText(dayTag).width;
      ctx.fillText(dayTag, innerX + innerW - 28 - dayWidth, ry + 7);
    });
  }
  const footerY = pad + cardH - 62;
  ctx.fillStyle = divider;
  ctx.fillRect(innerX, footerY - 24, innerW, 1.5);
  ctx.fillStyle = textSec;
  ctx.font = `700 19px ${fontFamily}`;
  ctx.fillText("TRIPMATE · OFFLINE-FIRST TRAVEL PLANNER", innerX, footerY);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png", 1);
  });
}
function slugifyFileName(name) {
  const cleaned = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || "tripmate-trip";
}
const TripRecapDialog = ({
  open,
  trip,
  places,
  expenses,
  checklistItems,
  hideBudget = false,
  timeZoneLabel,
  onClose,
  onNotify
}) => {
  const { resolvedMode } = useThemePreference();
  const { defaultCurrency } = useCurrencyPreference();
  const [savingImage, setSavingImage] = reactExports.useState(false);
  const [sharing, setSharing] = reactExports.useState(false);
  const summary = reactExports.useMemo(
    () => buildTripRecapSummary({
      trip,
      places,
      expenses,
      checklistItems,
      displayCurrency: defaultCurrency,
      hideBudget,
      timeZoneLabel
    }),
    [trip, places, expenses, checklistItems, defaultCurrency, hideBudget, timeZoneLabel]
  );
  const handleSaveImage = async () => {
    if (savingImage) return;
    setSavingImage(true);
    try {
      const blob = await renderTripRecapPngBlob(summary, resolvedMode);
      if (!blob) {
        onNotify("Could not render recap image");
        return;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${slugifyFileName(summary.tripName)}-recap.png`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
      onNotify("Saved trip recap image");
    } finally {
      setSavingImage(false);
    }
  };
  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const shareText = formatRecapShareText(summary);
      const blob = await renderTripRecapPngBlob(summary, resolvedMode);
      if (isCapacitorNative()) {
        const result = await nativeShare({
          title: `${summary.tripName} — Trip Recap`,
          text: shareText
        });
        if (result === "shared") {
          onNotify("Shared trip recap");
          return;
        }
        if (result === "cancelled") return;
      }
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        if (blob) {
          const file = new File(
            [blob],
            `${slugifyFileName(summary.tripName)}-recap.png`,
            { type: "image/png" }
          );
          if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `${summary.tripName} — Trip Recap`,
              text: shareText,
              files: [file]
            });
            onNotify("Shared trip recap");
            return;
          }
        }
        await navigator.share({
          title: `${summary.tripName} — Trip Recap`,
          text: shareText
        });
        onNotify("Shared trip recap");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        onNotify("Recap copied to clipboard");
      } else {
        onNotify("Sharing not supported on this browser");
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(formatRecapShareText(summary));
        onNotify("Recap copied to clipboard");
      } catch {
        onNotify("Unable to share recap");
      }
    } finally {
      setSharing(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    EL15GlassDialog,
    {
      open,
      onClose,
      phoneCentered: true,
      maxWidth: 500,
      headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: summary.accentColor, fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { size: 18, strokeWidth: 2 }) }),
      title: "Trip Recap",
      subtitle: "Share your trip card or save it offline as an image.",
      footer: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5 w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            fullWidth: true,
            loading: sharing,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 16, strokeWidth: 2 }),
            onClick: () => void handleShare(),
            children: "Share"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "primary",
            fullWidth: true,
            loading: savingImage,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 16, strokeWidth: 2 }),
            onClick: () => void handleSaveImage(),
            children: "Save as image"
          }
        )
      ] }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative overflow-hidden rounded-[var(--r-card)] bg-[var(--elevated)] border border-[var(--divider)] p-4 sm:p-5 flex flex-col gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            "aria-hidden": "true",
            className: "pointer-events-none absolute inset-x-0 top-0 h-[140px]",
            style: {
              background: `linear-gradient(180deg, color-mix(in srgb, ${summary.accentColor} 26%, transparent) 0%, transparent 100%)`
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex flex-col gap-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL02Chip,
              {
                tone: "accent",
                className: "!bg-[var(--tint)]",
                label: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
                  summary.totalDays,
                  " ",
                  summary.totalDays === 1 ? "DAY" : "DAYS",
                  " RECAP"
                ] })
              }
            ),
            summary.topCategories.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "caption font-semibold truncate", children: [
              "Top: ",
              summary.topCategories[0].label
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-[22px] sm:text-[24px] font-extrabold text-[var(--ct)] leading-tight break-words", children: summary.tripName }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex flex-col gap-1 text-[13px] font-medium text-[var(--ct2)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 truncate", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size: 13, strokeWidth: 2, style: { color: summary.accentColor } }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: summary.destination })
              ] }),
              summary.dateRangeLabel && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 truncate tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { size: 13, strokeWidth: 2, style: { color: summary.accentColor } }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: summary.dateRangeLabel })
              ] }),
              summary.timeZoneLabel && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 truncate tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 13, strokeWidth: 2, style: { color: summary.accentColor } }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: summary.timeZoneLabel })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide", children: "STOPS" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[24px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5", children: summary.scheduledStopsCount }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption mt-0.5 truncate", children: summary.completedStopsCount > 0 ? `${summary.completedStopsCount} completed` : `${summary.totalDays} itinerary days` })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide", children: "DISTANCE" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[24px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5", children: summary.routeDistanceLabel }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption mt-0.5 truncate", children: "Mapped route" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide", children: summary.hideBudget ? "BUDGET" : "SPENT" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[20px] sm:text-[22px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5 truncate", children: summary.totalSpendLabel }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption mt-0.5 truncate", children: summary.hideBudget ? "Viewer restricted" : "Trip total" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption font-bold uppercase tracking-wide", children: "WALLET & GEAR" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[20px] sm:text-[22px] font-extrabold text-[var(--ct)] tabular-nums leading-tight mt-0.5", children: summary.checklistTotal > 0 ? `${summary.packedCount}/${summary.checklistTotal}` : summary.bookingsCount }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption mt-0.5 truncate", children: summary.checklistTotal > 0 ? `Packed · ${summary.bookingsCount} passes` : "Saved bookings" })
            ] })
          ] }),
          summary.highlightStops.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3 flex flex-col gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "HIGHLIGHTS" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-1.5", children: summary.highlightStops.map((stop, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "flex items-center justify-between gap-2 text-[13px]",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2 min-w-0 font-bold text-[var(--ct)]", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: "w-2 h-2 rounded-full shrink-0",
                        style: { backgroundColor: stop.color }
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: stop.name })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "caption font-semibold tabular-nums shrink-0", children: [
                    "Day ",
                    stop.day
                  ] })
                ]
              },
              `${stop.name}-${idx}`
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2 border-t border-[var(--divider)] flex items-center justify-between text-[11px] font-bold tracking-wide text-[var(--ct2)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "TRIPMATE" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "OFFLINE RECAP CARD" })
          ] })
        ] })
      ] })
    }
  );
};
function getTravelLegIcon(mode) {
  if (mode === "flight") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Plane, { size: 12, strokeWidth: 2, className: "shrink-0" });
  }
  if (mode === "walk") {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Footprints, { size: 12, strokeWidth: 2, className: "shrink-0" });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(TrainFront, { size: 12, strokeWidth: 2, className: "shrink-0" });
}
function formatHeroMeta(destination, startDate, endDate) {
  const destinationText = (destination ?? "").replace(/\s*\([^)]*\)/g, "").trim();
  const cleanStart = (startDate ?? "").replace(/\s*\([^)]*\)/g, "").trim();
  const cleanEnd = (endDate ?? "").replace(/\s*\([^)]*\)/g, "").trim();
  let datePart = "";
  if (cleanStart && cleanEnd) {
    const start = /* @__PURE__ */ new Date(`${cleanStart}T00:00:00`);
    const end = /* @__PURE__ */ new Date(`${cleanEnd}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      datePart = `${cleanStart} – ${cleanEnd}`;
    } else {
      const sameYear = start.getFullYear() === end.getFullYear();
      const startStr = start.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        ...sameYear ? {} : { year: "numeric" }
      });
      const endStr = end.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
      datePart = `${startStr} – ${endStr}`;
    }
  }
  const dateText = datePart.replace(/\s*\([^)]*\)/g, "").trim();
  return { destinationText, dateText };
}
const THEME_TOKEN_MAP = {
  "teal-lagoon": "var(--thm-1)",
  "sunset-coral": "var(--thm-2)",
  "alpine-fjord": "var(--thm-3)",
  "bamboo-grove": "var(--thm-4)",
  "amber-dunes": "var(--thm-5)",
  "twilight-plum": "var(--thm-6)"
};
function resolveHeroTheme(cover) {
  if (cover && THEME_TOKEN_MAP[cover]) {
    return { themeVar: THEME_TOKEN_MAP[cover], customGradient: null, imageUrl: null };
  }
  if (cover && cover.startsWith("linear-gradient")) {
    return { themeVar: "var(--thm-1)", customGradient: cover, imageUrl: null };
  }
  if (cover) {
    return { themeVar: "var(--thm-3)", customGradient: null, imageUrl: cover };
  }
  return { themeVar: "var(--thm-1)", customGradient: null, imageUrl: null };
}
const heroLuminanceCache = /* @__PURE__ */ new Map();
function sampleHeroLuminance(img) {
  try {
    const width = 32;
    const height = 24;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;
    const targetRatio = width / height;
    const imgRatio = iw / ih;
    let sx = 0;
    let sy = 0;
    let sw = iw;
    let sh = ih;
    if (imgRatio > targetRatio) {
      sw = ih * targetRatio;
      sx = (iw - sw) / 2;
    } else {
      sh = iw / targetRatio;
      sy = (ih - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 8, width, 12);
    let totalLum = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 20) continue;
      totalLum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      count += 1;
    }
    return count > 0 ? totalLum / count : null;
  } catch {
    return null;
  }
}
function useHeroImageTextTone(imageUrl) {
  const [luminance, setLuminance] = reactExports.useState(
    () => imageUrl ? heroLuminanceCache.get(imageUrl) ?? null : null
  );
  reactExports.useEffect(() => {
    if (!imageUrl) {
      setLuminance(null);
      return;
    }
    const cached = heroLuminanceCache.get(imageUrl);
    if (cached !== void 0) {
      setLuminance(cached);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.onload = () => {
      if (cancelled) return;
      const lum = sampleHeroLuminance(img);
      if (lum !== null) {
        heroLuminanceCache.set(imageUrl, lum);
        setLuminance(lum);
      }
    };
    img.onerror = () => {
      if (!cancelled) setLuminance(null);
    };
    img.src = imageUrl;
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);
  if (!imageUrl) return null;
  return luminance !== null && luminance > 0.72 ? "dark" : "light";
}
function getFittedTripTitleStyle(name, isWide) {
  const len = (name ?? "").trim().length;
  let fontSize;
  if (isWide) {
    if (len <= 14) fontSize = "clamp(26px, 2.6vw, 32px)";
    else if (len <= 28) fontSize = "clamp(22px, 2.2vw, 27px)";
    else if (len <= 44) fontSize = "clamp(19px, 1.85vw, 23px)";
    else fontSize = "clamp(17px, 1.65vw, 20px)";
  } else {
    if (len <= 12) fontSize = "clamp(24px, 6.8vw, 30px)";
    else if (len <= 24) fontSize = "clamp(21px, 5.6vw, 26px)";
    else if (len <= 40) fontSize = "clamp(18px, 4.6vw, 22px)";
    else fontSize = "clamp(16px, 4.1vw, 19px)";
  }
  return {
    fontSize,
    lineHeight: 1.18,
    fontWeight: 800,
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    overflowWrap: "anywhere"
  };
}
const TripDetailPage = () => {
  const { tripId } = useParams();
  const numericTripId = tripId ? Number(tripId) : void 0;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    trip,
    role,
    canEdit,
    canViewBudget,
    isLoading: tripLoading
  } = useTrip(numericTripId);
  const { updateTrip } = useTrips();
  const { user, signingIn, syncing, signInWithGoogle, shareTrip } = useAuth();
  const { glassIntensity, glassOpacity, resolvedMode } = useThemePreference();
  const { defaultCurrency } = useCurrencyPreference();
  const {
    places,
    isLoading: placesLoading,
    addPlace,
    updatePlace,
    deletePlace,
    restorePlace,
    reorderPlaces
  } = usePlaces(numericTripId);
  const {
    expenses,
    addExpense,
    updateExpense,
    deleteExpense
  } = useExpenses(numericTripId);
  const { items: checklistItems } = useChecklist(numericTripId);
  const tripComments = useTripComments(numericTripId);
  useCommentReadVersion();
  const [section, setSection] = reactExports.useState("itinerary");
  const [selectedDay, setSelectedDay] = reactExports.useState(1);
  const [heroScrollProgress, setHeroScrollProgress] = reactExports.useState(0);
  const resolvedHeroUrl = resolveHeroTheme(trip == null ? void 0 : trip.cover).imageUrl;
  const heroTextTone = useHeroImageTextTone(resolvedHeroUrl);
  reactExports.useEffect(() => {
    const scrollEl = document.getElementById("app-scroll");
    if (!scrollEl) return;
    let rafId = null;
    const syncHeroBlur = () => {
      rafId = null;
      const y = Math.max(0, scrollEl.scrollTop);
      const next = Math.round(Math.min(1, y / 160) * 100) / 100;
      setHeroScrollProgress((prev) => prev === next ? prev : next);
    };
    syncHeroBlur();
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncHeroBlur);
    };
    scrollEl.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scrollEl.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [numericTripId]);
  reactExports.useEffect(() => {
    const tabParam = searchParams.get("tab");
    const rawDayParam = searchParams.get("day");
    if (tabParam === "packing" || tabParam === "checklist") {
      setSection("checklist");
    } else if (tabParam === "notes") {
      setSection("notes");
    } else if (tabParam === "itinerary" || rawDayParam) {
      setSection("itinerary");
    }
    const dayParam = Number(rawDayParam);
    if (Number.isInteger(dayParam) && dayParam >= 1) {
      setSelectedDay(dayParam);
    }
  }, [searchParams]);
  const [dialogOpen, setDialogOpen] = reactExports.useState(false);
  const [editingPlace, setEditingPlace] = reactExports.useState(null);
  const [draggedPlaceId, setDraggedPlaceId] = reactExports.useState(null);
  const [dropTargetPlaceId, setDropTargetPlaceId] = reactExports.useState(null);
  const [dropTargetTabDay, setDropTargetTabDay] = reactExports.useState(null);
  const [toastMessage, setToastMessage] = reactExports.useState(null);
  const [deletedPlaceSnapshot, setDeletedPlaceSnapshot] = reactExports.useState(null);
  const [shareSignInOpen, setShareSignInOpen] = reactExports.useState(false);
  const [shareDialogOpen, setShareDialogOpen] = reactExports.useState(false);
  const [activitySheetOpen, setActivitySheetOpen] = reactExports.useState(false);
  const [activeCommentTarget, setActiveCommentTarget] = reactExports.useState(null);
  const [walletOpen, setWalletOpen] = reactExports.useState(false);
  const [recapOpen, setRecapOpen] = reactExports.useState(false);
  const memberUids = reactExports.useMemo(() => {
    const uids = /* @__PURE__ */ new Set();
    if (trip == null ? void 0 : trip.cloudId) {
      Object.keys(trip.members ?? {}).forEach((uid) => uids.add(uid));
      if (trip.ownerId) uids.add(trip.ownerId);
    }
    places.forEach((p) => {
      if (p.updatedBy) uids.add(p.updatedBy);
    });
    return Array.from(uids);
  }, [trip == null ? void 0 : trip.cloudId, trip == null ? void 0 : trip.members, trip == null ? void 0 : trip.ownerId, places]);
  const memberProfiles = useMemberProfiles(memberUids);
  const { activeUids } = useTripPresence(trip);
  reactExports.useEffect(() => {
    if (!dialogOpen || !(editingPlace == null ? void 0 : editingPlace.cloudId)) return;
    const key = `stop:${editingPlace.cloudId}`;
    setActiveEditingEntity(key);
    return () => {
      clearActiveEditingEntity(key);
    };
  }, [dialogOpen, editingPlace == null ? void 0 : editingPlace.cloudId]);
  const totalDays = reactExports.useMemo(() => {
    if (!trip) return 1;
    return getTripDurationDays(trip.startDate, trip.endDate);
  }, [trip]);
  const activeDay = selectedDay > totalDays ? 1 : selectedDay;
  const {
    weatherByIsoDate,
    timeZoneInfo,
    isRefreshing: isWeatherRefreshing,
    isOffline: isWeatherOffline,
    refreshWeather
  } = useTripDestinationMeta(trip, places);
  const dayPlaces = reactExports.useMemo(
    () => places.filter((p) => p.day === activeDay).sort((a, b) => a.order - b.order),
    [places, activeDay]
  );
  const dayFlights = reactExports.useMemo(
    () => dayPlaces.filter((p) => p.category === "flights"),
    [dayPlaces]
  );
  const dayLodging = reactExports.useMemo(
    () => dayPlaces.filter((p) => p.category === "lodging"),
    [dayPlaces]
  );
  const dayTransit = reactExports.useMemo(
    () => dayPlaces.filter((p) => p.category === "transit"),
    [dayPlaces]
  );
  const dayStops = reactExports.useMemo(
    () => dayPlaces.filter(
      (p) => p.category !== "flights" && p.category !== "lodging" && p.category !== "transit"
    ),
    [dayPlaces]
  );
  const expenseByPlaceId = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    if (!canViewBudget) return map;
    expenses.forEach((exp) => {
      if (exp.placeId !== void 0) {
        map.set(exp.placeId, exp);
      }
    });
    return map;
  }, [expenses, canViewBudget]);
  const handleOpenAdd = () => {
    if (!canEdit) return;
    setEditingPlace(null);
    setDialogOpen(true);
  };
  const handleOpenEdit = (place) => {
    if (!canEdit) return;
    setEditingPlace(place);
    setDialogOpen(true);
  };
  const handleShareClick = async () => {
    if (!(trip == null ? void 0 : trip.id)) return;
    if (trip.cloudId) {
      setShareDialogOpen(true);
      return;
    }
    if (!user) {
      setShareSignInOpen(true);
      return;
    }
    const cloudId = await shareTrip(trip.id);
    if (cloudId) {
      setToastMessage(`Shared "${trip.name}" to cloud`);
      setShareDialogOpen(true);
    }
  };
  const handleConfirmSignInAndShare = async () => {
    if (!(trip == null ? void 0 : trip.id)) return;
    const signedInUser = await signInWithGoogle();
    if (!signedInUser) return;
    setShareSignInOpen(false);
    const cloudId = await shareTrip(trip.id);
    if (cloudId) {
      setToastMessage(`Shared "${trip.name}" to cloud`);
      setShareDialogOpen(true);
    }
  };
  const handleSavePlace = async (data, existingId, expenseInput) => {
    if (!canEdit) return;
    let savedPlaceId;
    if (existingId !== void 0) {
      await updatePlace(existingId, data);
      savedPlaceId = existingId;
      setToastMessage(`Updated "${data.name}"`);
    } else {
      savedPlaceId = await addPlace(data);
      setToastMessage(`Added "${data.name}"`);
    }
    if (trip) {
      const existingExpense = expenseByPlaceId.get(savedPlaceId);
      const expenseDate = getISODateForTripDay(trip.startDate, data.day);
      const expenseCategory = mapPlaceCategoryToExpenseCategory(data.category);
      if (expenseInput && expenseInput.amount > 0) {
        if ((existingExpense == null ? void 0 : existingExpense.id) !== void 0) {
          await updateExpense(existingExpense.id, {
            amount: expenseInput.amount,
            currency: expenseInput.currency,
            category: expenseCategory,
            date: expenseDate,
            note: data.name,
            placeId: savedPlaceId
          });
        } else {
          await addExpense({
            tripId: data.tripId,
            amount: expenseInput.amount,
            currency: expenseInput.currency,
            category: expenseCategory,
            date: expenseDate,
            note: data.name,
            placeId: savedPlaceId
          });
        }
      } else if ((existingExpense == null ? void 0 : existingExpense.id) !== void 0) {
        await deleteExpense(existingExpense.id);
      }
    }
    setSelectedDay(data.day);
  };
  const handleMoveToDay = async (place, targetDay) => {
    if (!canEdit || place.id === void 0) return;
    const targetDayCount = places.filter((p) => p.day === targetDay).length;
    await updatePlace(place.id, {
      day: targetDay,
      order: targetDayCount
    });
    const linkedExpense = expenseByPlaceId.get(place.id);
    if (trip && (linkedExpense == null ? void 0 : linkedExpense.id) !== void 0) {
      await updateExpense(linkedExpense.id, {
        date: getISODateForTripDay(trip.startDate, targetDay)
      });
    }
    setToastMessage(
      targetDay === 0 ? `Moved "${place.name}" to Saved Ideas` : `Moved "${place.name}" to Day ${targetDay}`
    );
  };
  const handleChangeStatus = async (place, status) => {
    if (!canEdit || place.id === void 0) return;
    await updatePlace(place.id, { status });
    setToastMessage(`Marked "${place.name}" as ${getPlaceStatusMeta(status).label}`);
  };
  const handleDeletePlace = async (place) => {
    if (!canEdit || place.id === void 0) return;
    const snapshotPlace = { ...place };
    const linked = expenseByPlaceId.get(place.id);
    const snapshotExpense = linked ? { ...linked } : void 0;
    setToastMessage(null);
    await deletePlace(place.id);
    setDeletedPlaceSnapshot({
      place: snapshotPlace,
      linkedExpense: snapshotExpense
    });
  };
  const handleUndoDeletePlace = async () => {
    if (!canEdit || !deletedPlaceSnapshot) return;
    const snapshot = deletedPlaceSnapshot;
    setDeletedPlaceSnapshot(null);
    await restorePlace(snapshot.place, snapshot.linkedExpense);
    setToastMessage(`Restored "${snapshot.place.name}"`);
  };
  const openStopComments = (place) => {
    if (!(trip == null ? void 0 : trip.cloudId) || !place.cloudId) return;
    const dayLabel = place.day === 0 ? "Saved Idea" : `Day ${place.day} · ${getDateForTripDay(trip.startDate, place.day)}`;
    setActiveCommentTarget({
      targetType: "stop",
      targetId: place.cloudId,
      title: place.name,
      subtitle: dayLabel
    });
  };
  const getStopCollabProps = (place) => {
    if (!(trip == null ? void 0 : trip.cloudId) || !place.cloudId) return {};
    const stats = getThreadCommentStats(
      tripComments,
      trip.cloudId,
      "stop",
      place.cloudId,
      user == null ? void 0 : user.uid
    );
    return {
      lastEditedLabel: formatLastEditedBy(place.updatedBy, user == null ? void 0 : user.uid, memberProfiles),
      commentCount: stats.count,
      hasUnreadComments: stats.hasUnread,
      onOpenComments: openStopComments
    };
  };
  const handleDropOnCard = async (targetPlace) => {
    if (!canEdit || draggedPlaceId === null || targetPlace.id === void 0 || draggedPlaceId === targetPlace.id) {
      setDraggedPlaceId(null);
      setDropTargetPlaceId(null);
      return;
    }
    const currentList = [...dayPlaces];
    const fromIdx = currentList.findIndex((p) => p.id === draggedPlaceId);
    const toIdx = currentList.findIndex((p) => p.id === targetPlace.id);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggedPlaceId(null);
      setDropTargetPlaceId(null);
      return;
    }
    const [moved] = currentList.splice(fromIdx, 1);
    currentList.splice(toIdx, 0, moved);
    const updates = currentList.filter((p) => p.id !== void 0).map((p, idx) => ({
      id: p.id,
      day: activeDay,
      order: idx
    }));
    setDraggedPlaceId(null);
    setDropTargetPlaceId(null);
    await reorderPlaces(updates);
  };
  const handleDropOnDayTab = async (targetDay) => {
    if (!canEdit || draggedPlaceId === null) return;
    const draggedPlace = places.find((p) => p.id === draggedPlaceId);
    setDraggedPlaceId(null);
    setDropTargetTabDay(null);
    if (!draggedPlace || draggedPlace.day === targetDay) return;
    await handleMoveToDay(draggedPlace, targetDay);
  };
  const handleStatSwitchSection = (target) => {
    setSection(target);
  };
  const handleRefreshWeather = async () => {
    const ok = await refreshWeather();
    if (!ok) {
      setToastMessage(
        isWeatherOffline ? "Connect to network to refresh weather" : "Weather data currently unavailable"
      );
    }
  };
  if (tripLoading || placesLoading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-1 items-center justify-center py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent",
        role: "status",
        "aria-label": "Loading trip"
      }
    ) });
  }
  if (!trip || numericTripId === void 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+16px)] min-[700px]:pt-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "text-center flex flex-col items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: "Trip not found" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "primary", onClick: () => navigate("/trips"), children: "Back to Trips" })
    ] }) });
  }
  const hero = resolveHeroTheme(trip.cover);
  const heroMeta = formatHeroMeta(trip.destination, trip.startDate, trip.endDate);
  const ideasCount = places.filter((p) => p.day === 0).length;
  const blurFactor = Math.max(0, glassIntensity) / 100;
  const heroBtnBlurPx = Math.round(32 * blurFactor);
  const heroBtnSaturate = glassIntensity <= 0 ? 1 : Number((1 + 0.85 * Math.min(1.25, blurFactor)).toFixed(2));
  const heroBtnBackdrop = heroBtnBlurPx > 0 ? `blur(${heroBtnBlurPx}px) saturate(${heroBtnSaturate})` : "none";
  const opacityFactor = Math.max(0, Math.min(1, glassOpacity / 100));
  const heroOverlayGlassStyle = hero.imageUrl ? heroTextTone === "dark" ? {
    backgroundColor: `rgba(255, 255, 255, ${(opacityFactor * 0.56).toFixed(3)})`,
    color: "#0F172A",
    border: "1px solid rgba(255, 255, 255, 0.54)",
    backdropFilter: heroBtnBackdrop,
    WebkitBackdropFilter: heroBtnBackdrop,
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.65), 0 4px 12px rgba(15, 23, 42, 0.08)"
  } : {
    backgroundColor: `rgba(18, 22, 32, ${(opacityFactor * 0.42).toFixed(3)})`,
    color: "#FFFFFF",
    border: "1px solid rgba(255, 255, 255, 0.24)",
    backdropFilter: heroBtnBackdrop,
    WebkitBackdropFilter: heroBtnBackdrop,
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 4px 12px rgba(0, 0, 0, 0.18)"
  } : resolvedMode === "light" ? {
    backgroundColor: `rgba(255, 255, 255, ${(opacityFactor * 0.5).toFixed(3)})`,
    color: "var(--ct)",
    border: "1px solid rgba(15, 23, 42, 0.08)",
    backdropFilter: heroBtnBackdrop,
    WebkitBackdropFilter: heroBtnBackdrop,
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 4px 12px -2px rgba(15, 23, 42, 0.08)"
  } : {
    backgroundColor: `rgba(38, 42, 54, ${(opacityFactor * 0.5).toFixed(3)})`,
    color: "var(--ct)",
    border: "1px solid rgba(255, 255, 255, 0.16)",
    backdropFilter: heroBtnBackdrop,
    WebkitBackdropFilter: heroBtnBackdrop,
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.28)"
  };
  const heroSharedBtnStyle = hero.imageUrl && heroTextTone !== "dark" ? {
    backgroundColor: `color-mix(in srgb, var(--accent) ${Math.round(opacityFactor * 76)}%, transparent)`,
    color: "var(--on-accent)",
    border: "1px solid rgba(255, 255, 255, 0.28)",
    backdropFilter: heroBtnBackdrop,
    WebkitBackdropFilter: heroBtnBackdrop,
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 4px 14px rgba(0, 0, 0, 0.16)"
  } : {
    backgroundColor: `color-mix(in srgb, var(--accent) ${Math.round(opacityFactor * 22)}%, transparent)`,
    color: "var(--accent)",
    border: "1px solid color-mix(in srgb, var(--accent) 30%, transparent)",
    backdropFilter: heroBtnBackdrop,
    WebkitBackdropFilter: heroBtnBackdrop
  };
  const heroQuickActionGlassStyle = resolvedMode === "light" ? {
    backgroundColor: `rgba(255, 255, 255, ${(opacityFactor * 0.48).toFixed(3)})`,
    color: "var(--ct)",
    border: "1px solid rgba(15, 23, 42, 0.08)",
    backdropFilter: heroBtnBackdrop,
    WebkitBackdropFilter: heroBtnBackdrop,
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 4px 14px -2px rgba(15, 23, 42, 0.08)"
  } : {
    backgroundColor: `rgba(38, 42, 54, ${(opacityFactor * 0.5).toFixed(3)})`,
    color: "var(--ct)",
    border: "1px solid rgba(255, 255, 255, 0.16)",
    backdropFilter: heroBtnBackdrop,
    WebkitBackdropFilter: heroBtnBackdrop,
    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 14px -2px rgba(0, 0, 0, 0.28)"
  };
  const activeDayIsoDate = activeDay > 0 ? getISODateForTripDay(trip.startDate, activeDay) : "";
  const activeDayWeather = activeDayIsoDate ? weatherByIsoDate[activeDayIsoDate] : void 0;
  const dayChipsStrip = /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      role: "tablist",
      "aria-label": "Trip days",
      className: "flex items-center gap-2 overflow-x-auto py-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      children: [
        Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
          const count = places.filter((p) => p.day === dayNum).length;
          const isTabDropTarget = dropTargetTabDay === dayNum;
          const isSelected = activeDay === dayNum;
          const dayIso = getISODateForTripDay(trip.startDate, dayNum);
          const dayWeather = dayIso ? weatherByIsoDate[dayIso] : void 0;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": isSelected,
              onClick: () => setSelectedDay(dayNum),
              onDragOver: (e) => {
                if (!canEdit) return;
                e.preventDefault();
                setDropTargetTabDay(dayNum);
              },
              onDragLeave: () => setDropTargetTabDay(null),
              onDrop: (e) => {
                if (!canEdit) return;
                e.preventDefault();
                void handleDropOnDayTab(dayNum);
              },
              className: [
                "flex flex-col items-center justify-center min-h-[54px] min-w-[94px] px-4 py-2 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]",
                isSelected ? "bg-[var(--accent)] text-[var(--on-accent)]" : "glass g-sec text-[var(--ct)]",
                isTabDropTarget && !isSelected ? "ring-2 ring-[var(--accent)]" : ""
              ].filter(Boolean).join(" "),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-bold whitespace-nowrap", children: [
                    "Day ",
                    dayNum
                  ] }),
                  count > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: [
                        "inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold tabular-nums",
                        isSelected ? "bg-[var(--on-accent)]/20 text-[var(--on-accent)]" : "bg-[var(--surface)] text-[var(--accent)]"
                      ].join(" "),
                      children: count
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: [
                      "caption font-medium tabular-nums mt-0.5 whitespace-nowrap inline-flex items-center gap-1",
                      isSelected ? "!text-[var(--on-accent)] opacity-85" : ""
                    ].join(" "),
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: getDateForTripDay(trip.startDate, dayNum) }),
                      dayWeather && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-0.5 font-semibold", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "·" }),
                        renderWeatherIcon(dayWeather.icon, 11),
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
            "aria-selected": activeDay === 0,
            onClick: () => setSelectedDay(0),
            onDragOver: (e) => {
              if (!canEdit) return;
              e.preventDefault();
              setDropTargetTabDay(0);
            },
            onDragLeave: () => setDropTargetTabDay(null),
            onDrop: (e) => {
              if (!canEdit) return;
              e.preventDefault();
              void handleDropOnDayTab(0);
            },
            className: [
              "flex flex-col items-center justify-center min-h-[54px] min-w-[88px] px-4 py-2 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]",
              activeDay === 0 ? "bg-[var(--accent)] text-[var(--on-accent)]" : "glass g-sec text-[var(--ct)]",
              dropTargetTabDay === 0 && activeDay !== 0 ? "ring-2 ring-[var(--accent)]" : ""
            ].filter(Boolean).join(" "),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-bold whitespace-nowrap", children: "Ideas" }),
                ideasCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: [
                      "inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold tabular-nums",
                      activeDay === 0 ? "bg-[var(--on-accent)]/20 text-[var(--on-accent)]" : "bg-[var(--surface)] text-[var(--accent)]"
                    ].join(" "),
                    children: ideasCount
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: [
                    "caption font-medium mt-0.5 whitespace-nowrap",
                    activeDay === 0 ? "!text-[var(--on-accent)] opacity-85" : ""
                  ].join(" "),
                  children: "Unscheduled"
                }
              )
            ]
          }
        )
      ]
    }
  );
  const itineraryContent = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4", children: [
    dayChipsStrip,
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap px-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: activeDay === 0 ? "SAVED IDEAS" : `DAY ${activeDay} · ${getDateForTripDay(trip.startDate, activeDay).toUpperCase()}` }),
        activeDay > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
          WeatherChip,
          {
            weather: activeDayWeather,
            dateISO: activeDayIsoDate,
            isOffline: isWeatherOffline,
            isRefreshing: isWeatherRefreshing,
            onRefresh: () => void handleRefreshWeather()
          }
        )
      ] }),
      !canEdit ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-medium", children: "View only" }) : dayStops.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-medium", children: "Drag stops to reorder" })
    ] }),
    dayPlaces.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { size: 22, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: activeDay === 0 ? "No saved ideas yet" : `Nothing planned for Day ${activeDay}` }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-[290px] text-[13px] text-[var(--ct2)]", children: canEdit ? "Add flights, lodging, transit, restaurants, or landmarks to build out your route." : "No stops have been scheduled for this day yet." }),
      canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "tinted",
          size: "sm",
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16, strokeWidth: 2 }),
          onClick: handleOpenAdd,
          children: "Add Place"
        }
      )
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3.5 min-[700px]:gap-5", children: [
      dayFlights.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "flex flex-col gap-2 min-[700px]:gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide px-1", children: "FLIGHTS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-2.5 min-[700px]:gap-3.5", children: dayFlights.map((place) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          FlightCard,
          {
            place,
            linkedExpense: place.id !== void 0 ? expenseByPlaceId.get(place.id) : void 0,
            totalDays,
            tripStartDate: trip.startDate,
            readOnly: !canEdit,
            onEdit: handleOpenEdit,
            onMoveToDay: handleMoveToDay,
            onDelete: (p) => void handleDeletePlace(p),
            ...getStopCollabProps(place)
          },
          place.id
        )) })
      ] }),
      dayLodging.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "flex flex-col gap-2 min-[700px]:gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide px-1", children: "LODGING" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-2.5 min-[700px]:gap-3.5", children: dayLodging.map((place) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          LodgingCard,
          {
            place,
            linkedExpense: place.id !== void 0 ? expenseByPlaceId.get(place.id) : void 0,
            totalDays,
            tripStartDate: trip.startDate,
            readOnly: !canEdit,
            onEdit: handleOpenEdit,
            onMoveToDay: handleMoveToDay,
            onDelete: (p) => void handleDeletePlace(p),
            ...getStopCollabProps(place)
          },
          place.id
        )) })
      ] }),
      dayTransit.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "flex flex-col gap-2 min-[700px]:gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide px-1", children: "TRANSIT" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-2.5 min-[700px]:gap-3.5", children: dayTransit.map((place) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          TransitCard,
          {
            place,
            linkedExpense: place.id !== void 0 ? expenseByPlaceId.get(place.id) : void 0,
            totalDays,
            tripStartDate: trip.startDate,
            readOnly: !canEdit,
            onEdit: handleOpenEdit,
            onMoveToDay: handleMoveToDay,
            onDelete: (p) => void handleDeletePlace(p),
            ...getStopCollabProps(place)
          },
          place.id
        )) })
      ] }),
      dayStops.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "flex flex-col gap-2 min-[700px]:gap-2.5", children: [
        (dayFlights.length > 0 || dayLodging.length > 0 || dayTransit.length > 0) && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide px-1", children: "PLACES & ACTIVITIES" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(GroupedList, { children: dayStops.map((place, index) => {
          const nextPlace = activeDay > 0 && index < dayStops.length - 1 ? dayStops[index + 1] : null;
          const travelLeg = nextPlace && hasValidCoordinates(place) && hasValidCoordinates(nextPlace) ? estimateTravelLeg(place, nextPlace) : null;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(React.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ItineraryStopCard,
              {
                place,
                linkedExpense: place.id !== void 0 ? expenseByPlaceId.get(place.id) : void 0,
                index,
                totalDays,
                tripStartDate: trip.startDate,
                readOnly: !canEdit,
                isDragging: draggedPlaceId === place.id,
                isDropTarget: dropTargetPlaceId === place.id,
                onDragStart: () => {
                  if (canEdit && place.id !== void 0) setDraggedPlaceId(place.id);
                },
                onDragOver: (e) => {
                  if (!canEdit) return;
                  e.preventDefault();
                  if (place.id !== void 0 && place.id !== draggedPlaceId) {
                    setDropTargetPlaceId(place.id);
                  }
                },
                onDrop: (e) => {
                  if (!canEdit) return;
                  e.preventDefault();
                  void handleDropOnCard(place);
                },
                onDragEnd: () => {
                  setDraggedPlaceId(null);
                  setDropTargetPlaceId(null);
                },
                onEdit: handleOpenEdit,
                onChangeStatus: handleChangeStatus,
                onMoveToDay: handleMoveToDay,
                onDelete: (p) => void handleDeletePlace(p),
                ...getStopCollabProps(place)
              }
            ),
            travelLeg && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                "aria-label": `Travel leg to next stop: ${travelLeg.durationLabel}, ${travelLeg.distanceLabel}`,
                className: "flex items-center gap-[14px] px-4 py-1.5 bg-[var(--surface)]/45 shadow-[inset_0_1px_0_var(--divider),inset_0_-1px_0_var(--divider)] select-none",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      "aria-hidden": "true",
                      className: [
                        "flex items-center justify-center shrink-0",
                        canEdit ? "pl-[17px]" : ""
                      ].filter(Boolean).join(" "),
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-[36px] flex justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-[2px] h-4 rounded-full bg-[var(--accent)]/55" }) })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ct2)] tabular-nums", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[var(--accent)]", children: getTravelLegIcon(travelLeg.mode) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      travelLeg.durationLabel,
                      " · ",
                      travelLeg.distanceLabel
                    ] })
                  ] })
                ]
              }
            )
          ] }, place.id ?? `${place.name}-${index}`);
        }) })
      ] })
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex flex-1 flex-col gap-5 pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+8px)] min-[700px]:pt-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        "aria-hidden": "true",
        className: "pointer-events-none absolute top-0 -left-[max(16px,env(safe-area-inset-left))] -right-[max(16px,env(safe-area-inset-right))] h-[calc(296px+env(safe-area-inset-top))] min-[700px]:hidden overflow-hidden",
        children: [
          !hero.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "absolute inset-0",
              style: {
                background: hero.customGradient ? hero.customGradient : `radial-gradient(125% 90% at 16% 0%, color-mix(in srgb, ${hero.themeVar} 38%, transparent) 0%, transparent 72%), linear-gradient(180deg, color-mix(in srgb, ${hero.themeVar} 36%, transparent) 0%, color-mix(in srgb, ${hero.themeVar} 16%, transparent) 50%, transparent 100%)`,
                ...hero.customGradient ? {
                  maskImage: "linear-gradient(180deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 100%)"
                } : {}
              }
            }
          ),
          hero.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "absolute inset-0 bg-cover bg-center will-change-transform",
                style: {
                  backgroundImage: `url("${hero.imageUrl}")`,
                  filter: heroScrollProgress > 0.01 ? `blur(${(heroScrollProgress * 16).toFixed(2)}px) saturate(${(1 + heroScrollProgress * 0.22).toFixed(2)})` : "none",
                  transform: `scale(${(1 + heroScrollProgress * 0.08).toFixed(3)})`,
                  transformOrigin: "center top"
                }
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "absolute inset-0",
                style: {
                  background: heroTextTone === "dark" ? "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.24) 40%, color-mix(in srgb, var(--bg) 76%, transparent) 78%, var(--bg) 100%)" : "linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.06) 28%, rgba(0,0,0,0.46) 64%, color-mix(in srgb, var(--bg) 82%, transparent) 88%, var(--bg) 100%)"
                }
              }
            )
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex flex-col gap-4 min-[700px]:hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "h1",
          {
            className: "min-w-0 transition-colors duration-200",
            style: {
              ...getFittedTripTitleStyle(trip.name, false),
              ...hero.imageUrl ? heroTextTone === "dark" ? { color: "#0F172A", textShadow: "0 1px 10px rgba(255,255,255,0.55)" } : { color: "#FFFFFF", textShadow: "0 2px 12px rgba(0,0,0,0.52)" } : { color: "var(--ct)" }
            },
            children: trip.name
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-stretch justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1 flex flex-col gap-1.5", children: [
            trip.cloudId && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              (role === "viewer" || role === "editor") && /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  tone: role === "editor" ? "accent" : "neutral",
                  className: hero.imageUrl ? heroTextTone === "dark" ? "!bg-white/78 !text-[#0F172A] !backdrop-blur-md" : "!bg-black/42 !text-white !backdrop-blur-md !border !border-white/20" : role === "editor" ? "!bg-[var(--tint)]" : "!bg-[var(--field)]",
                  icon: role === "viewer" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 11, strokeWidth: 2.2 }) : void 0,
                  label: role === "editor" ? "Editor" : "View only"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                MemberAvatarStack,
                {
                  members: trip.members,
                  ownerId: trip.ownerId,
                  profiles: memberProfiles,
                  currentUid: user == null ? void 0 : user.uid,
                  activeUids,
                  ringColor: hero.imageUrl && heroTextTone !== "dark" ? "rgba(255,255,255,0.88)" : void 0,
                  maxVisible: 4,
                  size: 24,
                  onClick: () => navigateWithTransition(
                    () => reactDomExports.flushSync(() => navigate(`/trips/${trip.id}/members`)),
                    false
                  ),
                  ariaLabel: "Open trip members and roles"
                }
              )
            ] }),
            (heroMeta.destinationText || heroMeta.dateText || timeZoneInfo) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "mt-auto pb-0.5 flex flex-col gap-1.5 text-[13px] font-semibold transition-colors duration-200",
                style: hero.imageUrl ? heroTextTone === "dark" ? { color: "rgba(15,23,42,0.88)", textShadow: "0 1px 8px rgba(255,255,255,0.5)" } : { color: "rgba(255,255,255,0.95)", textShadow: "0 1px 10px rgba(0,0,0,0.58)" } : { color: "var(--ct2)" },
                children: [
                  heroMeta.destinationText && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-1.5 min-w-0 leading-snug", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      MapPin,
                      {
                        size: 14,
                        strokeWidth: 2.2,
                        className: "shrink-0",
                        style: {
                          color: hero.imageUrl && heroTextTone !== "dark" ? "color-mix(in srgb, var(--accent) 68%, #FFFFFF)" : "var(--accent)"
                        },
                        "aria-hidden": "true"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: heroMeta.destinationText })
                  ] }),
                  heroMeta.dateText && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-1.5 min-w-0 leading-snug tabular-nums", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      Calendar,
                      {
                        size: 14,
                        strokeWidth: 2.2,
                        className: "shrink-0",
                        style: {
                          color: hero.imageUrl && heroTextTone !== "dark" ? "color-mix(in srgb, var(--accent) 68%, #FFFFFF)" : "var(--accent)"
                        },
                        "aria-hidden": "true"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: heroMeta.dateText })
                  ] }),
                  timeZoneInfo && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "p",
                    {
                      className: "flex items-center gap-1.5 min-w-0 leading-snug tabular-nums",
                      title: timeZoneInfo.ianaZone ?? void 0,
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          Clock,
                          {
                            size: 14,
                            strokeWidth: 2.2,
                            className: "shrink-0",
                            style: {
                              color: hero.imageUrl && heroTextTone !== "dark" ? "color-mix(in srgb, var(--accent) 68%, #FFFFFF)" : "var(--accent)"
                            },
                            "aria-hidden": "true"
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: timeZoneInfo.fullLabel })
                      ]
                    }
                  )
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-1.5 shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                "aria-label": trip.cloudId ? "Shared trip — manage sharing" : "Share trip",
                title: trip.cloudId ? "Shared trip — manage sharing" : "Share trip",
                disabled: syncing,
                onClick: () => void handleShareClick(),
                style: trip.cloudId ? heroSharedBtnStyle : heroOverlayGlassStyle,
                className: "touch-target-44 inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-50",
                children: syncing ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 14, strokeWidth: 2.2, className: "animate-spin" }) : trip.cloudId ? /* @__PURE__ */ jsxRuntimeExports.jsx(Cloud, { size: 15, strokeWidth: 2.1 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 14, strokeWidth: 2.1 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                "aria-label": "Open trip map",
                title: "Map",
                onClick: () => navigate(`/map?tripId=${trip.id}`),
                style: heroOverlayGlassStyle,
                className: "touch-target-44 inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Map$1, { size: 14, strokeWidth: 2.1 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                "aria-label": "Activity and comments",
                title: trip.cloudId ? "Activity and comments" : "Share trip to enable activity & comments",
                onClick: () => {
                  if (trip.cloudId) {
                    setActivitySheetOpen(true);
                  } else {
                    setToastMessage("Share this trip to unlock live activity & comments.");
                  }
                },
                style: heroOverlayGlassStyle,
                className: [
                  "touch-target-44 relative inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer",
                  trip.cloudId ? "" : "opacity-80"
                ].join(" "),
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcwClock, { size: 14, strokeWidth: 2.1 }),
                  trip.cloudId && getThreadCommentStats(
                    tripComments,
                    trip.cloudId,
                    "trip",
                    trip.cloudId,
                    user == null ? void 0 : user.uid
                  ).hasUnread && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      "aria-label": "Unread comments",
                      className: "absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[var(--danger)] ring-2 ring-[var(--bg)]"
                    }
                  )
                ]
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            size: "sm",
            fullWidth: true,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(WalletCards, { size: 15, strokeWidth: 2 }),
            onClick: () => setWalletOpen(true),
            style: heroQuickActionGlassStyle,
            children: "Trip Wallet"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            size: "sm",
            fullWidth: true,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { size: 15, strokeWidth: 2 }),
            onClick: () => setRecapOpen(true),
            style: heroQuickActionGlassStyle,
            children: "Trip Recap"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        TripSummaryCard,
        {
          trip,
          places,
          expenses,
          checklistItems,
          hideBudget: !canViewBudget,
          activeSection: section,
          onNavigateBudget: () => navigate(`/budget?tripId=${trip.id}`),
          onSwitchSection: handleStatSwitchSection
        }
      ),
      section === "itinerary" && itineraryContent,
      section === "checklist" && /* @__PURE__ */ jsxRuntimeExports.jsx(TripChecklistSection, { tripId: numericTripId, readOnly: !canEdit }),
      section === "notes" && /* @__PURE__ */ jsxRuntimeExports.jsx(
        TripNotesDocsSection,
        {
          trip,
          readOnly: !canEdit,
          onUpdateTrip: updateTrip,
          onOpenWallet: () => setWalletOpen(true),
          onNotify: (msg) => setToastMessage(msg)
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden min-[700px]:grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_300px] min-[1101px]:grid-cols-[minmax(0,1fr)_380px] gap-5 min-[1101px]:gap-7 items-start", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex flex-col gap-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "none", className: "relative overflow-hidden", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative p-5 overflow-hidden", children: [
            !hero.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                "aria-hidden": "true",
                className: "pointer-events-none absolute inset-0",
                style: {
                  background: hero.customGradient ? hero.customGradient : `linear-gradient(180deg, color-mix(in srgb, ${hero.themeVar} 30%, transparent) 0%, color-mix(in srgb, ${hero.themeVar} 10%, transparent) 58%, transparent 100%)`,
                  ...hero.customGradient ? {
                    maskImage: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.16) 60%, rgba(0,0,0,0) 100%)",
                    WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.16) 60%, rgba(0,0,0,0) 100%)"
                  } : {}
                }
              }
            ),
            hero.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute inset-0 bg-cover bg-center will-change-transform",
                  style: {
                    backgroundImage: `url("${hero.imageUrl}")`,
                    filter: heroScrollProgress > 0.01 ? `blur(${(heroScrollProgress * 16).toFixed(2)}px) saturate(${(1 + heroScrollProgress * 0.22).toFixed(2)})` : "none",
                    transform: `scale(${(1 + heroScrollProgress * 0.08).toFixed(3)})`,
                    transformOrigin: "center center"
                  }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute inset-0",
                  style: {
                    background: heroTextTone === "dark" ? "linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.48) 58%, rgba(255,255,255,0.78) 100%)" : "linear-gradient(180deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.34) 48%, rgba(0,0,0,0.72) 100%)"
                  }
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex flex-col gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "h1",
                {
                  className: "min-w-0 transition-colors duration-200",
                  style: {
                    ...getFittedTripTitleStyle(trip.name, true),
                    ...hero.imageUrl ? heroTextTone === "dark" ? { color: "#0F172A", textShadow: "0 1px 10px rgba(255,255,255,0.55)" } : { color: "#FFFFFF", textShadow: "0 2px 12px rgba(0,0,0,0.52)" } : { color: "var(--ct)" }
                  },
                  children: trip.name
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-stretch justify-between gap-4", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1 flex flex-col gap-2", children: [
                  trip.cloudId && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                    (role === "viewer" || role === "editor") && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      EL02Chip,
                      {
                        tone: role === "editor" ? "accent" : "neutral",
                        className: hero.imageUrl ? heroTextTone === "dark" ? "!bg-white/78 !text-[#0F172A] !backdrop-blur-md" : "!bg-black/42 !text-white !backdrop-blur-md !border !border-white/20" : role === "editor" ? "!bg-[var(--tint)]" : "!bg-[var(--field)]",
                        icon: role === "viewer" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 12, strokeWidth: 2.2 }) : void 0,
                        label: role === "editor" ? "Editor" : "View only"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      MemberAvatarStack,
                      {
                        members: trip.members,
                        ownerId: trip.ownerId,
                        profiles: memberProfiles,
                        currentUid: user == null ? void 0 : user.uid,
                        activeUids,
                        ringColor: hero.imageUrl && heroTextTone !== "dark" ? "rgba(255,255,255,0.88)" : void 0,
                        maxVisible: 4,
                        size: 28,
                        onClick: () => navigateWithTransition(
                          () => reactDomExports.flushSync(() => navigate(`/trips/${trip.id}/members`)),
                          false
                        ),
                        ariaLabel: "Open trip members and roles"
                      }
                    )
                  ] }),
                  (heroMeta.destinationText || heroMeta.dateText || timeZoneInfo) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "div",
                    {
                      className: "mt-auto pb-1 flex flex-col gap-1.5 text-[14px] font-semibold transition-colors duration-200",
                      style: hero.imageUrl ? heroTextTone === "dark" ? { color: "rgba(15,23,42,0.88)", textShadow: "0 1px 8px rgba(255,255,255,0.5)" } : { color: "rgba(255,255,255,0.95)", textShadow: "0 1px 10px rgba(0,0,0,0.58)" } : { color: "var(--ct2)" },
                      children: [
                        heroMeta.destinationText && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-1.5 min-w-0 leading-snug", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            MapPin,
                            {
                              size: 14,
                              strokeWidth: 2.2,
                              className: "shrink-0",
                              style: {
                                color: hero.imageUrl && heroTextTone !== "dark" ? "color-mix(in srgb, var(--accent) 68%, #FFFFFF)" : "var(--accent)"
                              },
                              "aria-hidden": "true"
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: heroMeta.destinationText })
                        ] }),
                        heroMeta.dateText && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-1.5 min-w-0 leading-snug tabular-nums", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            Calendar,
                            {
                              size: 14,
                              strokeWidth: 2.2,
                              className: "shrink-0",
                              style: {
                                color: hero.imageUrl && heroTextTone !== "dark" ? "color-mix(in srgb, var(--accent) 68%, #FFFFFF)" : "var(--accent)"
                              },
                              "aria-hidden": "true"
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: heroMeta.dateText })
                        ] }),
                        timeZoneInfo && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "p",
                          {
                            className: "flex items-center gap-1.5 min-w-0 leading-snug tabular-nums",
                            title: timeZoneInfo.ianaZone ?? void 0,
                            children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx(
                                Clock,
                                {
                                  size: 14,
                                  strokeWidth: 2.2,
                                  className: "shrink-0",
                                  style: {
                                    color: hero.imageUrl && heroTextTone !== "dark" ? "color-mix(in srgb, var(--accent) 68%, #FFFFFF)" : "var(--accent)"
                                  },
                                  "aria-hidden": "true"
                                }
                              ),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: timeZoneInfo.fullLabel })
                            ]
                          }
                        )
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-1.5 shrink-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      "aria-label": trip.cloudId ? "Shared trip — manage sharing" : "Share trip",
                      title: trip.cloudId ? "Shared trip — manage sharing" : "Share trip",
                      disabled: syncing,
                      onClick: () => void handleShareClick(),
                      style: trip.cloudId ? heroSharedBtnStyle : heroOverlayGlassStyle,
                      className: "touch-target-44 inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-50",
                      children: syncing ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { size: 15, strokeWidth: 2.2, className: "animate-spin" }) : trip.cloudId ? /* @__PURE__ */ jsxRuntimeExports.jsx(Cloud, { size: 16, strokeWidth: 2.1 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 15, strokeWidth: 2.1 })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      "aria-label": "Open trip map",
                      title: "View Map",
                      onClick: () => navigate(`/map?tripId=${trip.id}`),
                      style: heroOverlayGlassStyle,
                      className: "touch-target-44 inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Map$1, { size: 15, strokeWidth: 2.1 })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      "aria-label": "Activity and comments",
                      title: trip.cloudId ? "Activity and comments" : "Share trip to enable activity & comments",
                      onClick: () => {
                        if (trip.cloudId) {
                          setActivitySheetOpen(true);
                        } else {
                          setToastMessage("Share this trip to unlock live activity & comments.");
                        }
                      },
                      style: heroOverlayGlassStyle,
                      className: [
                        "touch-target-44 relative inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer",
                        trip.cloudId ? "" : "opacity-80"
                      ].join(" "),
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcwClock, { size: 15, strokeWidth: 2.1 }),
                        trip.cloudId && getThreadCommentStats(
                          tripComments,
                          trip.cloudId,
                          "trip",
                          trip.cloudId,
                          user == null ? void 0 : user.uid
                        ).hasUnread && /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "span",
                          {
                            "aria-label": "Unread comments",
                            className: "absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[var(--danger)] ring-2 ring-[var(--elevated)]"
                          }
                        )
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap pt-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL01Button,
                  {
                    variant: "glass",
                    size: "sm",
                    startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(WalletCards, { size: 16, strokeWidth: 2 }),
                    onClick: () => setWalletOpen(true),
                    style: heroOverlayGlassStyle,
                    children: "Wallet"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL01Button,
                  {
                    variant: "glass",
                    size: "sm",
                    startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { size: 16, strokeWidth: 2 }),
                    onClick: () => setRecapOpen(true),
                    style: heroOverlayGlassStyle,
                    children: "Recap"
                  }
                ),
                canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL01Button,
                  {
                    variant: "tinted",
                    size: "sm",
                    startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16, strokeWidth: 2 }),
                    onClick: handleOpenAdd,
                    className: hero.imageUrl && heroTextTone !== "dark" ? "!bg-[var(--accent)] !text-[var(--on-accent)] !shadow-sm" : void 0,
                    children: "Add Place"
                  }
                )
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "p-4 border-t border-[var(--divider)]",
              style: { background: "var(--elevated)" },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                TripSummaryCard,
                {
                  trip,
                  places,
                  expenses,
                  checklistItems,
                  hideBudget: !canViewBudget,
                  activeSection: section,
                  onNavigateBudget: () => navigate(`/budget?tripId=${trip.id}`),
                  onSwitchSection: handleStatSwitchSection
                }
              )
            }
          )
        ] }),
        section === "itinerary" && itineraryContent,
        section === "checklist" && /* @__PURE__ */ jsxRuntimeExports.jsx(TripChecklistSection, { tripId: numericTripId, readOnly: !canEdit }),
        section === "notes" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          TripNotesDocsSection,
          {
            trip,
            readOnly: !canEdit,
            onUpdateTrip: updateTrip,
            onOpenWallet: () => setWalletOpen(true),
            onNotify: (msg) => setToastMessage(msg)
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "min-w-0 grid grid-cols-1 min-[700px]:grid-cols-2 min-[900px]:flex min-[900px]:flex-col gap-5 min-[900px]:sticky min-[900px]:top-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-[700px]:col-span-2 min-[900px]:col-span-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          TripCollabSidePane,
          {
            trip,
            role,
            canEdit,
            profiles: memberProfiles,
            activeUids,
            syncing,
            onShare: () => void handleShareClick(),
            onManageMembers: () => navigateWithTransition(
              () => reactDomExports.flushSync(() => navigate(`/trips/${trip.id}/members`)),
              false
            ),
            onNotify: (msg) => setToastMessage(msg)
          }
        ) }),
        section !== "checklist" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          TripChecklistSection,
          {
            tripId: numericTripId,
            compact: true,
            readOnly: !canEdit
          }
        ) }),
        section !== "notes" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          TripNotesDocsSection,
          {
            trip,
            compact: true,
            readOnly: !canEdit,
            onUpdateTrip: updateTrip,
            onOpenWallet: () => setWalletOpen(true),
            onNotify: (msg) => setToastMessage(msg)
          }
        ) })
      ] })
    ] }),
    canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: [
          "fixed bottom-[calc(88px+env(safe-area-inset-bottom))] right-[max(16px,env(safe-area-inset-right))] min-[700px]:bottom-[max(28px,env(safe-area-inset-bottom))] min-[700px]:right-[max(28px,env(safe-area-inset-right))] z-30",
          section !== "itinerary" ? "hidden min-[700px]:block" : ""
        ].join(" "),
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL08Fab,
          {
            "aria-label": "Add Place",
            title: "Add Place",
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 24, strokeWidth: 2 }),
            onClick: handleOpenAdd
          }
        )
      }
    ),
    canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(
      PlaceFormDialog,
      {
        open: dialogOpen,
        tripId: numericTripId,
        tripStartDate: trip.startDate,
        tripCurrency: defaultCurrency,
        tripExchangeRates: getEffectiveExchangeRatesForTarget(trip, defaultCurrency),
        totalDays,
        defaultDay: activeDay,
        nextOrder: dayPlaces.length,
        initialPlace: editingPlace,
        initialExpense: (editingPlace == null ? void 0 : editingPlace.id) !== void 0 ? expenseByPlaceId.get(editingPlace.id) : void 0,
        destinationHint: trip.destination,
        onClose: () => setDialogOpen(false),
        onSave: handleSavePlace
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: shareSignInOpen,
        onClose: () => setShareSignInOpen(false),
        title: "Sign in to Share Trip",
        subtitle: "Upload this local trip to Firestore so you can collaborate and sync across devices.",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              onClick: () => setShareSignInOpen(false),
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
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: trip.name }),
          " is currently stored only on this device. Sign in with Google to upload it to cloud sync."
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ShareTripDialog,
      {
        open: shareDialogOpen,
        trip,
        onClose: () => setShareDialogOpen(false),
        onNotify: (msg) => setToastMessage(msg)
      }
    ),
    trip.cloudId && /* @__PURE__ */ jsxRuntimeExports.jsx(
      TripActivitySheet,
      {
        open: activitySheetOpen,
        trip,
        role,
        canEdit,
        onClose: () => setActivitySheetOpen(false),
        onNotify: (msg) => setToastMessage(msg)
      }
    ),
    trip.cloudId && /* @__PURE__ */ jsxRuntimeExports.jsx(
      CommentThreadSheet,
      {
        open: Boolean(activeCommentTarget),
        trip,
        target: activeCommentTarget,
        canEdit,
        onClose: () => setActiveCommentTarget(null),
        onNotify: (msg) => setToastMessage(msg)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      TripWalletDialog,
      {
        open: walletOpen,
        trip,
        places,
        canEdit,
        onClose: () => setWalletOpen(false),
        onOpenNotesDocs: () => setSection("notes"),
        onNotify: (msg) => setToastMessage(msg)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      TripRecapDialog,
      {
        open: recapOpen,
        trip,
        places,
        expenses,
        checklistItems,
        hideBudget: !canViewBudget,
        timeZoneLabel: timeZoneInfo == null ? void 0 : timeZoneInfo.compactLabel,
        onClose: () => setRecapOpen(false),
        onNotify: (msg) => setToastMessage(msg)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(toastMessage),
        autoHideDuration: 3e3,
        onClose: () => setToastMessage(null),
        message: toastMessage ?? ""
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(deletedPlaceSnapshot),
        onClose: () => setDeletedPlaceSnapshot(null),
        autoHideDuration: 5e3,
        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 18, strokeWidth: 2 }),
        message: deletedPlaceSnapshot ? `Removed "${deletedPlaceSnapshot.place.name}"` : "",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "tinted",
            size: "sm",
            onClick: () => void handleUndoDeletePlace(),
            children: "Undo"
          }
        )
      }
    )
  ] });
};
export {
  TripDetailPage
};
