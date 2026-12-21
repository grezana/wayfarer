import { c as createLucideIcon, r as reactExports, n as jsxRuntimeExports } from "./index-8qpYqzyj.js";
const __iconData = {
  name: "ellipsis-vertical",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
    ["circle", { cx: "12", cy: "5", r: "1", key: "gxeob9" }],
    ["circle", { cx: "12", cy: "19", r: "1", key: "lyex9k" }]
  ],
  aliases: ["more-vertical"]
};
__iconData.node;
const EllipsisVertical = createLucideIcon(__iconData);
function getResponsiveNumberFontSize(value, prefix, unit, fitToWidth) {
  const valueStr = typeof value === "string" || typeof value === "number" ? String(value) : "";
  const prefixStr = typeof prefix === "string" || typeof prefix === "number" ? String(prefix) : "";
  const unitStr = typeof unit === "string" || typeof unit === "number" ? String(unit) : "";
  if (fitToWidth) {
    const emEstimate = Math.max(
      2.6,
      valueStr.length * 0.56 + (prefixStr.length + unitStr.length) * 0.34 + 0.35
    );
    const cqi = Math.min(24, Math.max(10, 94 / emEstimate)).toFixed(2);
    return `clamp(14px, ${cqi}cqi, 32px)`;
  }
  if (!valueStr) {
    return "clamp(16px, 12cqi, 24px)";
  }
  const effectiveUnits = valueStr.length + (prefixStr.length + unitStr.length) * 0.55;
  if (effectiveUnits <= 5) return "clamp(20px, 16cqi, 26px)";
  if (effectiveUnits <= 8) return "clamp(16px, 13cqi, 24px)";
  if (effectiveUnits <= 10.5) return "clamp(14px, 10.6cqi, 22px)";
  if (effectiveUnits <= 13) return "clamp(13px, 9.4cqi, 20px)";
  return "clamp(12px, 8.2cqi, 18px)";
}
const GlassStatTile = ({
  label,
  value,
  prefix,
  unit,
  subtitle,
  icon,
  size = "default",
  fitToWidth = false,
  active = false,
  className = "",
  onClick
}) => {
  const Component = onClick ? "button" : "div";
  const responsiveValueFontSize = getResponsiveNumberFontSize(
    value,
    prefix,
    unit,
    fitToWidth
  );
  const hasPrefix = prefix !== void 0 && prefix !== null && prefix !== "";
  const hasUnit = unit !== void 0 && unit !== null && unit !== "";
  const fitWrapRef = reactExports.useRef(null);
  const fitContentRef = reactExports.useRef(null);
  const [fittedPx, setFittedPx] = reactExports.useState(null);
  reactExports.useLayoutEffect(() => {
    var _a, _b;
    if (!fitToWidth || size === "hero") {
      setFittedPx(null);
      return;
    }
    const wrapEl = fitWrapRef.current;
    const contentEl = fitContentRef.current;
    if (!wrapEl || !contentEl) return;
    let cancelled = false;
    const recalc = () => {
      if (cancelled) return;
      const available = wrapEl.clientWidth;
      const contentW = contentEl.scrollWidth;
      if (available <= 0 || contentW <= 0) return;
      const currentPx = parseFloat(window.getComputedStyle(wrapEl).fontSize) || 20;
      const targetPx = Math.min(
        32,
        Math.max(12, Math.floor(currentPx * ((available - 3) / contentW) * 10) / 10)
      );
      setFittedPx((prev) => {
        if (prev !== null && Math.abs(prev - targetPx) < 0.35) {
          return prev;
        }
        return targetPx;
      });
    };
    recalc();
    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(recalc);
      ro.observe(wrapEl);
    }
    window.addEventListener("orientationchange", recalc);
    window.addEventListener("resize", recalc);
    (_b = (_a = document.fonts) == null ? void 0 : _a.ready) == null ? void 0 : _b.then(recalc).catch(() => {
    });
    return () => {
      cancelled = true;
      ro == null ? void 0 : ro.disconnect();
      window.removeEventListener("orientationchange", recalc);
      window.removeEventListener("resize", recalc);
    };
  }, [fitToWidth, size, value, prefix, unit]);
  reactExports.useLayoutEffect(() => {
    if (!fitToWidth || size === "hero" || fittedPx === null || fittedPx <= 12) return;
    const wrapEl = fitWrapRef.current;
    const contentEl = fitContentRef.current;
    if (!wrapEl || !contentEl) return;
    const available = wrapEl.clientWidth;
    const contentW = contentEl.scrollWidth;
    if (available > 0 && contentW > available) {
      const corrected = Math.max(
        12,
        Math.floor(fittedPx * ((available - 2) / contentW) * 10) / 10
      );
      if (corrected < fittedPx - 0.1) {
        setFittedPx(corrected);
      }
    }
  }, [fitToWidth, size, fittedPx]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Component,
    {
      type: onClick ? "button" : void 0,
      "aria-pressed": onClick && active ? true : void 0,
      onClick,
      style: {
        containerType: "inline-size",
        ...onClick ? { transition: "transform .2s var(--spring-press), border-color .15s ease, background-color .15s ease" } : {}
      },
      className: [
        "card text-left flex flex-col justify-between gap-2 min-w-0",
        active ? "!bg-[color-mix(in_srgb,var(--accent)_14%,var(--elevated))] !border-[1.5px] !border-solid !border-[var(--accent)] !shadow-[0_6px_18px_-6px_color-mix(in_srgb,var(--accent)_35%,transparent)]" : "soft-shadow",
        onClick && !active ? "cursor-pointer active:scale-[0.98] hover:bg-[color-mix(in_srgb,var(--accent)_5%,var(--elevated))]" : "",
        onClick && active ? "cursor-pointer active:scale-[0.98]" : "",
        className
      ].filter(Boolean).join(" "),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: [
                "caption font-bold uppercase tracking-wide truncate",
                active ? "!text-[var(--accent)]" : ""
              ].filter(Boolean).join(" "),
              children: label
            }
          ),
          icon && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: [
                "inline-flex items-center shrink-0 transition-colors duration-150",
                active ? "justify-center w-6 h-6 rounded-[8px] bg-[var(--accent)] text-[var(--on-accent)] shadow-xs" : "text-[var(--accent)]"
              ].join(" "),
              children: icon
            }
          )
        ] }),
        size === "hero" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            style: { fontSize: "clamp(28px, 14cqi, 40px)" },
            className: "display flex items-baseline gap-1.5 min-w-0 max-w-full whitespace-nowrap leading-none text-[var(--ct)]",
            children: [
              hasPrefix && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  style: { fontSize: "clamp(12px, 6.2cqi, 16px)" },
                  className: "font-bold text-[var(--ct2)] shrink-0",
                  children: prefix
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums truncate min-w-0", children: value }),
              hasUnit && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  style: { fontSize: "clamp(12px, 6.2cqi, 16px)" },
                  className: "font-bold text-[var(--ct2)] shrink-0",
                  children: unit
                }
              )
            ]
          }
        ) : fitToWidth ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "b",
          {
            ref: fitWrapRef,
            style: {
              fontSize: fittedPx !== null ? `${fittedPx}px` : responsiveValueFontSize
            },
            className: "block w-full min-w-0 max-w-full overflow-hidden whitespace-nowrap leading-tight font-extrabold text-[var(--ct)]",
            children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                ref: fitContentRef,
                className: "inline-flex items-baseline gap-1.5 whitespace-nowrap",
                children: [
                  hasPrefix && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[0.58em] font-bold text-[var(--ct2)] shrink-0", children: prefix }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: value }),
                  hasUnit && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[0.58em] font-bold text-[var(--ct2)] shrink-0", children: unit })
                ]
              }
            )
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "b",
          {
            style: { fontSize: responsiveValueFontSize },
            className: "flex items-baseline gap-1 min-w-0 max-w-full whitespace-nowrap leading-tight font-extrabold text-[var(--ct)]",
            children: [
              hasPrefix && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  style: { fontSize: "clamp(10px, 7cqi, 12.5px)" },
                  className: "font-bold text-[var(--ct2)] shrink-0",
                  children: prefix
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums truncate min-w-0", children: value }),
              hasUnit && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  style: { fontSize: "clamp(10.5px, 7.4cqi, 12.5px)" },
                  className: "font-bold text-[var(--ct2)] shrink-0",
                  children: unit
                }
              )
            ]
          }
        ),
        subtitle && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption truncate", children: subtitle })
      ]
    }
  );
};
const EL06StatTile = GlassStatTile;
export {
  EllipsisVertical as E,
  EL06StatTile as a
};
