import { c as createLucideIcon, a2 as getCommentLastReadAt, u as useAuth, $ as useTripComments, a1 as useCommentActions, r as reactExports, a3 as markCommentThreadRead, l as isTripOwner, n as jsxRuntimeExports, Y as EL15GlassDialog, a4 as EL14IconTile, a5 as MessageSquare, a6 as formatRelativeTime, T as Trash, O as EL03Input, H as EL01Button, bu as useIsGoogleMapsConfigured, N as Search, b6 as useMapsLibrary, aF as LoaderCircle, G as GlassMenuPortal, M as MapPin, bv as isQuotaError, bw as notifyGoogleMapsQuotaExceeded, bx as convertToTripCurrency, bd as getExpenseCategoryMeta, be as GlassCurrencyField, p as formatCurrency } from "./index-D2h1O0-s.js";
import { u as useMemberProfiles } from "./useMemberProfiles-rHBPY2Nn.js";
import { a as MemberAvatar } from "./MemberAvatarStack-v56ZaBSN.js";
import { E as EL04Segmented } from "./GlassSegmentedControl-CMETggkm.js";
import { G as GlassSelect } from "./GlassSelect-DcZDE-os.js";
import { j as getISODateForTripDay, g as getCategoryMeta, q as PLACE_CATEGORIES, b as getCategoryLucideIcon, s as supportsPlaceStatus, P as PLACE_STATUS_OPTIONS, c as getPlaceStatusLucideIcon, d as getDateForTripDay, m as mapPlaceCategoryToExpenseCategory } from "./placeCategories-CaycM6w6.js";
const __iconData$4 = {
  name: "arrow-left-right",
  size: 24,
  node: [
    ["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }],
    ["path", { d: "M4 7h16", key: "6tx8e3" }],
    ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }],
    ["path", { d: "M20 17H4", key: "h6l3hr" }]
  ]
};
__iconData$4.node;
const ArrowLeftRight = createLucideIcon(__iconData$4);
const __iconData$3 = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
};
__iconData$3.node;
const ArrowRight = createLucideIcon(__iconData$3);
const __iconData$2 = {
  name: "plane-landing",
  size: 24,
  node: [
    ["path", { d: "M2 22h20", key: "272qi7" }],
    [
      "path",
      {
        d: "M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38",
        key: "quy1eh"
      }
    ]
  ]
};
__iconData$2.node;
const PlaneLanding = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "plane-takeoff",
  size: 24,
  node: [
    ["path", { d: "M2 22h20", key: "272qi7" }],
    [
      "path",
      {
        d: "M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.4 2.4 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z",
        key: "hs6snp"
      }
    ]
  ]
};
__iconData$1.node;
const PlaneTakeoff = createLucideIcon(__iconData$1);
const __iconData = {
  name: "send",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z",
        key: "16rpl6"
      }
    ],
    ["path", { d: "M20.7 3.3 9.34 14.66", key: "zlf921" }]
  ]
};
__iconData.node;
const Send = createLucideIcon(__iconData);
function getThreadCommentStats(comments, cloudTripId, targetType, targetId, currentUid) {
  if (!targetId) return { count: 0, hasUnread: false };
  const thread = comments.filter(
    (c) => !c.deleted && c.targetType === targetType && c.targetId === targetId
  );
  if (thread.length === 0) return { count: 0, hasUnread: false };
  if (!cloudTripId) return { count: thread.length, hasUnread: false };
  const lastReadAt = getCommentLastReadAt(cloudTripId, targetType, targetId);
  const hasUnread = thread.some(
    (c) => c.authorId !== currentUid && c.createdAt > lastReadAt
  );
  return { count: thread.length, hasUnread };
}
const CommentThreadSheet = ({
  open,
  trip,
  target,
  canEdit,
  onClose,
  onNotify
}) => {
  const { user } = useAuth();
  const comments = useTripComments(trip == null ? void 0 : trip.id);
  const { addComment, deleteComment } = useCommentActions(trip);
  const [draft, setDraft] = reactExports.useState("");
  const [sending, setSending] = reactExports.useState(false);
  const [deletingId, setDeletingId] = reactExports.useState(null);
  const [nowMs, setNowMs] = reactExports.useState(() => Date.now());
  reactExports.useEffect(() => {
    if (!open) {
      setDraft("");
      return;
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 3e4);
    return () => window.clearInterval(timer);
  }, [open]);
  const threadComments = reactExports.useMemo(() => {
    if (!target) return [];
    return comments.filter(
      (c) => !c.deleted && c.targetType === target.targetType && c.targetId === target.targetId
    );
  }, [comments, target]);
  const authorUids = reactExports.useMemo(
    () => Array.from(new Set(threadComments.map((c) => c.authorId).filter(Boolean))),
    [threadComments]
  );
  const profiles = useMemberProfiles(authorUids);
  reactExports.useEffect(() => {
    if (!open || !(trip == null ? void 0 : trip.cloudId) || !(target == null ? void 0 : target.targetId)) return;
    const latestCreatedAt = threadComments.reduce(
      (max, c) => c.createdAt > max ? c.createdAt : max,
      0
    );
    markCommentThreadRead(
      trip.cloudId,
      target.targetType,
      target.targetId,
      Math.max(Date.now(), latestCreatedAt + 1)
    );
  }, [open, trip == null ? void 0 : trip.cloudId, target == null ? void 0 : target.targetType, target == null ? void 0 : target.targetId, threadComments]);
  const owner = Boolean(trip && isTripOwner(trip, user == null ? void 0 : user.uid));
  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !canEdit || !target || sending) return;
    setSending(true);
    try {
      await addComment(target.targetType, target.targetId, trimmed, target.title);
      setDraft("");
      if (trip == null ? void 0 : trip.cloudId) {
        markCommentThreadRead(
          trip.cloudId,
          target.targetType,
          target.targetId,
          Date.now() + 1
        );
      }
    } catch {
      onNotify == null ? void 0 : onNotify("Could not post comment. Please try again.");
    } finally {
      setSending(false);
    }
  };
  const handleDelete = async (comment) => {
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
      open: open && Boolean(target),
      onClose,
      maxWidth: 480,
      headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: 18, strokeWidth: 2 }) }),
      title: (target == null ? void 0 : target.title) ?? "Comments",
      subtitle: (target == null ? void 0 : target.subtitle) ?? `${threadComments.length} ${threadComments.length === 1 ? "comment" : "comments"}`,
      footer: canEdit ? /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: (e) => void handleSubmit(e), className: "flex items-center gap-2 w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL03Input,
          {
            placeholder: "Write a comment...",
            "aria-label": "Write a comment",
            maxLength: 1e3,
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
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption", children: "View only — editors and owners can post comments" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "glass", size: "sm", onClick: onClose, children: "Close" })
      ] }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-1 flex flex-col gap-2.5", children: threadComments.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-8 text-center flex flex-col items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: 20, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "label text-[var(--ct)]", children: "No comments yet" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[260px]", children: canEdit ? "Leave a quick note or question for your travel companions." : "Comments added by editors will appear here." })
      ] }) : threadComments.map((comment, idx) => {
        const profile = profiles[comment.authorId];
        const isMe = comment.authorId === (user == null ? void 0 : user.uid);
        const authorName = (profile == null ? void 0 : profile.displayName) || comment.authorName || (isMe ? "You" : "Collaborator");
        const photoURL = isMe ? (profile == null ? void 0 : profile.photoURL) || (user == null ? void 0 : user.photoURL) || comment.authorPhoto : (profile == null ? void 0 : profile.photoURL) || comment.authorPhoto;
        const canDelete = canEdit && (isMe || owner);
        const rowKey = comment.cloudId ?? comment.id ?? idx;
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
                  size: 30,
                  ringColor: "var(--dialog)"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-bold text-[var(--ct)] truncate", children: authorName }),
                    isMe && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-[var(--ct2)] shrink-0", children: "(You)" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 shrink-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium text-[var(--ct2)] tabular-nums", children: formatRelativeTime(comment.createdAt, nowMs) }),
                    canDelete && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        disabled: deletingId === String(rowKey),
                        onClick: () => void handleDelete(comment),
                        "aria-label": "Delete comment",
                        className: "touch-target-44 inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--ct2)] hover:text-[var(--danger)] hover:bg-[var(--field)] transition-colors cursor-pointer disabled:opacity-50",
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 12.5, strokeWidth: 2 })
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "selectable mt-1 text-[13px] text-[var(--ct)] whitespace-pre-wrap break-words leading-relaxed", children: comment.text })
              ] })
            ]
          },
          rowKey
        );
      }) })
    }
  );
};
const CommentTriggerButton = ({
  count,
  hasUnread,
  onClick,
  ariaLabel = "Open comments",
  compact = false,
  className = ""
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "button",
    {
      type: "button",
      onClick: (e) => {
        e.stopPropagation();
        onClick(e);
      },
      onPointerDown: (e) => e.stopPropagation(),
      onKeyDown: (e) => e.stopPropagation(),
      "aria-label": hasUnread ? `${ariaLabel} (${count} comments, unread)` : `${ariaLabel} (${count} comments)`,
      title: count > 0 ? `${count} ${count === 1 ? "comment" : "comments"}` : "Add comment",
      className: [
        "touch-target-44 relative inline-flex items-center justify-center gap-1 rounded-[var(--r-pill)] transition-colors cursor-pointer shrink-0",
        compact ? "min-h-[30px] min-w-[30px] px-2 text-[11px]" : "min-h-[32px] min-w-[32px] px-2.5 text-[11.5px]",
        hasUnread ? "bg-[var(--surface)] text-[var(--accent)] font-bold" : count > 0 ? "glass g-sec text-[var(--ct)] font-semibold hover:bg-[var(--surface)]" : "text-[var(--ct2)] hover:text-[var(--ct)] hover:bg-[var(--surface)] font-semibold",
        className
      ].filter(Boolean).join(" "),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: compact ? 13 : 14, strokeWidth: 2 }),
        count > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: count }),
        hasUnread && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            "aria-hidden": "true",
            className: "absolute top-0.5 right-0.5 w-2 h-2 rounded-full ring-2 ring-[var(--elevated)]",
            style: { backgroundColor: "var(--accent)" }
          }
        )
      ]
    }
  );
};
const GooglePlacesAutocompleteField = ({
  open,
  label,
  ariaLabel,
  compact = false,
  placeholder,
  value,
  initialName,
  destinationHint,
  onInputChange,
  onSelectPlace,
  onResolvingChange
}) => {
  const placesLib = useMapsLibrary("places");
  const sessionTokenRef = reactExports.useRef(null);
  const lastSelectedTextRef = reactExports.useRef("");
  const requestSeqRef = reactExports.useRef(0);
  const containerRef = reactExports.useRef(null);
  const [options, setOptions] = reactExports.useState([]);
  const [searching, setSearching] = reactExports.useState(false);
  const [dropdownOpen, setDropdownOpen] = reactExports.useState(false);
  const resetSession = () => {
    sessionTokenRef.current = null;
    setOptions([]);
  };
  reactExports.useEffect(() => {
    if (!open) {
      resetSession();
      lastSelectedTextRef.current = "";
      setSearching(false);
      setDropdownOpen(false);
    }
  }, [open]);
  reactExports.useEffect(() => {
    const trimmed = value.trim();
    if (!open || !placesLib || trimmed.length < 3 || initialName && trimmed === initialName.trim() || lastSelectedTextRef.current && trimmed === lastSelectedTextRef.current) {
      setOptions([]);
      setSearching(false);
      return;
    }
    const seq = ++requestSeqRef.current;
    const timer = window.setTimeout(async () => {
      var _a, _b, _c, _d;
      setSearching(true);
      try {
        const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new AutocompleteSessionToken();
        }
        const queryWithContext = destinationHint && !trimmed.toLowerCase().includes(destinationHint.toLowerCase()) ? `${trimmed}, ${destinationHint}` : trimmed;
        const response = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: queryWithContext,
          sessionToken: sessionTokenRef.current
        });
        if (seq !== requestSeqRef.current) return;
        const mapped = [];
        for (const item of response.suggestions ?? []) {
          const pred = item.placePrediction;
          if (!pred) continue;
          const fullText = ((_a = pred.text) == null ? void 0 : _a.text) ?? "";
          const mainText = ((_b = pred.mainText) == null ? void 0 : _b.text) || ((_c = fullText.split(",")[0]) == null ? void 0 : _c.trim()) || fullText;
          const secondaryText = ((_d = pred.secondaryText) == null ? void 0 : _d.text) ?? "";
          mapped.push({
            placeId: pred.placeId,
            mainText,
            secondaryText,
            fullText,
            prediction: pred
          });
        }
        const sliced = mapped.slice(0, 6);
        setOptions(sliced);
        if (sliced.length > 0) {
          setDropdownOpen(true);
        }
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        if (isQuotaError(err)) {
          notifyGoogleMapsQuotaExceeded();
        }
        setOptions([]);
      } finally {
        if (seq === requestSeqRef.current) {
          setSearching(false);
        }
      }
    }, 450);
    return () => {
      window.clearTimeout(timer);
    };
  }, [value, open, placesLib, initialName, destinationHint]);
  const handleOptionSelect = async (option) => {
    var _a, _b, _c, _d;
    lastSelectedTextRef.current = option.mainText;
    onInputChange(option.mainText);
    setDropdownOpen(false);
    onResolvingChange == null ? void 0 : onResolvingChange(true);
    try {
      const place = option.prediction.toPlace();
      await place.fetchFields({
        fields: ["displayName", "formattedAddress", "location"]
      });
      const resolvedName = ((_a = place.displayName) == null ? void 0 : _a.trim()) || option.mainText;
      const resolvedAddress = ((_b = place.formattedAddress) == null ? void 0 : _b.trim()) || option.fullText || option.secondaryText;
      const resolvedLat = ((_c = place.location) == null ? void 0 : _c.lat()) ?? 0;
      const resolvedLng = ((_d = place.location) == null ? void 0 : _d.lng()) ?? 0;
      lastSelectedTextRef.current = resolvedName;
      onInputChange(resolvedName);
      onSelectPlace({
        name: resolvedName,
        address: resolvedAddress,
        lat: resolvedLat,
        lng: resolvedLng
      });
    } catch (err) {
      if (isQuotaError(err)) {
        notifyGoogleMapsQuotaExceeded();
      }
      onSelectPlace({
        name: option.mainText,
        address: option.fullText || option.secondaryText,
        lat: 0,
        lng: 0
      });
    } finally {
      resetSession();
      onResolvingChange == null ? void 0 : onResolvingChange(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: containerRef, className: "relative", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL03Input,
      {
        label,
        "aria-label": ariaLabel || label || placeholder,
        compact,
        placeholder,
        value,
        required: true,
        onFocus: () => {
          if (options.length > 0) setDropdownOpen(true);
        },
        onChange: (e) => {
          lastSelectedTextRef.current = "";
          onInputChange(e.target.value);
        },
        leadingIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { size: 17, strokeWidth: 2 }),
        trailingElement: searching ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          LoaderCircle,
          {
            size: 17,
            strokeWidth: 2,
            className: "animate-spin text-[var(--accent)]"
          }
        ) : void 0
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      GlassMenuPortal,
      {
        open: dropdownOpen && options.length > 0,
        anchorRef: containerRef,
        onClose: () => setDropdownOpen(false),
        align: "stretch",
        maxHeight: 210,
        role: "listbox",
        ariaLabel: "Place suggestions",
        children: options.map((option) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            role: "option",
            "aria-selected": false,
            onMouseDown: (e) => {
              e.preventDefault();
              void handleOptionSelect(option);
            },
            className: "!h-auto !min-h-[44px] !items-start w-full !py-2 text-left hover:bg-[var(--surface)] transition-colors cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                MapPin,
                {
                  size: 14,
                  strokeWidth: 2,
                  className: "text-[var(--accent)] shrink-0 mt-0.5"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13px] font-bold text-[var(--ct)] truncate", children: option.mainText }),
                option.secondaryText && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption line-clamp-2 leading-snug", children: option.secondaryText })
              ] })
            ]
          },
          option.placeId
        ))
      }
    )
  ] });
};
const PlaceSearchAutocomplete = (props) => {
  const isMapsConfigured = useIsGoogleMapsConfigured();
  if (!isMapsConfigured) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL03Input,
      {
        label: props.label,
        "aria-label": props.ariaLabel || props.label || props.placeholder,
        compact: props.compact,
        placeholder: props.placeholder,
        value: props.value,
        onChange: (e) => props.onInputChange(e.target.value),
        required: true,
        leadingIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { size: 17, strokeWidth: 2 })
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(GooglePlacesAutocompleteField, { ...props });
};
const FLIGHT_LEG_OPTIONS = [
  {
    value: "departure",
    label: "Departure",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaneTakeoff, { size: 14, strokeWidth: 2 })
  },
  {
    value: "arrival",
    label: "Arrival",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaneLanding, { size: 14, strokeWidth: 2 })
  },
  {
    value: "connecting",
    label: "Connecting",
    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeftRight, { size: 14, strokeWidth: 2 })
  }
];
const PlaceFormDialog = ({
  open,
  tripId,
  tripStartDate,
  tripCurrency,
  tripExchangeRates,
  totalDays,
  defaultDay,
  nextOrder,
  initialPlace,
  initialExpense,
  destinationHint,
  onClose,
  onSave
}) => {
  var _a;
  const [category, setCategory] = reactExports.useState("sightseeing");
  const [status, setStatus] = reactExports.useState("plan");
  const [day, setDay] = reactExports.useState(defaultDay);
  const [time, setTime] = reactExports.useState("");
  const [notes, setNotes] = reactExports.useState("");
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [resolvingPlace, setResolvingPlace] = reactExports.useState(false);
  const [name, setName] = reactExports.useState("");
  const [lat, setLat] = reactExports.useState(0);
  const [lng, setLng] = reactExports.useState(0);
  const [flightDirection, setFlightDirection] = reactExports.useState("departure");
  const [airline, setAirline] = reactExports.useState("");
  const [flightNumber, setFlightNumber] = reactExports.useState("");
  const [flightFrom, setFlightFrom] = reactExports.useState("");
  const [flightTo, setFlightTo] = reactExports.useState("");
  const [departureTime, setDepartureTime] = reactExports.useState("");
  const [arrivalTime, setArrivalTime] = reactExports.useState("");
  const [pnr, setPnr] = reactExports.useState("");
  const [bookingCode, setBookingCode] = reactExports.useState("");
  const [terminal, setTerminal] = reactExports.useState("");
  const [gate, setGate] = reactExports.useState("");
  const [hotelName, setHotelName] = reactExports.useState("");
  const [checkInDate, setCheckInDate] = reactExports.useState("");
  const [checkInTime, setCheckInTime] = reactExports.useState("15:00");
  const [checkOutDate, setCheckOutDate] = reactExports.useState("");
  const [checkOutTime, setCheckOutTime] = reactExports.useState("11:00");
  const [transitFrom, setTransitFrom] = reactExports.useState("");
  const [transitTo, setTransitTo] = reactExports.useState("");
  const [transitMode, setTransitMode] = reactExports.useState("");
  const [expenseAmount, setExpenseAmount] = reactExports.useState("");
  const [expenseCurrency, setExpenseCurrency] = reactExports.useState(tripCurrency);
  const [submitting, setSubmitting] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!open) return;
    setResolvingPlace(false);
    if (initialPlace) {
      setCategory(initialPlace.category);
      setStatus(initialPlace.status ?? "plan");
      setDay(initialPlace.day);
      setTime(initialPlace.time ?? "");
      setNotes(initialPlace.notes ?? "");
      setName(initialPlace.name);
      setSearchQuery(initialPlace.name);
      setLat(initialPlace.lat);
      setLng(initialPlace.lng);
      const f = initialPlace.flightDetails;
      setFlightDirection((f == null ? void 0 : f.direction) ?? "departure");
      setAirline((f == null ? void 0 : f.airline) ?? "");
      setFlightNumber((f == null ? void 0 : f.flightNumber) ?? "");
      setFlightFrom((f == null ? void 0 : f.from) ?? "");
      setFlightTo((f == null ? void 0 : f.to) ?? "");
      setDepartureTime((f == null ? void 0 : f.departureTime) ?? initialPlace.time ?? "");
      setArrivalTime((f == null ? void 0 : f.arrivalTime) ?? "");
      setPnr((f == null ? void 0 : f.pnr) ?? "");
      setBookingCode((f == null ? void 0 : f.bookingCode) ?? "");
      setTerminal((f == null ? void 0 : f.terminal) ?? "");
      setGate((f == null ? void 0 : f.gate) ?? "");
      const l = initialPlace.lodgingDetails;
      setHotelName((l == null ? void 0 : l.hotelName) ?? (initialPlace.category === "lodging" ? initialPlace.name : ""));
      setSearchQuery(
        initialPlace.category === "lodging" ? (l == null ? void 0 : l.hotelName) ?? initialPlace.name : initialPlace.name
      );
      setCheckInDate(
        (l == null ? void 0 : l.checkInDate) ?? getISODateForTripDay(tripStartDate, initialPlace.day)
      );
      setCheckInTime((l == null ? void 0 : l.checkInTime) ?? initialPlace.time ?? "15:00");
      setCheckOutDate(
        (l == null ? void 0 : l.checkOutDate) ?? getISODateForTripDay(
          tripStartDate,
          Math.min(totalDays, Math.max(1, initialPlace.day) + 1)
        )
      );
      setCheckOutTime((l == null ? void 0 : l.checkOutTime) ?? "11:00");
      const t = initialPlace.transitDetails;
      setTransitFrom((t == null ? void 0 : t.from) ?? "");
      setTransitTo((t == null ? void 0 : t.to) ?? "");
      setTransitMode((t == null ? void 0 : t.mode) ?? "");
      if (initialExpense && initialExpense.amount > 0) {
        setExpenseAmount(String(initialExpense.amount));
        setExpenseCurrency(initialExpense.currency);
      } else {
        setExpenseAmount("");
        setExpenseCurrency(tripCurrency);
      }
    } else {
      setCategory("sightseeing");
      setStatus("plan");
      setDay(defaultDay);
      setTime("");
      setNotes("");
      setName("");
      setSearchQuery("");
      setLat(0);
      setLng(0);
      setFlightDirection("departure");
      setAirline("");
      setFlightNumber("");
      setFlightFrom("");
      setFlightTo("");
      setDepartureTime("");
      setArrivalTime("");
      setPnr("");
      setBookingCode("");
      setTerminal("");
      setGate("");
      setHotelName("");
      setCheckInDate(getISODateForTripDay(tripStartDate, defaultDay));
      setCheckInTime("15:00");
      setCheckOutDate(
        getISODateForTripDay(
          tripStartDate,
          Math.min(totalDays, Math.max(1, defaultDay) + 1)
        )
      );
      setCheckOutTime("11:00");
      setTransitFrom("");
      setTransitTo("");
      setTransitMode("");
      setExpenseAmount("");
      setExpenseCurrency(tripCurrency);
    }
  }, [open, initialPlace, initialExpense, defaultDay, tripCurrency, tripStartDate, totalDays]);
  const normalizedExpenseCurrency = expenseCurrency.trim().toUpperCase() || tripCurrency;
  const trimmedExpense = expenseAmount.trim();
  const parsedExpense = trimmedExpense === "" ? 0 : Number(trimmedExpense);
  const expenseRequired = category === "flights";
  const expenseValid = expenseCurrency.trim().length > 0 && (expenseRequired ? Number.isFinite(parsedExpense) && parsedExpense > 0 && parsedExpense <= 1e9 : trimmedExpense === "" || Number.isFinite(parsedExpense) && parsedExpense >= 0 && parsedExpense <= 1e9);
  const isForeignExpense = normalizedExpenseCurrency !== tripCurrency;
  const hasConfiguredRate = Boolean(tripExchangeRates == null ? void 0 : tripExchangeRates[normalizedExpenseCurrency]);
  const convertedExpense = parsedExpense > 0 ? convertToTripCurrency(parsedExpense, normalizedExpenseCurrency, {
    currency: tripCurrency,
    exchangeRates: tripExchangeRates
  }) : 0;
  const mergedExpenseMeta = getExpenseCategoryMeta(
    mapPlaceCategoryToExpenseCategory(category)
  );
  const isFlightValid = airline.trim().length > 0 && flightNumber.trim().length > 0 && flightFrom.trim().length > 0 && flightTo.trim().length > 0 && departureTime.trim().length > 0 && arrivalTime.trim().length > 0 && expenseValid;
  const lodgingDatesInvalid = Boolean(
    checkInDate && checkOutDate && checkOutDate < checkInDate
  );
  const isLodgingValid = hotelName.trim().length > 0 && checkInDate.trim().length > 0 && checkOutDate.trim().length > 0 && !lodgingDatesInvalid && expenseValid;
  const isTransitValid = transitFrom.trim().length > 0 && transitTo.trim().length > 0 && expenseValid;
  const isDefaultValid = name.trim().length > 0 && expenseValid;
  const isFormValid = category === "flights" ? isFlightValid : category === "lodging" ? isLodgingValid : category === "transit" ? isTransitValid : isDefaultValid;
  const handleSelectCategory = (nextCategory) => {
    if (nextCategory === category) return;
    if (nextCategory === "lodging") {
      const nextHotel = hotelName || name;
      if (!hotelName && name) setHotelName(name);
      setSearchQuery(nextHotel);
    } else if (nextCategory !== "flights" && nextCategory !== "transit") {
      const nextName = name || hotelName;
      if (!name && hotelName) setName(hotelName);
      setSearchQuery(nextName);
    }
    setCategory(nextCategory);
  };
  const handleSelectGooglePlace = (selection) => {
    if (category === "lodging") {
      setHotelName(selection.name);
    } else {
      setName(selection.name);
    }
    setSearchQuery(selection.name);
    setLat(selection.lat);
    setLng(selection.lng);
    if (!notes && selection.address && selection.address !== selection.name) {
      setNotes(selection.address);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid || submitting) return;
    setSubmitting(true);
    try {
      const expensePayload = parsedExpense > 0 ? { amount: parsedExpense, currency: normalizedExpenseCurrency } : null;
      let resolvedName = name.trim();
      let resolvedTime = time.trim() || void 0;
      let flightDetails;
      let lodgingDetails;
      let transitDetails;
      let resolvedLat = lat;
      let resolvedLng = lng;
      if (category === "flights") {
        const cleanAirline = airline.trim();
        const cleanFlightNo = flightNumber.trim().toUpperCase();
        const cleanFrom = flightFrom.trim();
        const cleanTo = flightTo.trim();
        resolvedName = `${cleanAirline} ${cleanFlightNo} (${cleanFrom} → ${cleanTo})`;
        resolvedTime = departureTime.trim() || void 0;
        resolvedLat = 0;
        resolvedLng = 0;
        flightDetails = {
          airline: cleanAirline,
          flightNumber: cleanFlightNo,
          from: cleanFrom,
          to: cleanTo,
          departureTime: departureTime.trim(),
          arrivalTime: arrivalTime.trim(),
          direction: flightDirection,
          pnr: pnr.trim() || void 0,
          bookingCode: bookingCode.trim() || void 0,
          terminal: terminal.trim() || void 0,
          gate: gate.trim() || void 0
        };
      } else if (category === "lodging") {
        resolvedName = hotelName.trim();
        resolvedTime = checkInTime.trim() || void 0;
        lodgingDetails = {
          hotelName: hotelName.trim(),
          checkInDate: checkInDate.trim(),
          checkInTime: checkInTime.trim(),
          checkOutDate: checkOutDate.trim(),
          checkOutTime: checkOutTime.trim()
        };
      } else if (category === "transit") {
        const cleanFrom = transitFrom.trim();
        const cleanTo = transitTo.trim();
        resolvedName = `${cleanFrom} → ${cleanTo}`;
        resolvedLat = 0;
        resolvedLng = 0;
        transitDetails = {
          from: cleanFrom,
          to: cleanTo,
          mode: transitMode.trim() || void 0
        };
      }
      await onSave(
        {
          tripId,
          day,
          order: initialPlace && initialPlace.day === day ? initialPlace.order : nextOrder,
          name: resolvedName,
          lat: resolvedLat,
          lng: resolvedLng,
          time: resolvedTime,
          category,
          status: supportsPlaceStatus(category) ? status : void 0,
          notes: notes.trim() || void 0,
          flightDetails,
          lodgingDetails,
          transitDetails
        },
        initialPlace == null ? void 0 : initialPlace.id,
        expensePayload
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };
  const formId = "place-form-dialog";
  const activeCatMeta = getCategoryMeta(category);
  const renderDaySelect = (ariaLabelText = "Day") => /* @__PURE__ */ jsxRuntimeExports.jsx(
    GlassSelect,
    {
      variant: "field",
      compact: true,
      id: "place-day-select",
      ariaLabel: ariaLabelText,
      value: String(day),
      onChange: (nextVal) => setDay(Number(nextVal)),
      options: [
        { value: "0", label: "Saved Ideas (Unscheduled)" },
        ...Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => ({
          value: String(d),
          label: `Day ${d} · ${getDateForTripDay(tripStartDate, d)}`
        }))
      ],
      menuMaxWidth: 280
    }
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    EL15GlassDialog,
    {
      open,
      onClose,
      compact: true,
      maxWidth: 500,
      headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: activeCatMeta.color, fgColor: "#FFFFFF", children: getCategoryLucideIcon(category, 17) }),
      title: initialPlace ? "Edit Stop" : "Add Place to Itinerary",
      subtitle: initialPlace ? `${activeCatMeta.label} · Day ${initialPlace.day === 0 ? "Ideas" : initialPlace.day}` : `${activeCatMeta.label} · ${tripCurrency}`,
      footer: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5 w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "glass", fullWidth: true, onClick: onClose, children: "Cancel" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "primary",
            type: "submit",
            form: formId,
            fullWidth: true,
            disabled: !isFormValid || resolvingPlace,
            loading: submitting,
            children: initialPlace ? "Save Stop" : "Add Stop"
          }
        )
      ] }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { id: formId, onSubmit: handleSubmit, className: "flex flex-col gap-2.5 py-0.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide px-1", children: "Category" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: PLACE_CATEGORIES.map((cat) => {
            const selected = category === cat.value;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => handleSelectCategory(cat.value),
                "aria-pressed": selected,
                style: selected ? {
                  backgroundColor: cat.color,
                  color: "#FFFFFF"
                } : void 0,
                className: [
                  "chip gap-1.5 transition-transform duration-150 cursor-pointer active:scale-[0.97]",
                  selected ? "border border-solid border-transparent" : "border border-solid border-[var(--field-border)] bg-[var(--field)] text-[var(--ct)] hover:bg-[var(--variant)]"
                ].filter(Boolean).join(" "),
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "inline-flex items-center shrink-0",
                      style: { color: selected ? "#FFFFFF" : cat.color },
                      children: getCategoryLucideIcon(cat.value, 13)
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: cat.label })
                ]
              },
              cat.value
            );
          }) })
        ] }),
        category === "flights" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL04Segmented,
            {
              compact: true,
              options: FLIGHT_LEG_OPTIONS,
              value: flightDirection,
              onChange: setFlightDirection,
              fullWidth: true,
              ariaLabel: "Flight leg"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[minmax(0,1fr)_126px] gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "Airline",
                placeholder: "Airline *",
                value: airline,
                onChange: (e) => setAirline(e.target.value),
                required: true
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "Flight Number",
                placeholder: "Flight # *",
                value: flightNumber,
                onChange: (e) => setFlightNumber(e.target.value),
                required: true
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "From airport",
                placeholder: "From (e.g. SIN) *",
                value: flightFrom,
                onChange: (e) => setFlightFrom(e.target.value),
                required: true
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "To airport",
                placeholder: "To (e.g. KIX) *",
                value: flightTo,
                onChange: (e) => setFlightTo(e.target.value),
                required: true
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                label: "Departure *",
                "aria-label": "Departure Time",
                type: "time",
                value: departureTime,
                onChange: (e) => setDepartureTime(e.target.value),
                required: true
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                label: "Arrival *",
                "aria-label": "Arrival Time",
                type: "time",
                value: arrivalTime,
                onChange: (e) => setArrivalTime(e.target.value),
                required: true
              }
            )
          ] }),
          renderDaySelect("Itinerary Day"),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide px-1", children: "Boarding & Booking (Optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL03Input,
                {
                  compact: true,
                  "aria-label": "PNR Number",
                  placeholder: "PNR (e.g., 6XYZ9A)",
                  value: pnr,
                  onChange: (e) => setPnr(e.target.value)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL03Input,
                {
                  compact: true,
                  "aria-label": "Booking Code",
                  placeholder: "Booking / Cabin",
                  value: bookingCode,
                  onChange: (e) => setBookingCode(e.target.value)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL03Input,
                {
                  compact: true,
                  "aria-label": "Terminal",
                  placeholder: "Terminal (e.g., T3)",
                  value: terminal,
                  onChange: (e) => setTerminal(e.target.value)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL03Input,
                {
                  compact: true,
                  "aria-label": "Gate",
                  placeholder: "Gate (e.g., B12)",
                  value: gate,
                  onChange: (e) => setGate(e.target.value)
                }
              )
            ] })
          ] })
        ] }),
        category === "lodging" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            PlaceSearchAutocomplete,
            {
              open: open && category === "lodging",
              compact: true,
              ariaLabel: "Hotel or Stay",
              placeholder: "Hotel / Stay (Google Maps) *",
              value: searchQuery,
              initialName: ((_a = initialPlace == null ? void 0 : initialPlace.lodgingDetails) == null ? void 0 : _a.hotelName) ?? (initialPlace == null ? void 0 : initialPlace.name),
              destinationHint,
              onInputChange: (nextValue) => {
                setSearchQuery(nextValue);
                setHotelName(nextValue);
              },
              onSelectPlace: handleSelectGooglePlace,
              onResolvingChange: setResolvingPlace
            }
          ),
          renderDaySelect("Itinerary Day"),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[minmax(0,1fr)_118px] gap-2.5 items-end", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                label: "Check-in *",
                "aria-label": "Check-in Date",
                type: "date",
                value: checkInDate,
                onChange: (e) => {
                  const nextIn = e.target.value;
                  setCheckInDate(nextIn);
                  if (checkOutDate && nextIn && checkOutDate < nextIn) {
                    setCheckOutDate(nextIn);
                  }
                },
                required: true
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                label: "Time",
                "aria-label": "Check-in Time",
                type: "time",
                value: checkInTime,
                onChange: (e) => setCheckInTime(e.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[minmax(0,1fr)_118px] gap-2.5 items-end", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                label: "Check-out *",
                "aria-label": "Check-out Date",
                type: "date",
                min: checkInDate || void 0,
                value: checkOutDate,
                onChange: (e) => setCheckOutDate(e.target.value),
                error: lodgingDatesInvalid,
                helperText: lodgingDatesInvalid ? "Check-out date must be on or after check-in date" : void 0,
                required: true
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                label: "Time",
                "aria-label": "Check-out Time",
                type: "time",
                value: checkOutTime,
                onChange: (e) => setCheckOutTime(e.target.value)
              }
            )
          ] })
        ] }),
        category === "transit" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "From",
                placeholder: "From *",
                value: transitFrom,
                onChange: (e) => setTransitFrom(e.target.value),
                required: true
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "To",
                placeholder: "To *",
                value: transitTo,
                onChange: (e) => setTransitTo(e.target.value),
                required: true
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL03Input,
            {
              compact: true,
              "aria-label": "Transit Type or Line",
              placeholder: "Transit Type / Line (e.g. Shinkansen, Grab)",
              value: transitMode,
              onChange: (e) => setTransitMode(e.target.value)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[minmax(0,1fr)_118px] gap-2.5", children: [
            renderDaySelect("Day"),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "Time (Optional)",
                type: "time",
                value: time,
                onChange: (e) => setTime(e.target.value)
              }
            )
          ] })
        ] }),
        category !== "flights" && category !== "lodging" && category !== "transit" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            PlaceSearchAutocomplete,
            {
              open,
              compact: true,
              ariaLabel: "Search place (Google Maps)",
              placeholder: "Search place (Google Maps) *",
              value: searchQuery,
              initialName: initialPlace == null ? void 0 : initialPlace.name,
              destinationHint,
              onInputChange: (nextValue) => {
                setSearchQuery(nextValue);
                setName(nextValue);
              },
              onSelectPlace: handleSelectGooglePlace,
              onResolvingChange: setResolvingPlace
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[minmax(0,1fr)_118px] gap-2.5", children: [
            renderDaySelect("Day"),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "Time (Optional)",
                type: "time",
                value: time,
                onChange: (e) => setTime(e.target.value)
              }
            )
          ] }),
          supportsPlaceStatus(category) && /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL04Segmented,
            {
              compact: true,
              options: PLACE_STATUS_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
                icon: getPlaceStatusLucideIcon(opt.value, 13)
              })),
              value: status,
              onChange: setStatus,
              fullWidth: true,
              ariaLabel: "Place status"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[96px_minmax(0,1fr)] gap-2.5 items-start", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              GlassCurrencyField,
              {
                compact: true,
                label: "",
                value: expenseCurrency,
                onChange: setExpenseCurrency,
                extraCodes: Object.keys(tripExchangeRates ?? {})
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL03Input,
              {
                compact: true,
                "aria-label": "Cost or Expense",
                type: "number",
                placeholder: expenseRequired ? `Cost / Expense (${tripCurrency}) *` : `Cost / Expense (${tripCurrency})`,
                value: expenseAmount,
                onChange: (e) => setExpenseAmount(e.target.value),
                required: expenseRequired,
                min: 0,
                max: 1e9,
                step: "any",
                inputMode: "decimal",
                error: !expenseValid && trimmedExpense !== "",
                helperText: !expenseValid && trimmedExpense !== "" ? parsedExpense > 1e9 ? "Amount is too large" : "Enter a valid positive amount" : void 0,
                trailingElement: isForeignExpense && parsedExpense > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-semibold whitespace-nowrap tabular-nums", children: hasConfiguredRate ? `≈ ${formatCurrency(convertedExpense, tripCurrency)}` : "1:1" }) : void 0
              }
            )
          ] }),
          parsedExpense > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption font-medium px-1", children: [
            "Syncs to Budget under",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: mergedExpenseMeta.label }),
            "."
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            id: "place-notes-textarea",
            "aria-label": category === "flights" || category === "transit" ? "Notes" : "Notes & Address",
            rows: 1,
            value: notes,
            onChange: (e) => setNotes(e.target.value),
            placeholder: category === "flights" ? "Notes (baggage, seat, lounge...)" : category === "lodging" ? "Notes & confirmation..." : category === "transit" ? "Notes (platform, ticket ref...)" : "Notes & address (optional)",
            className: "field !h-auto w-full !py-3 placeholder:text-[var(--ct2)] resize-y min-h-[var(--h-input)]"
          }
        )
      ] })
    }
  );
};
export {
  ArrowRight as A,
  CommentTriggerButton as C,
  PlaneTakeoff as P,
  Send as S,
  PlaneLanding as a,
  PlaceFormDialog as b,
  CommentThreadSheet as c,
  getThreadCommentStats as g
};
