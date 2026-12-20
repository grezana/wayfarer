import { c as createLucideIcon, x as useNavigate, aw as useThemePreference, a as useCurrencyPreference, y as useTrips, br as useReminderPreferences, b as useDisplayPreferences, c8 as useAutoBackupPreferences, e as usePrivacyMode, b_ as useAppLockConfig, u as useAuth, r as reactExports, bZ as ACCENT_PALETTES, n as jsxRuntimeExports, c3 as Bell, a4 as EL14IconTile, aL as CircleExclamationPoint, q as EL08IconButton, X, E as EL05Card, aX as CircleCheck, H as EL01Button, ab as LogOut, C as Cloud, cn as EL13List, a8 as ChevronRight, Q as navigateWithTransition, _ as reactDomExports, Z as EL16Toast } from "./index-D2h1O0-s.js";
import { R as RotateCcwClock } from "./rotate-ccw-clock-CNCIirCs.js";
import { I as Info } from "./info-Dewx-dhC.js";
const __iconData$2 = {
  name: "palette",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
        key: "e79jfc"
      }
    ],
    ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "1okk4w" }],
    ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "f64h9f" }],
    ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "qy21gx" }],
    ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "fotxhn" }]
  ]
};
__iconData$2.node;
const Palette = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "shield",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
        key: "oel41y"
      }
    ]
  ]
};
__iconData$1.node;
const Shield = createLucideIcon(__iconData$1);
const __iconData = {
  name: "sliders-horizontal",
  size: 24,
  node: [
    ["path", { d: "M10 5H3", key: "1qgfaw" }],
    ["path", { d: "M12 19H3", key: "yhmn1j" }],
    ["path", { d: "M14 3v4", key: "1sua03" }],
    ["path", { d: "M16 17v4", key: "1q0r14" }],
    ["path", { d: "M21 12h-9", key: "1o4lsq" }],
    ["path", { d: "M21 19h-5", key: "1rlt1p" }],
    ["path", { d: "M21 5h-7", key: "1oszz2" }],
    ["path", { d: "M8 10v4", key: "tgpxqk" }],
    ["path", { d: "M8 12H3", key: "a7s4jb" }]
  ]
};
__iconData.node;
const SlidersHorizontal = createLucideIcon(__iconData);
const APP_VERSION = "2.0.0";
const SettingsMasterColumn = ({
  activeSection = "general",
  highlightActiveOnDesktop = true
}) => {
  const navigate = useNavigate();
  const {
    themeMode,
    darkThemeStyle,
    accentPaletteId,
    materialYouEnabled,
    glassIntensity,
    glassOpacity
  } = useThemePreference();
  const { defaultCurrency } = useCurrencyPreference();
  const { trips } = useTrips();
  const { prefs: reminderPrefs } = useReminderPreferences();
  const { prefs: displayPrefs } = useDisplayPreferences();
  const { prefs: autoBackupPrefs } = useAutoBackupPreferences();
  const { privacyMode } = usePrivacyMode();
  const appLockConfig = useAppLockConfig();
  const {
    user,
    signingIn,
    signInWithGoogle,
    signOutUser
  } = useAuth();
  const [toastMessage, setToastMessage] = reactExports.useState(null);
  const [errorMessage, setErrorMessage] = reactExports.useState(null);
  const activeDarkLabel = darkThemeStyle === "amoled" ? "AMOLED" : "Dark Slate";
  const activePalette = ACCENT_PALETTES.find((p) => p.id === accentPaletteId) ?? ACCENT_PALETTES[0];
  const modeLabel = themeMode === "system" ? "Auto" : themeMode === "light" ? "Light" : "Dark";
  const themeLabel = materialYouEnabled ? "Material You" : activePalette.name;
  const enabledReminderCount = [
    reminderPrefs.checkin,
    reminderPrefs.packing,
    reminderPrefs.budget,
    reminderPrefs.backup
  ].filter(Boolean).length;
  const remindersSubtitle = !reminderPrefs.masterEnabled ? "Paused" : `${enabledReminderCount} of 4 active · ${reminderPrefs.budgetAlertThreshold}% budget`;
  const dateFmtShort = displayPrefs.dateFormat === "iso" ? "YYYY-MM-DD" : displayPrefs.dateFormat === "dmy" ? "DD MMM YYYY" : "MMM DD, YYYY";
  const securitySubtitle = `${appLockConfig.enabled ? "App Lock On" : "App Lock Off"} · ${privacyMode ? "Privacy On" : "Privacy Off"}`;
  const autoBackupSubtitle = autoBackupPrefs.enabled ? `Auto every ${autoBackupPrefs.frequencyDays}d · JSON & CSV` : "JSON backup & CSV export";
  const handleSignOut = async () => {
    try {
      await signOutUser();
      setToastMessage("Signed out. Using local device storage.");
    } catch (err) {
      setErrorMessage(err.message || "Failed to sign out");
    }
  };
  const menuItems = [
    {
      id: "general",
      title: "General",
      subtitle: `${defaultCurrency} · ${dateFmtShort} · ${displayPrefs.timeFormat}`,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { size: 18, strokeWidth: 2 }),
      tileColor: "var(--accent)",
      path: "/settings/general"
    },
    {
      id: "appearance",
      title: "Appearance",
      subtitle: `${modeLabel} · ${activeDarkLabel} · ${themeLabel} · ${glassIntensity}% blur · ${glassOpacity}% opacity`,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { size: 18, strokeWidth: 2 }),
      tileColor: "var(--thm-6, #6A1B9A)",
      path: "/settings/appearance"
    },
    {
      id: "security",
      title: "Privacy & Security",
      subtitle: securitySubtitle,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { size: 18, strokeWidth: 2 }),
      tileColor: "var(--thm-3, #1565C0)",
      path: "/settings/security"
    },
    {
      id: "reminders",
      title: "Reminders",
      subtitle: remindersSubtitle,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { size: 18, strokeWidth: 2 }),
      tileColor: "var(--warn, #F2A33A)",
      path: "/settings/reminders"
    },
    {
      id: "backup",
      title: "Backup & Restore",
      subtitle: autoBackupSubtitle,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcwClock, { size: 18, strokeWidth: 2 }),
      tileColor: "var(--thm-1, #00796B)",
      path: "/settings/backup"
    },
    {
      id: "about",
      title: "About",
      subtitle: `Tripmate v${APP_VERSION} · App info & updates`,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { size: 18, strokeWidth: 2 }),
      tileColor: "var(--cat-flights, #2E86C1)",
      path: "/settings/about"
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4 w-full min-w-0", children: [
    errorMessage && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "alert",
        className: "glass g-sec soft-shadow rounded-[var(--r-card)] p-3.5 flex items-center gap-3",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL14IconTile,
            {
              style: { background: "var(--danger)", color: "#FFFFFF" },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleExclamationPoint, { size: 18, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "min-w-0 flex-1 text-[13px] font-medium text-[var(--ct)] leading-snug", children: errorMessage }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL08IconButton,
            {
              variant: "ghost",
              "aria-label": "Dismiss error",
              onClick: () => setErrorMessage(null),
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 16, strokeWidth: 2 })
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(EL05Card, { padding: "lg", children: user ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5 min-w-0", children: [
        user.photoURL ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: user.photoURL,
            alt: user.displayName ?? "User",
            referrerPolicy: "no-referrer",
            className: "w-12 h-12 rounded-full object-cover shrink-0 border border-[var(--divider)]"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: "w-12 h-12 rounded-full flex items-center justify-center text-[16px] font-extrabold shrink-0",
            style: {
              backgroundColor: "var(--accent)",
              color: "var(--on-accent)"
            },
            children: (user.displayName || user.email || "T")[0].toUpperCase()
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[16px] font-bold text-[var(--ct)] truncate leading-snug", children: user.displayName || "Google Account" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption truncate", children: user.email }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 mt-1 text-[var(--ct2)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "w-2 h-2 rounded-full shrink-0",
                style: { backgroundColor: "var(--presence, #3DDC84)" },
                "aria-hidden": "true"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              CircleCheck,
              {
                size: 13,
                strokeWidth: 2,
                style: { color: "var(--presence, #3DDC84)" },
                "aria-hidden": "true"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[12px] font-bold text-[var(--ct)] tabular-nums truncate", children: [
              "Cloud Sync Active · ",
              trips.length,
              " ",
              trips.length === 1 ? "trip" : "trips"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "glass",
          fullWidth: true,
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { size: 16, strokeWidth: 2 }),
          onClick: handleSignOut,
          children: "Sign out"
        }
      ) })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { className: "!w-12 !h-12 !rounded-[var(--r-field)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Cloud, { size: 22, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Account & Sync" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption mt-0.5 tabular-nums", children: [
            "Device-only · ",
            trips.length,
            " ",
            trips.length === 1 ? "trip" : "trips",
            " saved locally"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)] leading-relaxed", children: "Sign in with Google to share trips with friends and sync shared itineraries, checklists, and budgets across devices. Local trips stay private on this device until shared." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "primary",
          fullWidth: true,
          loading: signingIn,
          onClick: signInWithGoogle,
          children: "Sign in with Google"
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(EL13List, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": "Settings menu", className: "flex flex-col", children: menuItems.map((item) => {
      const isSelected = highlightActiveOnDesktop && activeSection === item.id;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => navigateWithTransition(() => reactDomExports.flushSync(() => navigate(item.path)), false),
          "aria-current": isSelected ? "page" : void 0,
          className: [
            "list-item pressable w-full min-h-[64px] !py-2.5 text-left border-0 bg-transparent transition-colors cursor-pointer",
            isSelected ? "min-[700px]:bg-[var(--tint)]" : "hover:bg-[var(--field)] dark:hover:bg-[var(--surface)]"
          ].join(" "),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL14IconTile,
              {
                style: {
                  backgroundColor: `color-mix(in srgb, ${item.tileColor} 18%, transparent)`,
                  color: item.tileColor
                },
                children: item.icon
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: [
                    "text-[15px] font-bold leading-snug truncate",
                    isSelected ? "min-[700px]:text-[var(--accent)] text-[var(--ct)]" : "text-[var(--ct)]"
                  ].join(" "),
                  children: item.title
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption truncate tabular-nums mt-0.5", children: item.subtitle })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ChevronRight,
              {
                size: 18,
                strokeWidth: 2,
                className: [
                  "shrink-0",
                  isSelected ? "min-[700px]:text-[var(--accent)] text-[var(--ct3)]" : "text-[var(--ct3)]"
                ].join(" ")
              }
            )
          ]
        },
        item.id
      );
    }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(toastMessage),
        onClose: () => setToastMessage(null),
        message: toastMessage ?? "",
        autoHideDuration: 3500
      }
    )
  ] });
};
const SettingsSplitLayout = ({
  activeSection,
  children
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full min-w-0 grid grid-cols-1 min-[700px]:grid-cols-[248px_minmax(0,1fr)] min-[900px]:grid-cols-[300px_minmax(0,1fr)] gap-5 min-[1101px]:gap-[28px] items-start", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hidden min-[700px]:block w-[248px] min-[900px]:w-[300px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsMasterColumn, { activeSection }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-w-0 w-full", children })
  ] });
};
export {
  Palette as P,
  SettingsMasterColumn as S,
  SettingsSplitLayout as a,
  Shield as b
};
