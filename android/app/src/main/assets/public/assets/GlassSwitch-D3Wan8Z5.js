import { n as jsxRuntimeExports, ci as haptic } from "./index-D2h1O0-s.js";
const GlassSwitch = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className = "",
  "aria-label": ariaLabel
}) => {
  const toggleButton = /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      id,
      type: "button",
      role: "switch",
      "aria-checked": checked,
      "aria-label": ariaLabel ?? (label ? void 0 : "Toggle switch"),
      disabled,
      onClick: () => {
        haptic(8);
        onChange(!checked);
      },
      className: "pressable inline-flex items-center justify-center min-w-[var(--sw-w)] min-h-[var(--h-btn)] shrink-0 bg-transparent border-0 cursor-pointer disabled:opacity-40 disabled:pointer-events-none",
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          "aria-hidden": "true",
          className: ["switch", checked ? "on" : ""].filter(Boolean).join(" ")
        }
      )
    }
  );
  if (!label && !description) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className, children: toggleButton });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: ["flex items-center justify-between gap-4 min-h-[var(--h-btn)]", className].join(" "), children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
      label && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[14px] font-bold text-[var(--ct)] leading-snug", children: label }),
      description && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "caption leading-snug mt-0.5", children: description })
    ] }),
    toggleButton
  ] });
};
const EL10Switch = GlassSwitch;
export {
  EL10Switch as E
};
