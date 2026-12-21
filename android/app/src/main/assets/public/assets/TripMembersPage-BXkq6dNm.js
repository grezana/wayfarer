import { c as createLucideIcon, aA as useParams, x as useNavigate, u as useAuth, aC as useTrip, y as useTrips, r as reactExports, aI as readInviteDefaultsSync, l as isTripOwner, aJ as fetchTripInvitesCloud, n as jsxRuntimeExports, E as EL05Card, a4 as EL14IconTile, U as Users, H as EL01Button, C as Cloud, L as EL02Chip, P as Pencil, q as EL08IconButton, ao as Lock, ab as LogOut, al as ShieldCheck, aK as RefreshCw, Y as EL15GlassDialog, Z as EL16Toast, aL as CircleExclamationPoint, aM as changeTripMemberRoleCloud, aN as revokeTripInviteCloud, aO as createTripInviteCloud, aP as transferTripOwnershipCloud, aQ as removeTripMemberCloud, aR as leaveSharedTripCloud } from "./index-8qpYqzyj.js";
import { u as useMemberProfiles } from "./useMemberProfiles-D3Wd_R6s.js";
import { u as useTripPresence, S as Share2, b as Crown, L as LinkHorizontal, C as Copy, a as ShareTripDialog } from "./ShareTripDialog-BaHgBDYN.js";
import { E as EL04Segmented } from "./GlassSegmentedControl-D4t5KE-9.js";
import { E as EL10Switch } from "./GlassSwitch-Cdt-z1K0.js";
import { g as getSortedMemberEntries, M as MemberAvatarStack, a as MemberAvatar } from "./MemberAvatarStack-D-v6wQTC.js";
import { E as Eye } from "./eye-CLBSPY5x.js";
import { E as EyeOff } from "./eye-off-qhODobDR.js";
import { C as Check } from "./check-C-y3LFAg.js";
import { L as LinkHorizontalOff } from "./link-horizontal-off-BIXxmW2P.js";
import { M as Minus } from "./minus-CJNQXIYZ.js";
import "./firebase-BDsNgudU.js";
const __iconData$1 = {
  name: "qr-code",
  size: 24,
  node: [
    ["rect", { width: "5", height: "5", x: "3", y: "3", rx: "1", key: "1tu5fj" }],
    ["rect", { width: "5", height: "5", x: "16", y: "3", rx: "1", key: "1v8r4q" }],
    ["rect", { width: "5", height: "5", x: "3", y: "16", rx: "1", key: "1x03jg" }],
    ["path", { d: "M21 16h-3a2 2 0 0 0-2 2v3", key: "177gqh" }],
    ["path", { d: "M21 21v.01", key: "ents32" }],
    ["path", { d: "M12 7v3a2 2 0 0 1-2 2H7", key: "8crl2c" }],
    ["path", { d: "M3 12h.01", key: "nlz23k" }],
    ["path", { d: "M12 3h.01", key: "n36tog" }],
    ["path", { d: "M12 16v.01", key: "133mhm" }],
    ["path", { d: "M16 12h1", key: "1slzba" }],
    ["path", { d: "M21 12v.01", key: "1lwtk9" }],
    ["path", { d: "M12 21v-1", key: "1880an" }]
  ]
};
__iconData$1.node;
const QrCode = createLucideIcon(__iconData$1);
const __iconData = {
  name: "user-minus",
  size: 24,
  node: [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
    ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
    ["line", { x1: "22", x2: "16", y1: "11", y2: "11", key: "1shjgl" }]
  ]
};
__iconData.node;
const UserMinus = createLucideIcon(__iconData);
function formatRoleLabel(role) {
  if (role === "owner") return "Owner";
  if (role === "editor") return "Editor";
  return "View only";
}
function formatMemberChipLabel(role) {
  if (role === "owner") return "Owner";
  if (role === "editor") return "Editor";
  return "Viewer";
}
function formatInviteExpiryShort(expiresAt) {
  if (!expiresAt) return "No expiry";
  const daysLeft = Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1e3));
  if (daysLeft <= 1) return "Expires soon";
  return `Expires in ${daysLeft}d`;
}
const TripMembersPage = () => {
  var _a;
  const { tripId } = useParams();
  const numericTripId = tripId ? Number(tripId) : void 0;
  const navigate = useNavigate();
  const { user, authReady, signingIn, syncing, isOnline, signInWithGoogle, shareTrip } = useAuth();
  const { trip, role, isLoading: tripLoading } = useTrip(numericTripId);
  const { updateTrip } = useTrips();
  const [shareDialogOpen, setShareDialogOpen] = reactExports.useState(false);
  const [busyUid, setBusyUid] = reactExports.useState(null);
  const [togglingBudget, setTogglingBudget] = reactExports.useState(false);
  const [transferring, setTransferring] = reactExports.useState(false);
  const [removing, setRemoving] = reactExports.useState(false);
  const [leaving, setLeaving] = reactExports.useState(false);
  const [inviteRole, setInviteRole] = reactExports.useState(
    () => readInviteDefaultsSync().defaultRole
  );
  const [invites, setInvites] = reactExports.useState([]);
  const [loadingInvites, setLoadingInvites] = reactExports.useState(false);
  const [creatingInvite, setCreatingInvite] = reactExports.useState(false);
  const [revokingInvite, setRevokingInvite] = reactExports.useState(false);
  const [copiedInvite, setCopiedInvite] = reactExports.useState(false);
  const [transferTarget, setTransferTarget] = reactExports.useState(null);
  const [removeTarget, setRemoveTarget] = reactExports.useState(null);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = reactExports.useState(false);
  const [toast, setToast] = reactExports.useState(null);
  const memberEntries = reactExports.useMemo(
    () => trip ? getSortedMemberEntries(trip.members, trip.ownerId, user == null ? void 0 : user.uid) : [],
    [trip, user == null ? void 0 : user.uid]
  );
  const nonOwnerMembers = reactExports.useMemo(
    () => memberEntries.filter(
      ([uid, memberRole]) => memberRole !== "owner" && uid !== (trip == null ? void 0 : trip.ownerId)
    ),
    [memberEntries, trip == null ? void 0 : trip.ownerId]
  );
  const memberUids = reactExports.useMemo(
    () => memberEntries.map(([uid]) => uid),
    [memberEntries]
  );
  const memberProfiles = useMemberProfiles(memberUids);
  const { activeUids } = useTripPresence(trip);
  const owner = Boolean(trip && isTripOwner(trip, user == null ? void 0 : user.uid));
  const actorName = (user == null ? void 0 : user.displayName) || ((_a = user == null ? void 0 : user.email) == null ? void 0 : _a.split("@")[0]) || "Tripmate User";
  const getDisplayName = (uid, memberRole) => {
    var _a2;
    const profile = memberProfiles[uid];
    if (profile == null ? void 0 : profile.displayName) return profile.displayName;
    if (uid === (user == null ? void 0 : user.uid)) {
      return (user == null ? void 0 : user.displayName) || ((_a2 = user == null ? void 0 : user.email) == null ? void 0 : _a2.split("@")[0]) || "You";
    }
    return memberRole === "owner" ? "Trip Owner" : "Collaborator";
  };
  const loadOwnerInvites = reactExports.useCallback(async () => {
    if (!(trip == null ? void 0 : trip.cloudId) || !owner || !user) {
      setInvites([]);
      return;
    }
    setLoadingInvites(true);
    try {
      const list = await fetchTripInvitesCloud(trip.cloudId, trip.id ?? 0);
      setInvites(list);
    } catch {
    } finally {
      setLoadingInvites(false);
    }
  }, [trip == null ? void 0 : trip.cloudId, trip == null ? void 0 : trip.id, owner, user]);
  reactExports.useEffect(() => {
    void loadOwnerInvites();
  }, [loadOwnerInvites]);
  const activeInviteForRole = reactExports.useMemo(() => {
    const now = Date.now();
    return invites.find((inv) => {
      if (inv.deleted || inv.revoked || inv.role !== inviteRole) return false;
      if (inv.expiresAt !== void 0 && inv.expiresAt <= now) return false;
      return true;
    }) ?? null;
  }, [invites, inviteRole]);
  const inviteLinkUrl = reactExports.useMemo(() => {
    if (!(activeInviteForRole == null ? void 0 : activeInviteForRole.token) || typeof window === "undefined") return "";
    return `${window.location.origin}/join/${activeInviteForRole.token}`;
  }, [activeInviteForRole == null ? void 0 : activeInviteForRole.token]);
  reactExports.useEffect(() => {
    setCopiedInvite(false);
  }, [inviteLinkUrl]);
  const handleCopyInviteLink = async () => {
    if (!inviteLinkUrl || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(inviteLinkUrl);
      setCopiedInvite(true);
      setToast({ message: "Invite link copied" });
      window.setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      setToast({ message: "Could not copy link", isError: true });
    }
  };
  const handleCreateQuickInvite = async () => {
    if (!(trip == null ? void 0 : trip.cloudId) || !user || !owner || creatingInvite || revokingInvite) return;
    setCreatingInvite(true);
    try {
      const created = await createTripInviteCloud(
        trip.cloudId,
        {
          id: trip.id,
          name: trip.name,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          cover: trip.cover
        },
        user,
        { role: inviteRole, expiresIn7Days: true }
      );
      setInvites((prev) => [created, ...prev.filter((i) => i.token !== created.token)]);
      setToast({
        message: `Created ${inviteRole === "editor" ? "Editor" : "Viewer"} invite link`
      });
    } catch {
      setToast({
        message: isOnline ? "Could not create invite link. Please try again." : "Go online to create an invite link.",
        isError: true
      });
    } finally {
      setCreatingInvite(false);
    }
  };
  const handleRevokeQuickInvite = async () => {
    if (!(trip == null ? void 0 : trip.cloudId) || !user || !owner || !(activeInviteForRole == null ? void 0 : activeInviteForRole.cloudId) || revokingInvite || creatingInvite) {
      return;
    }
    setRevokingInvite(true);
    try {
      await revokeTripInviteCloud(
        trip.cloudId,
        activeInviteForRole.cloudId,
        activeInviteForRole.token,
        user.uid
      );
      setInvites(
        (prev) => prev.filter(
          (i) => i.cloudId !== activeInviteForRole.cloudId && i.token !== activeInviteForRole.token
        )
      );
      setToast({ message: "Invite link revoked" });
    } catch {
      setToast({
        message: isOnline ? "Could not revoke invite link. Please try again." : "Go online to revoke this invite link.",
        isError: true
      });
    } finally {
      setRevokingInvite(false);
    }
  };
  const handleToggleHideBudget = async (checked) => {
    if (!(trip == null ? void 0 : trip.id) || !owner || togglingBudget) return;
    setTogglingBudget(true);
    try {
      await updateTrip(trip.id, { hideBudgetFromViewers: checked });
      setToast({
        message: checked ? "Budget hidden from viewers" : "Budget visible to viewers"
      });
    } catch {
      setToast({
        message: "Could not update budget visibility. Please try again.",
        isError: true
      });
    } finally {
      setTogglingBudget(false);
    }
  };
  const handleRoleSegmentChange = async (targetUid, targetName, currentRole, nextRole) => {
    if (!(trip == null ? void 0 : trip.id) || !trip.cloudId || !user || !owner || busyUid || nextRole === currentRole) {
      return;
    }
    if (nextRole === "owner") {
      setTransferTarget({ uid: targetUid, name: targetName, currentRole });
      return;
    }
    setBusyUid(targetUid);
    try {
      await changeTripMemberRoleCloud(
        trip.id,
        trip.cloudId,
        user.uid,
        targetUid,
        nextRole,
        actorName,
        targetName
      );
      setToast({
        message: `${targetName} is now ${nextRole === "editor" ? "an Editor" : "a Viewer"}`
      });
    } catch {
      setToast({
        message: "Could not update member role. Please try again.",
        isError: true
      });
    } finally {
      setBusyUid(null);
    }
  };
  const handleConfirmTransferOwnership = async () => {
    if (!(trip == null ? void 0 : trip.id) || !trip.cloudId || !user || !owner || !transferTarget || transferring) {
      return;
    }
    setTransferring(true);
    try {
      await transferTripOwnershipCloud(
        trip.id,
        trip.cloudId,
        user.uid,
        transferTarget.uid,
        actorName,
        transferTarget.name
      );
      const promotedName = transferTarget.name;
      setTransferTarget(null);
      setToast({
        message: `Transferred ownership to ${promotedName}`
      });
    } catch {
      setToast({
        message: "Could not transfer ownership. Check your connection and try again.",
        isError: true
      });
    } finally {
      setTransferring(false);
    }
  };
  const handleConfirmRemoveMember = async () => {
    if (!(trip == null ? void 0 : trip.id) || !trip.cloudId || !user || !owner || !removeTarget || removing) {
      return;
    }
    setRemoving(true);
    try {
      await removeTripMemberCloud(
        trip.id,
        trip.cloudId,
        user.uid,
        removeTarget.uid,
        actorName,
        removeTarget.name
      );
      const removedName = removeTarget.name;
      setRemoveTarget(null);
      setToast({
        message: `Removed ${removedName} from trip`
      });
    } catch {
      setToast({
        message: "Could not remove member. Please try again.",
        isError: true
      });
    } finally {
      setRemoving(false);
    }
  };
  const handleConfirmLeaveTrip = async () => {
    if (!(trip == null ? void 0 : trip.id) || !trip.cloudId || !user || !trip.ownerId || owner || leaving) {
      return;
    }
    setLeaving(true);
    try {
      await leaveSharedTripCloud(
        trip.id,
        trip.cloudId,
        user.uid,
        trip.ownerId,
        actorName
      );
      setLeaveConfirmOpen(false);
      navigate("/trips", { replace: true });
    } catch {
      setToast({
        message: "Could not leave this trip. Check your connection and try again.",
        isError: true
      });
      setLeaving(false);
    }
  };
  const handleShareLocalTrip = async () => {
    if (!(trip == null ? void 0 : trip.id)) return;
    if (!user) {
      const signedIn = await signInWithGoogle();
      if (!signedIn) return;
    }
    const cloudId = await shareTrip(trip.id);
    if (cloudId) {
      setToast({ message: `Shared "${trip.name}" to cloud` });
    }
  };
  if (tripLoading || !authReady) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-1 items-center justify-center py-16", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent",
        role: "status",
        "aria-label": "Loading trip members"
      }
    ) });
  }
  if (!trip || trip.id === void 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "mt-2 border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3 py-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 20, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: "Trip not found" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[14px] text-[var(--ct2)] max-w-[300px]", children: "This trip may have been deleted or you no longer have access to it." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "primary", onClick: () => navigate("/trips"), children: "Back to Trips" })
    ] });
  }
  if (!trip.cloudId) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-4 max-w-[760px] w-full mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { className: "text-center flex flex-col items-center gap-3.5 py-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 20, strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "label text-[var(--ct)]", children: [
        trip.name,
        " is local only"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[14px] text-[var(--ct2)] max-w-[360px] leading-relaxed", children: "Share this trip to Firestore first to invite collaborators, manage roles, and control budget visibility." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-center gap-2.5 pt-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            onClick: () => navigate(`/trips/${trip.id}`),
            children: "Back to Trip"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "primary",
            loading: signingIn || syncing,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 16, strokeWidth: 2 }),
            onClick: () => void handleShareLocalTrip(),
            children: user ? "Share trip" : "Sign in & share"
          }
        )
      ] })
    ] }) });
  }
  const permissionRows = [
    {
      key: "owner",
      label: "Owner",
      view: "yes",
      edit: "yes",
      budget: "yes",
      invite: "yes"
    },
    {
      key: "editor",
      label: "Editor",
      view: "yes",
      edit: "yes",
      budget: "yes",
      invite: "no"
    },
    {
      key: "viewer",
      label: "Viewer",
      view: "yes",
      edit: "no",
      budget: trip.hideBudgetFromViewers ? "hidden" : "yes",
      invite: "no"
    }
  ];
  const renderPermissionCell = (state, desc) => {
    if (state === "yes") {
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          "aria-label": `${desc}: Allowed`,
          title: "Allowed",
          className: "inline-flex items-center justify-center w-6 h-6 rounded-full mx-auto",
          style: {
            backgroundColor: "color-mix(in srgb, var(--accent) 14%, transparent)",
            color: "var(--accent)"
          },
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 13, strokeWidth: 2.5, "aria-hidden": "true" })
        }
      );
    }
    if (state === "hidden") {
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          "aria-label": `${desc}: Hidden from viewers`,
          title: "Hidden from viewers",
          className: "inline-flex items-center justify-center w-6 h-6 rounded-full mx-auto",
          style: {
            backgroundColor: "color-mix(in srgb, #F2A33A 18%, transparent)",
            color: "var(--warn-text)"
          },
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { size: 12.5, strokeWidth: 2.2, "aria-hidden": "true" })
        }
      );
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "span",
      {
        "aria-label": `${desc}: Not allowed`,
        title: "Not allowed",
        className: "inline-flex items-center justify-center w-6 h-6 rounded-full mx-auto text-[var(--ct3)]",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { size: 13, strokeWidth: 2.2, "aria-hidden": "true" })
      }
    );
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-5 max-w-[1060px] w-full mx-auto pb-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(EL05Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] truncate", children: trip.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              role: "img",
              "aria-label": "Shared trip",
              title: "Shared trip",
              className: "inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 bg-[var(--tint)] text-[var(--accent)]",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Cloud, { size: 12, strokeWidth: 2.1, "aria-hidden": "true" })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL02Chip,
            {
              tone: role === "owner" ? "accent" : role === "editor" ? "success" : "neutral",
              icon: role === "owner" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Crown, { size: 11, strokeWidth: 2.2 }) : role === "editor" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 11, strokeWidth: 2.2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 11, strokeWidth: 2.2 }),
              label: formatRoleLabel(role)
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
              maxVisible: 4,
              size: 26,
              ringColor: "var(--elevated)"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[13.5px] font-medium text-[var(--ct2)]", children: [
          trip.destination,
          " · ",
          memberEntries.length,
          " ",
          memberEntries.length === 1 ? "member" : "members"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 shrink-0", children: owner && /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "primary",
          size: "sm",
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 15, strokeWidth: 2 }),
          onClick: () => setShareDialogOpen(true),
          children: "Invite"
        }
      ) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 min-[700px]:grid-cols-[minmax(0,1fr)_300px] min-[1101px]:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-2 mb-3.5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "label text-[var(--ct)]", children: [
              "Members (",
              memberEntries.length,
              ")"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption mt-0.5", children: owner ? "Switch member roles, transfer ownership, or remove collaborators." : "Only the trip owner can change roles or remove members." })
          ] }) }),
          memberEntries.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] border-dashed border-2 border-[var(--divider)] p-6 text-center flex flex-col items-center gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 20, strokeWidth: 2 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14.5px] font-bold text-[var(--ct)]", children: "No members yet" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[260px]", children: "Invite travel companions with a link or QR code to collaborate on this trip." }),
            owner && /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL01Button,
              {
                variant: "tinted",
                size: "sm",
                startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 15, strokeWidth: 2 }),
                onClick: () => setShareDialogOpen(true),
                children: "Invite collaborators"
              }
            )
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] divide-y divide-[var(--divider)] overflow-hidden", children: memberEntries.map(([uid, memberRole]) => {
              const displayName = getDisplayName(uid, memberRole);
              const profile = memberProfiles[uid];
              const isMe = uid === (user == null ? void 0 : user.uid);
              const photoURL = isMe ? (profile == null ? void 0 : profile.photoURL) || (user == null ? void 0 : user.photoURL) || void 0 : profile == null ? void 0 : profile.photoURL;
              const isRowOwner = memberRole === "owner" || uid === trip.ownerId;
              const rowBusy = busyUid === uid;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "flex flex-col min-[1180px]:flex-row min-[1180px]:items-center justify-between gap-3 px-3.5 py-3",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        MemberAvatar,
                        {
                          uid,
                          name: displayName,
                          photoURL,
                          size: 38,
                          ringColor: "var(--elevated)",
                          isOnline: activeUids.has(uid)
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[14.5px] font-bold text-[var(--ct)] truncate", children: displayName }),
                          isMe && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11.5px] font-semibold text-[var(--ct2)] shrink-0", children: "(You)" })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption", children: isRowOwner ? "Full access · manages members & settings" : memberRole === "editor" ? "Can edit itinerary, packing & expenses" : "View only access" })
                      ] })
                    ] }),
                    isRowOwner ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-end shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      EL02Chip,
                      {
                        tone: "accent",
                        className: "!bg-[var(--tint)]",
                        icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Crown, { size: 12, strokeWidth: 2.2 }),
                        label: "Owner"
                      }
                    ) }) : owner ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-2 shrink-0 flex-wrap", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-[224px] max-w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                        EL04Segmented,
                        {
                          compact: true,
                          ariaLabel: `Role for ${displayName}`,
                          value: memberRole,
                          onChange: (nextRole) => void handleRoleSegmentChange(
                            uid,
                            displayName,
                            memberRole,
                            nextRole
                          ),
                          options: [
                            {
                              value: "owner",
                              label: "Owner",
                              ariaLabel: `Transfer ownership to ${displayName}`
                            },
                            {
                              value: "editor",
                              label: "Editor",
                              ariaLabel: `Set ${displayName} as Editor`
                            },
                            {
                              value: "viewer",
                              label: "Viewer",
                              ariaLabel: `Set ${displayName} as Viewer`
                            }
                          ],
                          className: rowBusy ? "opacity-60 pointer-events-none" : ""
                        }
                      ) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        EL08IconButton,
                        {
                          variant: "glass",
                          "aria-label": `Remove ${displayName}`,
                          title: `Remove ${displayName}`,
                          disabled: rowBusy,
                          onClick: () => setRemoveTarget({
                            uid,
                            name: displayName,
                            currentRole: memberRole
                          }),
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                            UserMinus,
                            {
                              size: 16,
                              strokeWidth: 2,
                              style: { color: "var(--danger)" }
                            }
                          )
                        }
                      )
                    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-end shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      EL02Chip,
                      {
                        tone: memberRole === "editor" ? "success" : "neutral",
                        icon: memberRole === "editor" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 11, strokeWidth: 2.2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 11, strokeWidth: 2.2 }),
                        label: formatMemberChipLabel(memberRole)
                      }
                    ) })
                  ]
                },
                uid
              );
            }) }),
            memberEntries.length === 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 rounded-[var(--r-field)] bg-[var(--surface)] border-dashed border-2 border-[var(--divider)] p-4 text-center flex flex-col items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13.5px] font-bold text-[var(--ct)]", children: "No collaborators yet" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption max-w-[280px]", children: "Share an invite link or QR code so companions can join and plan together." }),
              owner && /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL01Button,
                {
                  variant: "tinted",
                  size: "sm",
                  startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { size: 14, strokeWidth: 2 }),
                  onClick: () => setShareDialogOpen(true),
                  children: "Invite collaborators"
                }
              )
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 mb-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: trip.hideBudgetFromViewers ? /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { size: 18, strokeWidth: 2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 18, strokeWidth: 2 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: "Viewer Permissions" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption", children: "Viewers have read-only itinerary, packing, and notes access." })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5", children: owner ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              id: "hide-budget-viewers-switch",
              checked: Boolean(trip.hideBudgetFromViewers),
              disabled: togglingBudget,
              onChange: (checked) => void handleToggleHideBudget(checked),
              label: "Hide budget from viewers",
              description: "Prevent members with the Viewer role from seeing trip budget totals and expenses."
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 min-h-[40px]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)]", children: "Hide budget from viewers" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption mt-0.5", children: trip.hideBudgetFromViewers ? "Enabled by trip owner — budget totals and expenses are hidden from viewers." : "Off — viewers can inspect trip budget totals and expenses." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL02Chip,
              {
                tone: trip.hideBudgetFromViewers ? "warning" : "neutral",
                label: trip.hideBudgetFromViewers ? "Hidden" : "Visible"
              }
            )
          ] }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL05Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: owner ? "Transfer Ownership / Leave Trip" : "Leave Shared Trip" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)] mt-1 leading-relaxed", children: owner ? nonOwnerMembers.length > 0 ? "Transfer ownership to another collaborator before leaving this trip. Your role will become Editor." : "You are the only member on this shared trip. Invite another collaborator if you want to transfer ownership." : "Leaving removes this trip from your device. You can rejoin later with an active invite link." })
            ] }),
            !owner && /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL01Button,
              {
                variant: "danger",
                startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { size: 16, strokeWidth: 2 }),
                onClick: () => setLeaveConfirmOpen(true),
                className: "shrink-0",
                children: "Leave trip"
              }
            )
          ] }),
          owner && nonOwnerMembers.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-semibold", children: "Quick transfer ownership to:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center gap-1.5", children: nonOwnerMembers.map(([uid, memberRole]) => {
              const targetName = getDisplayName(uid, memberRole);
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL01Button,
                {
                  variant: "glass",
                  size: "sm",
                  startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Crown, { size: 13, strokeWidth: 2.2 }),
                  onClick: () => setTransferTarget({
                    uid,
                    name: targetName,
                    currentRole: memberRole
                  }),
                  children: targetName
                },
                uid
              );
            }) })
          ] })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "flex flex-col gap-4 min-w-0 min-[700px]:sticky min-[700px]:top-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 mb-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { size: 18, strokeWidth: 2 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: "Role Permissions" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption", children: "Access levels across this trip" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full border-collapse text-left", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b border-[var(--divider)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2.5 pl-3 pr-2 text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]", children: "Role" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2.5 px-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]", children: "View" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2.5 px-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]", children: "Edit" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2.5 px-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]", children: "Budget" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2.5 pl-1.5 pr-3 text-center text-[11px] font-bold uppercase tracking-wide text-[var(--ct2)]", children: "Invite" })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-[var(--divider)]", children: permissionRows.map((row) => {
              const isCurrentUserRole = role === row.key;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "tr",
                {
                  style: isCurrentUserRole ? {
                    backgroundColor: "color-mix(in srgb, var(--accent) 8%, transparent)"
                  } : void 0,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 pl-3 pr-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-bold text-[var(--ct)]", children: row.label }),
                      isCurrentUserRole && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-bold uppercase tracking-wide text-[var(--accent)]", children: "You" })
                    ] }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 px-1.5 text-center", children: renderPermissionCell(row.view, `${row.label} view`) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 px-1.5 text-center", children: renderPermissionCell(row.edit, `${row.label} edit`) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 px-1.5 text-center", children: renderPermissionCell(row.budget, `${row.label} budget`) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 pl-1.5 pr-3 text-center", children: renderPermissionCell(row.invite, `${row.label} invite`) })
                  ]
                },
                row.key
              );
            }) })
          ] }) }),
          trip.hideBudgetFromViewers && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption mt-2.5 flex items-center gap-1.5 text-[var(--warn-text)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { size: 12, strokeWidth: 2.2, className: "shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Budget and expenses are hidden for Viewers." })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(LinkHorizontal, { size: 18, strokeWidth: 2 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "label text-[var(--ct)]", children: "Invite Link" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption truncate", children: owner ? "Share access link or QR code" : "Managed by trip owner" })
              ] })
            ] }),
            owner && /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL08IconButton,
              {
                variant: "glass",
                "aria-label": "Open QR code and share settings",
                title: "QR code & settings",
                onClick: () => setShareDialogOpen(true),
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(QrCode, { size: 17, strokeWidth: 2 })
              }
            )
          ] }),
          owner ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  label: "Editor",
                  icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 12, strokeWidth: 2.2 }),
                  selected: inviteRole === "editor",
                  onClick: () => setInviteRole("editor")
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL02Chip,
                {
                  label: "Viewer",
                  icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 12, strokeWidth: 2.2 }),
                  selected: inviteRole === "viewer",
                  onClick: () => setInviteRole("viewer")
                }
              )
            ] }),
            loadingInvites ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-5 flex items-center justify-center gap-2 text-[13px] text-[var(--ct2)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { size: 15, strokeWidth: 2, className: "animate-spin text-[var(--accent)]" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Checking active links..." })
            ] }) : activeInviteForRole && inviteLinkUrl ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] p-3 flex flex-col gap-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL02Chip,
                  {
                    tone: inviteRole === "editor" ? "success" : "neutral",
                    className: "!h-[24px] !px-2.5 !text-[11px]",
                    label: inviteRole === "editor" ? "Editor link" : "Viewer link"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption tabular-nums", children: formatInviteExpiryShort(activeInviteForRole.expiresAt) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "selectable px-2.5 py-2 rounded-[var(--r-small)] bg-[var(--field)] text-[12px] font-mono text-[var(--ct)] truncate select-all", children: inviteLinkUrl }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL01Button,
                  {
                    variant: copiedInvite ? "tinted" : "primary",
                    size: "sm",
                    className: "flex-1 min-w-[96px]",
                    startIcon: copiedInvite ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 14, strokeWidth: 2.3 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { size: 14, strokeWidth: 2 }),
                    onClick: () => void handleCopyInviteLink(),
                    children: copiedInvite ? "Copied" : "Copy"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL01Button,
                  {
                    variant: "danger",
                    size: "sm",
                    loading: revokingInvite,
                    startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(LinkHorizontalOff, { size: 14, strokeWidth: 2 }),
                    onClick: () => void handleRevokeQuickInvite(),
                    children: "Revoke"
                  }
                )
              ] })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] p-3.5 text-center flex flex-col items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption leading-relaxed", children: [
                "No active",
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: inviteRole === "editor" ? "Editor" : "Viewer" }),
                " ",
                "invite link yet."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL01Button,
                  {
                    variant: "tinted",
                    size: "sm",
                    loading: creatingInvite,
                    startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(LinkHorizontal, { size: 14, strokeWidth: 2 }),
                    onClick: () => void handleCreateQuickInvite(),
                    children: "Create link"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL01Button,
                  {
                    variant: "glass",
                    size: "sm",
                    startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(QrCode, { size: 14, strokeWidth: 2 }),
                    onClick: () => setShareDialogOpen(true),
                    children: "QR & options"
                  }
                )
              ] })
            ] })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-[var(--r-field)] bg-[var(--surface)] px-3.5 py-3 text-[13px] text-[var(--ct2)] leading-relaxed", children: "Only the trip owner can create, copy, or revoke invite links for this shared trip." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: Boolean(transferTarget),
        onClose: () => {
          if (!transferring) setTransferTarget(null);
        },
        headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Crown, { size: 18, strokeWidth: 2 }) }),
        title: "Transfer Ownership?",
        subtitle: transferTarget ? `Promote ${transferTarget.name} to Owner` : void 0,
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              disabled: transferring,
              onClick: () => setTransferTarget(null),
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "primary",
              loading: transferring,
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Crown, { size: 16, strokeWidth: 2 }),
              onClick: () => void handleConfirmTransferOwnership(),
              children: "Transfer ownership"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[14px] text-[var(--ct2)] leading-relaxed py-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: transferTarget == null ? void 0 : transferTarget.name }),
          " will become the new owner of ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: trip.name }),
          " and gain full control over members, invites, and deletion. Your role will change to",
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: "Editor" }),
          "."
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: Boolean(removeTarget),
        onClose: () => {
          if (!removing) setRemoveTarget(null);
        },
        headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { style: { background: "var(--danger)", color: "#FFFFFF" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(UserMinus, { size: 18, strokeWidth: 2 }) }),
        title: "Remove Member?",
        subtitle: removeTarget == null ? void 0 : removeTarget.name,
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              disabled: removing,
              onClick: () => setRemoveTarget(null),
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "danger",
              loading: removing,
              onClick: () => void handleConfirmRemoveMember(),
              children: "Remove"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[14px] text-[var(--ct2)] leading-relaxed py-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: removeTarget == null ? void 0 : removeTarget.name }),
          " will immediately lose access to ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: trip.name }),
          ". You can invite them again later with a new link if needed."
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: leaveConfirmOpen,
        onClose: () => {
          if (!leaving) setLeaveConfirmOpen(false);
        },
        headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { style: { background: "var(--danger)", color: "#FFFFFF" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { size: 18, strokeWidth: 2 }) }),
        title: `Leave "${trip.name}"?`,
        subtitle: "Remove shared trip from your account",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              disabled: leaving,
              onClick: () => setLeaveConfirmOpen(false),
              children: "Stay"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "danger",
              loading: leaving,
              onClick: () => void handleConfirmLeaveTrip(),
              children: "Leave trip"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[14px] text-[var(--ct2)] leading-relaxed py-1", children: "This trip and its cached itinerary stops, expenses, and checklist items will be removed from your device. Other collaborators will keep access." })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ShareTripDialog,
      {
        open: shareDialogOpen,
        trip,
        hideManageMembersLink: true,
        onClose: () => {
          setShareDialogOpen(false);
          void loadOwnerInvites();
        },
        onInvitesChanged: () => void loadOwnerInvites(),
        onNotify: (msg) => setToast({ message: msg })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(toast),
        autoHideDuration: 3200,
        onClose: () => setToast(null),
        icon: (toast == null ? void 0 : toast.isError) ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleExclamationPoint, { size: 18, strokeWidth: 2, style: { color: "var(--danger)" } }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 18, strokeWidth: 2 }),
        message: (toast == null ? void 0 : toast.message) ?? ""
      }
    )
  ] });
};
export {
  TripMembersPage
};
