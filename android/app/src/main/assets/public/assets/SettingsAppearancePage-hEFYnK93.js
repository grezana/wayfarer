import { c as createLucideIcon, aw as useThemePreference, bZ as ACCENT_PALETTES, n as jsxRuntimeExports, E as EL05Card, a4 as EL14IconTile } from "./index-D2h1O0-s.js";
import { E as EL04Segmented } from "./GlassSegmentedControl-CMETggkm.js";
import { E as EL10Switch } from "./GlassSwitch-D3Wan8Z5.js";
import { P as Palette, a as SettingsSplitLayout } from "./SettingsMasterColumn-CYoajOHh.js";
import { C as Check } from "./check-CMfo9FGh.js";
import "./firebase-BDsNgudU.js";
import "./rotate-ccw-clock-CNCIirCs.js";
import "./info-Dewx-dhC.js";
const __iconData$3 = {
  name: "layers",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
        key: "zw3jo"
      }
    ],
    [
      "path",
      {
        d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
        key: "1wduqc"
      }
    ],
    [
      "path",
      {
        d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
        key: "kqbvx6"
      }
    ]
  ],
  aliases: ["layers-3"]
};
__iconData$3.node;
const Layers = createLucideIcon(__iconData$3);
const __iconData$2 = {
  name: "moon",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
        key: "kfwtm"
      }
    ]
  ]
};
__iconData$2.node;
const Moon = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "sun-moon",
  size: 24,
  node: [
    ["path", { d: "M12 2v2", key: "tus03m" }],
    [
      "path",
      {
        d: "M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715",
        key: "xlf6rm"
      }
    ],
    ["path", { d: "M16 12a4 4 0 0 0-4-4", key: "6vsxu" }],
    ["path", { d: "m19 5-1.256 1.256", key: "1yg6a6" }],
    ["path", { d: "M20 12h2", key: "1q8mjw" }]
  ]
};
__iconData$1.node;
const SunMoon = createLucideIcon(__iconData$1);
const __iconData = {
  name: "type",
  size: 24,
  node: [
    ["path", { d: "M12 4v16", key: "1654pz" }],
    ["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2", key: "e0r10z" }],
    ["path", { d: "M9 20h6", key: "s66wpe" }]
  ]
};
__iconData.node;
const Type = createLucideIcon(__iconData);
const COLOR_MODE_OPTIONS = [
  { value: "system", label: "Auto" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" }
];
const TEXT_SIZE_OPTIONS = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Default" },
  { value: "lg", label: "Large" },
  { value: "xl", label: "Extra" }
];
const TEXT_SIZE_LABELS = {
  sm: "Compact (92%)",
  md: "Default (100%)",
  lg: "Large (108%)",
  xl: "Extra large (116%)"
};
const GLASS_PRESETS = [
  { label: "Off", blur: 0, opacity: 100 },
  { label: "Default", blur: 30, opacity: 70 },
  { label: "Iris", blur: 100, opacity: 70 },
  { label: "Strong", blur: 140, opacity: 85 }
];
const SettingsAppearanceContent = () => {
  const {
    themeMode,
    setThemeMode,
    darkThemeStyle,
    setDarkThemeStyle,
    accentPaletteId,
    setAccentPaletteId,
    materialYouEnabled,
    setMaterialYouEnabled,
    glassIntensity,
    setGlassIntensity,
    glassOpacity,
    setGlassOpacity,
    textSize,
    setTextSize,
    reduceMotion,
    setReduceMotion,
    effectiveReduceMotion,
    resolvedMode
  } = useThemePreference();
  const activePalette = ACCENT_PALETTES.find((p) => p.id === accentPaletteId) ?? ACCENT_PALETTES[0];
  const isAmoledBlack = darkThemeStyle === "amoled";
  const barBlurPx = Math.round(25 * (glassIntensity / 100));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SunMoon, { size: 18, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Theme" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption mt-0.5 truncate", children: themeMode === "system" ? `Auto · Following device (${resolvedMode})` : themeMode === "light" ? "Light · Soft grey background" : isAmoledBlack ? "Dark · AMOLED pure black" : "Dark · Charcoal slate" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL04Segmented,
        {
          options: COLOR_MODE_OPTIONS,
          value: themeMode,
          onChange: setThemeMode,
          fullWidth: true,
          ariaLabel: "Color mode"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "w-8 h-8 rounded-full border border-[var(--divider)] flex items-center justify-center shrink-0",
              style: {
                backgroundColor: isAmoledBlack ? "#000000" : "#111318",
                color: "#FFFFFF"
              },
              "aria-hidden": "true",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { size: 14, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)] leading-snug", children: "AMOLED pure black" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption truncate", children: themeMode === "light" ? "Applies when Dark or Auto dark is active" : isAmoledBlack ? "True #000000 black background" : "Soft #111318 dark charcoal" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL10Switch,
          {
            checked: isAmoledBlack,
            onChange: (checked) => setDarkThemeStyle(checked ? "amoled" : "dusk"),
            "aria-label": "AMOLED pure black"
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
              backgroundColor: "color-mix(in srgb, var(--accent) 18%, transparent)",
              color: "var(--accent)"
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { size: 18, strokeWidth: 2 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Accent & Material You" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption mt-0.5 truncate", children: materialYouEnabled ? "System accent enabled" : `${activePalette.name} accent · Plain backgrounds` })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              "aria-hidden": "true",
              className: "w-4 h-4 rounded-full shrink-0",
              style: {
                backgroundColor: "var(--accent)",
                boxShadow: "0 0 0 4px color-mix(in srgb, var(--accent) 18%, transparent)"
              }
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)] leading-snug", children: "Material You" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption truncate", children: materialYouEnabled ? "On · Accent synced with system palette" : "Off · Using Tripmate blue & chosen palette" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL10Switch,
          {
            checked: materialYouEnabled,
            onChange: setMaterialYouEnabled,
            "aria-label": "Material You"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Accent Palettes" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2.5", children: ACCENT_PALETTES.map((palette) => {
          const selected = !materialYouEnabled && accentPaletteId === palette.id;
          const primaryHex = resolvedMode === "light" ? palette.lightSwatch : palette.darkSwatch;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                setAccentPaletteId(palette.id);
                if (materialYouEnabled) {
                  setMaterialYouEnabled(false);
                }
              },
              "aria-pressed": selected,
              style: selected ? { boxShadow: "inset 0 0 0 1.5px var(--accent)" } : void 0,
              className: [
                "rounded-[var(--r-field)] bg-[var(--field)] px-2.5 py-3 min-h-[82px] flex flex-col items-center justify-center gap-2 text-center transition-all duration-150 cursor-pointer active:scale-[0.97]",
                materialYouEnabled ? "opacity-65 hover:opacity-100" : ""
              ].filter(Boolean).join(" "),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-9 h-9 rounded-full overflow-hidden border border-[var(--divider)] grid grid-cols-2 grid-rows-2 shrink-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "col-span-2",
                      style: { backgroundColor: primaryHex }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { backgroundColor: palette.containerHex } }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { backgroundColor: palette.secondaryHex } }),
                  selected && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "absolute inset-0 flex items-center justify-center",
                      style: { backgroundColor: "rgba(0, 0, 0, 0.22)" },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 15, strokeWidth: 2.75, className: "text-white" })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: [
                      "text-[12.5px] font-bold truncate max-w-full leading-tight",
                      selected ? "text-[var(--accent)]" : "text-[var(--ct)]"
                    ].join(" "),
                    children: palette.name
                  }
                )
              ]
            },
            palette.id
          );
        }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL14IconTile,
          {
            style: {
              backgroundColor: "color-mix(in srgb, var(--accent) 18%, transparent)",
              color: "var(--accent)"
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Layers, { size: 18, strokeWidth: 2 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Glass Intensity" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption mt-0.5 tabular-nums truncate", children: glassIntensity === 0 ? `Blur off (0px) · ${glassOpacity}% opacity` : `${glassIntensity}% blur (${barBlurPx}px) · ${glassOpacity}% opacity` })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 px-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Blur" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-extrabold text-[var(--accent)] tabular-nums", children: [
              glassIntensity,
              "%"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "caption tabular-nums", children: [
              "(",
              barBlurPx,
              "px)"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Opacity" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-extrabold text-[var(--accent)] tabular-nums", children: [
              glassOpacity,
              "%"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "relative overflow-hidden rounded-[var(--r-field)] p-3.5 border border-[var(--divider)]",
            style: {
              background: "linear-gradient(125deg, color-mix(in srgb, var(--accent) 52%, transparent) 0%, color-mix(in srgb, var(--thm-6, #6A1B9A) 44%, transparent) 52%, color-mix(in srgb, var(--cat-transit, #14A39A) 48%, transparent) 100%)"
            },
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute -left-4 -top-5 w-24 h-24 rounded-full",
                  style: { background: "color-mix(in srgb, var(--accent) 75%, transparent)" }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute right-6 -bottom-6 w-20 h-20 rounded-full",
                  style: { background: "color-mix(in srgb, var(--cat-food, #F08A24) 70%, transparent)" }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-2.5 -rotate-12 rounded-full opacity-65",
                  style: { background: "var(--bg)" }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 glass g-bar rounded-[18px] px-4 py-3 flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[13px] font-bold text-[var(--ct)] truncate", children: "Liquid Glass Preview" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "caption tabular-nums truncate", children: [
                    "Surface ",
                    Math.round(22 * (glassIntensity / 100)),
                    "px · Sheet",
                    " ",
                    Math.round(40 * (glassIntensity / 100)),
                    "px"
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-extrabold text-[var(--accent)] tabular-nums shrink-0", children: [
                  glassIntensity,
                  "% · ",
                  glassOpacity,
                  "%"
                ] })
              ] })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "label",
              {
                htmlFor: "glass-intensity-slider",
                className: "caption font-bold uppercase tracking-wide",
                children: "Blur Strength"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-extrabold text-[var(--ct)] tabular-nums", children: [
              glassIntensity,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "glass-intensity-slider",
              type: "range",
              min: 0,
              max: 150,
              step: 5,
              value: glassIntensity,
              onChange: (e) => setGlassIntensity(Number(e.target.value)),
              "aria-label": "Glass blur intensity percentage",
              className: "w-full h-7 cursor-pointer accent-[var(--accent)]"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "label",
              {
                htmlFor: "glass-opacity-slider",
                className: "caption font-bold uppercase tracking-wide",
                children: "Opacity"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-extrabold text-[var(--ct)] tabular-nums", children: [
              glassOpacity,
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "glass-opacity-slider",
              type: "range",
              min: 0,
              max: 100,
              step: 1,
              value: glassOpacity,
              onChange: (e) => setGlassOpacity(Number(e.target.value)),
              "aria-label": "Glass surface opacity percentage",
              className: "w-full h-7 cursor-pointer accent-[var(--accent)]"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-2 pt-0.5", children: GLASS_PRESETS.map((preset) => {
          const selected = glassIntensity === preset.blur && glassOpacity === preset.opacity;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                setGlassIntensity(preset.blur);
                setGlassOpacity(preset.opacity);
              },
              "aria-pressed": selected,
              "aria-label": `${preset.label}: ${preset.blur}% blur, ${preset.opacity}% opacity`,
              style: selected ? { boxShadow: "inset 0 0 0 1.5px var(--accent)" } : void 0,
              className: [
                "rounded-[var(--r-field)] bg-[var(--field)] px-1.5 py-2 min-h-[var(--h-btn)] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer whitespace-nowrap",
                selected ? "text-[var(--accent)]" : "text-[var(--ct2)] hover:text-[var(--ct)]"
              ].join(" "),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[12px] font-bold leading-tight", children: preset.label }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-medium tabular-nums opacity-75 leading-tight", children: [
                  preset.blur,
                  "/",
                  preset.opacity
                ] })
              ]
            },
            preset.label
          );
        }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL14IconTile,
          {
            style: {
              backgroundColor: "color-mix(in srgb, var(--thm-4, #2E7D32) 18%, transparent)",
              color: "var(--thm-4, #2E7D32)"
            },
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Type, { size: 18, strokeWidth: 2 })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Accessibility" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "caption mt-0.5 truncate", children: [
            TEXT_SIZE_LABELS[textSize],
            " ·",
            " ",
            effectiveReduceMotion ? "Reduced motion" : "Standard motion"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Text Size" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL04Segmented,
          {
            options: TEXT_SIZE_OPTIONS,
            value: textSize,
            onChange: setTextSize,
            fullWidth: true,
            ariaLabel: "Text size"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption px-0.5", children: "Scales titles, body copy, and captions smoothly across all screens." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL10Switch,
        {
          checked: reduceMotion,
          onChange: setReduceMotion,
          label: "Reduce motion",
          description: !reduceMotion && effectiveReduceMotion ? "Also active automatically via device accessibility settings" : "Minimize page transitions, glass animations, and spring motion"
        }
      )
    ] })
  ] });
};
const SettingsAppearancePage = () => /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsSplitLayout, { activeSection: "appearance", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsAppearanceContent, {}) });
export {
  SettingsAppearanceContent,
  SettingsAppearancePage
};
