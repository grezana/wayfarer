import { c as createLucideIcon, aA as useParams, aB as useSearchParams, x as useNavigate, u as useAuth, y as useTrips, r as reactExports, aW as fetchInvitePreviewByToken, n as jsxRuntimeExports, E as EL05Card, a4 as EL14IconTile, H as EL01Button, F as Compass, v as getTripDurationDays, L as EL02Chip, P as Pencil, M as MapPin, o as Calendar, aX as CircleCheck, aY as UserPlus, w as formatDateRangePreference, aZ as upsertUserProfile, a_ as redeemTripInviteCloud } from "./index-8qpYqzyj.js";
import { a as MemberAvatar } from "./MemberAvatarStack-D-v6wQTC.js";
import { C as Clock } from "./clock-DLFGyRN6.js";
import { L as LinkHorizontalOff } from "./link-horizontal-off-BIXxmW2P.js";
import { E as Eye } from "./eye-CLBSPY5x.js";
import { L as LogIn } from "./log-in-C6CzwlJ8.js";
import "./firebase-BDsNgudU.js";
const __iconData = {
  name: "shield-exclamation-point",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
        key: "oel41y"
      }
    ],
    ["path", { d: "M12 8v4", key: "1got3b" }],
    ["path", { d: "M12 16h.01", key: "1drbdi" }]
  ],
  aliases: ["shield-alert"]
};
__iconData.node;
const ShieldExclamationPoint = createLucideIcon(__iconData);
const THEME_TOKEN_MAP = {
  "teal-lagoon": "var(--thm-1)",
  "sunset-coral": "var(--thm-2)",
  "alpine-fjord": "var(--thm-3)",
  "bamboo-grove": "var(--thm-4)",
  "amber-dunes": "var(--thm-5)",
  "twilight-plum": "var(--thm-6)"
};
function resolvePreviewTheme(cover) {
  if (cover && THEME_TOKEN_MAP[cover]) {
    return { themeVar: THEME_TOKEN_MAP[cover], imageUrl: null };
  }
  if (cover && /^https?:\/\//i.test(cover)) {
    return { themeVar: "var(--thm-3)", imageUrl: cover };
  }
  return { themeVar: "var(--thm-1)", imageUrl: null };
}
function formatInviteDates(startDate, endDate) {
  return formatDateRangePreference(startDate, endDate);
}
function extractReadableJoinError(err) {
  const raw = err instanceof Error ? err.message : "Could not join this trip right now.";
  try {
    const parsed = JSON.parse(raw);
    if (parsed == null ? void 0 : parsed.error) {
      if (parsed.error.toLowerCase().includes("permission")) {
        return "This invite link is no longer valid, expired, or has already been revoked.";
      }
      return parsed.error;
    }
  } catch {
  }
  return raw;
}
const JoinTripPage = () => {
  const { token: paramToken } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = (paramToken || searchParams.get("token") || "").trim();
  const { user, authReady, signingIn, isOnline, signInWithGoogle } = useAuth();
  const { trips } = useTrips();
  const [lookup, setLookup] = reactExports.useState(null);
  const [loading, setLoading] = reactExports.useState(true);
  const [joining, setJoining] = reactExports.useState(false);
  const [joinError, setJoinError] = reactExports.useState(null);
  reactExports.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setJoinError(null);
    if (!token) {
      setLookup({ status: "invalid" });
      setLoading(false);
      return;
    }
    void fetchInvitePreviewByToken(token).then((res) => {
      if (!cancelled) setLookup(res);
    }).catch(() => {
      if (!cancelled) setLookup({ status: "invalid" });
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [token]);
  const existingMemberTrip = reactExports.useMemo(() => {
    if (!user || (lookup == null ? void 0 : lookup.status) !== "valid") return void 0;
    return trips.find(
      (t) => {
        var _a;
        return t.cloudId === lookup.preview.tripId && Boolean((_a = t.members) == null ? void 0 : _a[user.uid]);
      }
    );
  }, [user, lookup, trips]);
  const handleJoinClick = async () => {
    if (!token || joining || signingIn) return;
    setJoinError(null);
    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) {
        return;
      }
      try {
        await upsertUserProfile(activeUser);
      } catch {
      }
    }
    if (!activeUser.emailVerified) {
      setJoinError("Please use a verified Google account to join shared trips.");
      return;
    }
    setJoining(true);
    try {
      const result = await redeemTripInviteCloud(token, activeUser);
      navigate(`/trips/${result.localTripId}`, { replace: true });
    } catch (err) {
      setJoinError(extractReadableJoinError(err));
    } finally {
      setJoining(false);
    }
  };
  if (loading || !authReady) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-1 items-center justify-center py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent",
        role: "status",
        "aria-label": "Loading trip invite"
      }
    ) });
  }
  if (!lookup || lookup.status !== "valid") {
    const status = (lookup == null ? void 0 : lookup.status) ?? "invalid";
    const isExpired = status === "expired";
    const isRevoked = status === "revoked";
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-1 items-center justify-center py-8", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "w-full max-w-[460px] text-center flex flex-col items-center gap-3.5 py-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL14IconTile,
        {
          style: {
            background: isExpired ? "#F2A33A" : "var(--danger)",
            color: isExpired ? "#12151F" : "#FFFFFF"
          },
          children: isExpired ? /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 20, strokeWidth: 2 }) : isRevoked ? /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldExclamationPoint, { size: 20, strokeWidth: 2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(LinkHorizontalOff, { size: 20, strokeWidth: 2 })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: isExpired ? "Invite link expired" : isRevoked ? "Invite link revoked" : "Invalid invite link" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-[340px] text-[14px] text-[var(--ct2)] leading-relaxed", children: isExpired ? "This invite link has passed its 7-day expiration window. Ask the trip owner to send a fresh invite link." : isRevoked ? "The trip owner revoked this invite link, so it can no longer be used to join the trip." : isOnline ? "We could not find a trip for this invite link. Check that the full URL was copied correctly." : "You appear to be offline and this invite could not be verified." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "primary",
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { size: 17, strokeWidth: 2 }),
          onClick: () => navigate("/trips"),
          children: "Back to Trips"
        }
      ) })
    ] }) });
  }
  const { preview } = lookup;
  const hero = resolvePreviewTheme(preview.tripCover);
  const durationDays = getTripDurationDays(preview.tripStartDate, preview.tripEndDate);
  const dateRangeText = formatInviteDates(preview.tripStartDate, preview.tripEndDate);
  const isEditorInvite = preview.role === "editor";
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-1 items-center justify-center py-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    EL05Card,
    {
      themeColor: hero.imageUrl ? void 0 : hero.themeVar,
      className: "relative w-full max-w-[460px] overflow-hidden",
      children: [
        !hero.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            "aria-hidden": "true",
            className: "pointer-events-none absolute inset-x-0 top-0 h-[148px]",
            style: {
              background: `linear-gradient(180deg, color-mix(in srgb, ${hero.themeVar} 34%, transparent) 0%, color-mix(in srgb, ${hero.themeVar} 10%, transparent) 62%, transparent 100%)`
            }
          }
        ),
        hero.imageUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              "aria-hidden": "true",
              className: "pointer-events-none absolute inset-x-0 top-0 h-[170px] bg-cover bg-center opacity-50 dark:opacity-55",
              style: {
                backgroundImage: `url("${hero.imageUrl}")`,
                maskImage: "linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.48) 58%, rgba(0,0,0,0) 100%)",
                WebkitMaskImage: "linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.48) 58%, rgba(0,0,0,0) 100%)"
              }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              "aria-hidden": "true",
              className: "pointer-events-none absolute inset-x-0 top-0 h-[170px]",
              style: {
                background: "linear-gradient(180deg, color-mix(in srgb, var(--bg) 22%, transparent) 0%, color-mix(in srgb, var(--bg) 60%, transparent) 68%, transparent 100%)"
              }
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex flex-col gap-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center flex-wrap gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL02Chip,
              {
                tone: "accent",
                label: `${durationDays} ${durationDays === 1 ? "day" : "days"}`
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL02Chip,
              {
                tone: isEditorInvite ? "success" : "neutral",
                icon: isEditorInvite ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 12, strokeWidth: 2.2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 12, strokeWidth: 2.2 }),
                label: isEditorInvite ? "Editor invite" : "Viewer invite"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "TRIP INVITATION" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] break-words", children: preview.tripName }),
            preview.tripDestination && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-2 text-[14px] font-medium text-[var(--ct2)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                MapPin,
                {
                  size: 15,
                  strokeWidth: 2,
                  className: "shrink-0 text-[var(--accent)]",
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: preview.tripDestination })
            ] }),
            dateRangeText && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-2 text-[13px] font-medium text-[var(--ct2)] tabular-nums", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Calendar,
                {
                  size: 15,
                  strokeWidth: 2,
                  className: "shrink-0 text-[var(--accent)]",
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: dateRangeText })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-3 flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              MemberAvatar,
              {
                uid: preview.inviterId,
                name: preview.inviterName,
                photoURL: preview.inviterPhoto,
                size: 40,
                ringColor: "var(--elevated)"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[13.5px] font-bold text-[var(--ct)] truncate", children: [
                "Invited by ",
                preview.inviterName
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption mt-0.5", children: isEditorInvite ? "You will be able to view and edit stops, packing, and expenses." : "You will have read-only access to view itinerary and packing." })
            ] })
          ] }),
          joinError && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              role: "alert",
              className: "px-3.5 py-2.5 rounded-[var(--r-field)] text-[13px] font-medium",
              style: {
                backgroundColor: "color-mix(in srgb, var(--danger) 14%, transparent)",
                color: "var(--danger)"
              },
              children: joinError
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5 pt-1", children: [
            (existingMemberTrip == null ? void 0 : existingMemberTrip.id) !== void 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "flex items-center gap-2 text-[12.5px] font-semibold",
                  style: { color: "var(--accent)" },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 15, strokeWidth: 2.2 }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "You already belong to this trip" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL01Button,
                {
                  variant: "primary",
                  fullWidth: true,
                  startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { size: 17, strokeWidth: 2 }),
                  onClick: () => navigate(`/trips/${existingMemberTrip.id}`),
                  children: "Open Trip"
                }
              )
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              !user && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption text-center", children: "Sign in with Google first to accept this trip invite." }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL01Button,
                {
                  variant: "primary",
                  fullWidth: true,
                  loading: signingIn || joining,
                  disabled: !isOnline,
                  startIcon: user ? /* @__PURE__ */ jsxRuntimeExports.jsx(UserPlus, { size: 17, strokeWidth: 2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(LogIn, { size: 17, strokeWidth: 2 }),
                  onClick: () => void handleJoinClick(),
                  children: user ? "Join trip" : "Sign in with Google to join"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL01Button,
              {
                variant: "glass",
                fullWidth: true,
                disabled: signingIn || joining,
                onClick: () => navigate("/trips"),
                children: "Cancel"
              }
            )
          ] })
        ] })
      ]
    }
  ) });
};
export {
  JoinTripPage
};
