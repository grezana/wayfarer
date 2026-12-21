import { c as createLucideIcon, x as useNavigate, a as useCurrencyPreference, b as useDisplayPreferences, bW as useInviteDefaults, r as reactExports, aj as React, bX as CURRENCIES, bl as getQuickStarterCurrencyCodes, ba as normalizeCurrencyCode, n as jsxRuntimeExports, E as EL05Card, a4 as EL14IconTile, bY as Globe, be as GlassCurrencyField, H as EL01Button, bk as getReferenceRate, bi as formatRateInputValue, aK as RefreshCw, o as Calendar, aU as formatDatePreference, bL as formatTimePreference, U as Users, Z as EL16Toast } from "./index-8qpYqzyj.js";
import { E as EL04Segmented } from "./GlassSegmentedControl-D4t5KE-9.js";
import { E as EL10Switch } from "./GlassSwitch-Cdt-z1K0.js";
import { a as SettingsSplitLayout } from "./SettingsMasterColumn-ChOri8GA.js";
import { C as Check } from "./check-C-y3LFAg.js";
import "./firebase-BDsNgudU.js";
import "./rotate-ccw-clock-BiB2ZdOi.js";
import "./info-DlOsZMbQ.js";
const __iconData = {
  name: "arrow-right-left",
  size: 24,
  node: [
    ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
    ["path", { d: "M20 7H4", key: "zbl0bi" }],
    ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
    ["path", { d: "M4 17h16", key: "g4d7ey" }]
  ]
};
__iconData.node;
const ArrowRightLeft = createLucideIcon(__iconData);
const DATE_FORMAT_OPTIONS = [
  { value: "mdy", label: "Oct 14, 2026", example: "Month · Day · Year" },
  { value: "dmy", label: "14 Oct 2026", example: "Day · Month · Year" },
  { value: "iso", label: "2026-10-14", example: "ISO (YYYY-MM-DD)" }
];
const TIME_FORMAT_OPTIONS = [
  { value: "12h", label: "12-hour · 3:00 PM" },
  { value: "24h", label: "24-hour · 15:00" }
];
const INVITE_ROLE_OPTIONS = [
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" }
];
const POPULAR_CURRENCIES = ["USD", "SGD", "EUR", "GBP", "JPY", "MYR", "AUD", "THB"];
const SettingsGeneralContent = () => {
  const navigate = useNavigate();
  const { defaultCurrency, setDefaultCurrency } = useCurrencyPreference();
  const { prefs: displayPrefs, updateDisplayPreferences } = useDisplayPreferences();
  const { prefs: invitePrefs, updateInviteDefaults } = useInviteDefaults();
  const [customDraft, setCustomDraft] = reactExports.useState(defaultCurrency);
  const [toastMessage, setToastMessage] = reactExports.useState(null);
  React.useEffect(() => {
    setCustomDraft(defaultCurrency);
  }, [defaultCurrency]);
  const activeCurrencyMeta = reactExports.useMemo(
    () => CURRENCIES.find((c) => c.code === defaultCurrency),
    [defaultCurrency]
  );
  const previewTargetCodes = reactExports.useMemo(() => {
    const base = getQuickStarterCurrencyCodes(defaultCurrency);
    const extra = ["USD", "SGD", "EUR", "JPY", "GBP", "MYR"].filter(
      (c) => c !== defaultCurrency && !base.includes(c)
    );
    return [...base, ...extra].slice(0, 4);
  }, [defaultCurrency]);
  const handleSelectCurrency = async (nextCode) => {
    const normalized = normalizeCurrencyCode(nextCode, "");
    if (!normalized) return;
    setCustomDraft(normalized);
    if (normalized === defaultCurrency) return;
    await setDefaultCurrency(normalized);
    setToastMessage(`Default currency set to ${normalized}`);
  };
  const normalizedDraft = normalizeCurrencyCode(customDraft, "");
  const canApplyCustom = normalizedDraft.length >= 2 && normalizedDraft !== defaultCurrency;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { size: 18, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Home Currency" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption mt-0.5 truncate", children: activeCurrencyMeta ? activeCurrencyMeta.label : `${defaultCurrency} — Custom currency` })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)] leading-relaxed", children: "Choose the primary currency used across trips, spending totals, budgets, and FX rate calculations." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-end gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          GlassCurrencyField,
          {
            label: "Currency Code",
            placeholder: defaultCurrency,
            value: customDraft,
            onChange: (val) => {
              setCustomDraft(val);
              const matchedKnown = CURRENCIES.some((c) => c.code === val);
              if (matchedKnown && val !== defaultCurrency) {
                void handleSelectCurrency(val);
              }
            },
            className: "flex-1 min-w-0"
          }
        ),
        canApplyCustom && /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "primary",
            className: "!h-[var(--h-field)] shrink-0",
            onClick: () => void handleSelectCurrency(normalizedDraft),
            children: "Apply"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Quick Select" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 min-[420px]:grid-cols-4 gap-2", children: POPULAR_CURRENCIES.map((code) => {
          var _a;
          const selected = defaultCurrency === code;
          const info = CURRENCIES.find((c) => c.code === code);
          const nameOnly = ((_a = info == null ? void 0 : info.label.split("—")[1]) == null ? void 0 : _a.trim()) ?? code;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => void handleSelectCurrency(code),
              "aria-pressed": selected,
              style: selected ? { boxShadow: "inset 0 0 0 1.5px var(--accent)" } : void 0,
              className: "rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2.5 min-h-[var(--h-row)] flex flex-col justify-between text-left transition-transform duration-150 cursor-pointer active:scale-[0.98]",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1 w-full", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: [
                        "text-[13px] font-extrabold tracking-wide tabular-nums",
                        selected ? "text-[var(--accent)]" : "text-[var(--ct)]"
                      ].join(" "),
                      children: code
                    }
                  ),
                  selected && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Check,
                    {
                      size: 13,
                      strokeWidth: 2.75,
                      style: { color: "var(--accent)" }
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium text-[var(--ct2)] truncate w-full mt-0.5", children: nameOnly })
              ]
            },
            code
          );
        }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRightLeft, { size: 18, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "FX Base & Calculations" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption mt-0.5 tabular-nums", children: [
            "Base anchor: 1 ",
            defaultCurrency
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] p-3.5 flex flex-col gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Reference FX Equivalents" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: previewTargetCodes.map((code) => {
          const rate = getReferenceRate(defaultCurrency, code);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "rounded-[var(--r-small)] bg-[var(--elevated)] px-3 py-2 flex flex-col gap-0.5 min-w-0",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-[var(--ct2)] tabular-nums", children: [
                  "1 ",
                  defaultCurrency,
                  " ="
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[14px] font-extrabold text-[var(--ct)] tabular-nums truncate", children: rate !== null ? `${formatRateInputValue(rate)} ${code}` : `Set in FX (${code})` })
              ]
            },
            code
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "flex flex-col gap-2 text-[13px] text-[var(--ct2)] leading-snug", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "mt-1.5 w-1.5 h-1.5 rounded-full shrink-0",
              style: { backgroundColor: "var(--accent)" }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "All portfolio stats, trip budgets, charts, and alerts calculate and display in",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: defaultCurrency }),
            "."
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "mt-1.5 w-1.5 h-1.5 rounded-full shrink-0",
              style: { backgroundColor: "var(--accent)" }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "The FX Rates dialog redefines every rate as",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "text-[var(--ct)]", children: [
              "1 ",
              defaultCurrency,
              " = other currency"
            ] }),
            "."
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "tinted",
          fullWidth: true,
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { size: 15, strokeWidth: 2 }),
          onClick: () => navigate("/budget"),
          children: "Open Budget & FX Rates"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL14IconTile,
          {
            style: {
              backgroundColor: "color-mix(in srgb, var(--cat-transit, #14A39A) 18%, transparent)",
              color: "var(--cat-transit, #14A39A)"
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { size: 18, strokeWidth: 2 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Date & Time Format" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption mt-0.5 truncate tabular-nums", children: [
            formatDatePreference(/* @__PURE__ */ new Date()),
            " · ",
            formatTimePreference("15:00")
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Date Format" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 min-[480px]:grid-cols-3 gap-2", children: DATE_FORMAT_OPTIONS.map((opt) => {
          const selected = displayPrefs.dateFormat === opt.value;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                void updateDisplayPreferences({ dateFormat: opt.value });
                setToastMessage(`Date format set to ${opt.label}`);
              },
              "aria-pressed": selected,
              style: selected ? { boxShadow: "inset 0 0 0 1.5px var(--accent)" } : void 0,
              className: "rounded-[var(--r-field)] bg-[var(--field)] px-3 py-2.5 min-h-[56px] flex flex-col justify-between text-left transition-transform duration-150 cursor-pointer active:scale-[0.98]",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1 w-full", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: [
                        "text-[13px] font-extrabold tabular-nums truncate",
                        selected ? "text-[var(--accent)]" : "text-[var(--ct)]"
                      ].join(" "),
                      children: opt.label
                    }
                  ),
                  selected && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Check,
                    {
                      size: 13,
                      strokeWidth: 2.75,
                      style: { color: "var(--accent)" },
                      className: "shrink-0"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium text-[var(--ct2)] truncate w-full mt-0.5", children: opt.example })
              ]
            },
            opt.value
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Time Format" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL04Segmented,
          {
            options: TIME_FORMAT_OPTIONS,
            value: displayPrefs.timeFormat,
            onChange: (val) => {
              void updateDisplayPreferences({ timeFormat: val });
              setToastMessage(
                val === "24h" ? "24-hour clock enabled" : "12-hour clock enabled"
              );
            },
            fullWidth: true,
            ariaLabel: "Time format"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL14IconTile,
          {
            style: {
              backgroundColor: "color-mix(in srgb, var(--cat-flights, #2E86C1) 18%, transparent)",
              color: "var(--cat-flights, #2E86C1)"
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 18, strokeWidth: 2 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Default Invites" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption mt-0.5 truncate", children: [
            invitePrefs.defaultRole === "editor" ? "Editor" : "Viewer",
            " ·",
            " ",
            invitePrefs.expiresIn7Days ? "7-day expiry" : "No expiry"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Default Invite Role" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL04Segmented,
          {
            options: INVITE_ROLE_OPTIONS,
            value: invitePrefs.defaultRole,
            onChange: (val) => {
              void updateInviteDefaults({ defaultRole: val });
              setToastMessage(
                `Default invite role set to ${val === "editor" ? "Editor" : "Viewer"}`
              );
            },
            fullWidth: true,
            ariaLabel: "Default invite role"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption px-0.5 leading-relaxed", children: invitePrefs.defaultRole === "editor" ? "Editors can add and edit itinerary stops, expenses, and checklists." : "Viewers can browse the trip plan without modifying items." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL10Switch,
        {
          checked: invitePrefs.expiresIn7Days,
          onChange: (checked) => {
            void updateInviteDefaults({ expiresIn7Days: checked });
            setToastMessage(
              checked ? "New invite links will expire in 7 days by default" : "New invite links will stay open unless revoked"
            );
          },
          label: "Expire invite links after 7 days",
          description: "Applied automatically when opening Share Trip; editable per link"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(toastMessage),
        autoHideDuration: 2600,
        onClose: () => setToastMessage(null),
        message: toastMessage ?? ""
      }
    )
  ] });
};
const SettingsGeneralPage = () => /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsSplitLayout, { activeSection: "general", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsGeneralContent, {}) });
export {
  SettingsGeneralContent,
  SettingsGeneralPage
};
