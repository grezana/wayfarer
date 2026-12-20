import { u as useAuth, b as useDisplayPreferences, c2 as useOnboardingAndReminders, cj as usePwaInstall, ck as usePwaUpdate, r as reactExports, n as jsxRuntimeExports, E as EL05Card, a4 as EL14IconTile, cl as Smartphone, ax as Download, aX as CircleCheck, b5 as TriangleExclamationPoint, H as EL01Button, aK as RefreshCw, cb as formatClockDatePreference, S as Sparkles, cm as IosInstallHelpDialog } from "./index-D2h1O0-s.js";
import { a as SettingsSplitLayout } from "./SettingsMasterColumn-CYoajOHh.js";
import "./firebase-BDsNgudU.js";
import "./rotate-ccw-clock-CNCIirCs.js";
import "./info-Dewx-dhC.js";
const APP_VERSION = "2.0.0";
const SettingsAboutContent = () => {
  const { user } = useAuth();
  useDisplayPreferences();
  const { reopenOnboarding } = useOnboardingAndReminders();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const {
    needRefresh,
    updateAvailable: hasUpdateAvailable,
    checkingUpdate,
    updateStatus,
    lastCheckedAt,
    checkForUpdate,
    updateServiceWorker
  } = usePwaUpdate();
  const [iosGuideOpen, setIosGuideOpen] = reactExports.useState(false);
  const handleInstallApp = async () => {
    const result = await promptInstall();
    if (result === "ios-guide") {
      setIosGuideOpen(true);
    }
  };
  const updateAvailable = hasUpdateAvailable || needRefresh || updateStatus === "available";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-8 min-w-0 max-w-[680px]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-4 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { size: 18, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: "Software Update" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[13px] text-[var(--ct2)] leading-relaxed", children: [
        "Current installed version is",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "text-[var(--ct)] tabular-nums", children: [
          "v",
          APP_VERSION
        ] }),
        ". Check for the latest updates and offline cache improvements."
      ] }),
      updateAvailable && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 16, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-bold text-[var(--ct)] leading-snug", children: "A newer version of Tripmate is ready to install." })
      ] }),
      !updateAvailable && updateStatus === "up-to-date" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-[var(--accent)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 17, strokeWidth: 2 }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-bold tabular-nums", children: [
          "You're up to date (v",
          APP_VERSION,
          ")"
        ] })
      ] }),
      updateStatus === "error" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          role: "alert",
          className: "rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex items-center gap-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { style: { background: "#F2A33A", color: "#12151F" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleExclamationPoint, { size: 16, strokeWidth: 2 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] font-medium text-[var(--ct)] leading-snug", children: "Unable to reach the server right now. Check your connection and try again." })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5 pt-1", children: [
        updateAvailable ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "primary",
            fullWidth: true,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { size: 16, strokeWidth: 2 }),
            onClick: () => updateServiceWorker(true),
            children: "Update & Reload Now"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "primary",
            fullWidth: true,
            loading: checkingUpdate,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { size: 16, strokeWidth: 2 }),
            onClick: checkForUpdate,
            children: checkingUpdate ? "Checking for Updates..." : "Check for Update"
          }
        ),
        lastCheckedAt && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "caption font-medium text-center tabular-nums", children: [
          "Last checked: ",
          formatClockDatePreference(lastCheckedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center text-center px-4 pt-1 pb-6 gap-3.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "img",
        {
          src: "/pwa-192x192.svg",
          alt: "Tripmate app icon",
          className: "w-16 h-16 rounded-[var(--r-card)] soft-shadow select-none"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Tripmate" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "caption font-semibold tabular-nums", children: [
          "Version ",
          APP_VERSION
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-[360px] text-[13.5px] font-medium text-[var(--ct2)] leading-relaxed", children: "Personal trip planner, itinerary map & multi-currency budget tracker." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-center gap-x-2 gap-y-1 caption font-medium", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isInstalled ? "Installed App" : "Web Browser" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "·" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: user ? `Cloud Sync (${user.email ?? "Google"})` : "Local Device" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "·" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Google Maps Platform" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-center gap-2.5 pt-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            size: "sm",
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 15, strokeWidth: 2, className: "text-[var(--accent)]" }),
            onClick: reopenOnboarding,
            children: "View Welcome Tour"
          }
        ),
        canInstall && /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            size: "sm",
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 15, strokeWidth: 2, className: "text-[var(--accent)]" }),
            onClick: handleInstallApp,
            children: "Install on Device"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      IosInstallHelpDialog,
      {
        open: iosGuideOpen,
        onClose: () => setIosGuideOpen(false)
      }
    )
  ] });
};
const SettingsAboutPage = () => /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsSplitLayout, { activeSection: "about", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsAboutContent, {}) });
export {
  SettingsAboutContent,
  SettingsAboutPage
};
