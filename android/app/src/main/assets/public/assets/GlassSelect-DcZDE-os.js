import { r as reactExports, n as jsxRuntimeExports, b1 as ChevronDown, G as GlassMenuPortal } from "./index-D2h1O0-s.js";
import { C as Check } from "./check-CMfo9FGh.js";
const GlassSelect = ({
  value,
  onChange,
  options,
  label,
  placeholder = "Select...",
  ariaLabel,
  id,
  variant = "field",
  className = "",
  menuMaxWidth = 248,
  menuMaxHeight = 220,
  compact = false
}) => {
  const generatedId = reactExports.useId();
  const selectId = id ?? generatedId;
  const triggerRef = reactExports.useRef(null);
  const [open, setOpen] = reactExports.useState(false);
  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = (selectedOption == null ? void 0 : selectedOption.label) ?? placeholder;
  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((prev) => !prev);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    }
  };
  const renderMenu = () => /* @__PURE__ */ jsxRuntimeExports.jsx(
    GlassMenuPortal,
    {
      open,
      anchorRef: triggerRef,
      onClose: () => setOpen(false),
      align: "stretch",
      maxWidth: menuMaxWidth,
      maxHeight: menuMaxHeight,
      role: "listbox",
      ariaLabel: ariaLabel || label || "Options",
      children: options.map((opt) => {
        const isSelected = opt.value === value;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            role: "option",
            disabled: opt.disabled,
            "aria-selected": isSelected,
            onClick: () => {
              onChange(opt.value);
              setOpen(false);
            },
            style: isSelected ? { background: "var(--surface)", color: "var(--accent)" } : { color: "var(--ct)" },
            className: "flex items-center justify-between gap-2 w-full min-h-[var(--h-btn)] px-3 rounded-[14px] text-left bg-transparent border-0 transition-colors cursor-pointer hover:bg-[var(--surface)] disabled:opacity-40 disabled:cursor-not-allowed",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2 min-w-0", children: [
                opt.icon && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0", children: opt.icon }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-[13px] font-bold truncate", children: opt.label }),
                  opt.sublabel && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block caption truncate", children: opt.sublabel })
                ] })
              ] }),
              isSelected && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { size: 14, strokeWidth: 2.5, className: "text-[var(--accent)] shrink-0" })
            ]
          },
          opt.value
        );
      })
    }
  );
  if (variant === "pill") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          ref: triggerRef,
          id: selectId,
          type: "button",
          role: "combobox",
          "aria-expanded": open,
          "aria-haspopup": "listbox",
          "aria-label": ariaLabel || label,
          onClick: () => setOpen((prev) => !prev),
          onKeyDown: handleKeyDown,
          style: open ? { boxShadow: "inset 0 0 0 1.5px var(--accent)" } : void 0,
          className: [
            "glass g-sec rounded-[var(--r-pill)] min-h-[var(--h-btn)] min-w-0 px-4 py-1.5 flex items-center justify-between gap-2 text-left border-0 transition-shadow cursor-pointer",
            className
          ].filter(Boolean).join(" "),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 flex-1 flex flex-col justify-center", children: [
              label && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption text-[10px] font-bold leading-tight mb-0.5", children: label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[14px] font-bold text-[var(--ct)] truncate leading-snug", children: displayText })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ChevronDown,
              {
                size: 15,
                strokeWidth: 2,
                className: `text-[var(--ct2)] shrink-0 transition-transform duration-150 ${open ? "rotate-180 text-[var(--accent)]" : ""}`
              }
            )
          ]
        }
      ),
      renderMenu()
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: ["flex flex-col gap-1.5", className].filter(Boolean).join(" "), children: [
    label && /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: selectId, className: "caption font-bold px-1", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        ref: triggerRef,
        id: selectId,
        type: "button",
        role: "combobox",
        "aria-expanded": open,
        "aria-haspopup": "listbox",
        "aria-label": ariaLabel || label,
        onClick: () => setOpen((prev) => !prev),
        onKeyDown: handleKeyDown,
        style: open ? {
          borderColor: "var(--accent)",
          boxShadow: "inset 0 0 0 1px var(--accent)"
        } : void 0,
        className: [
          "field w-full flex items-center justify-between gap-2 text-left transition-shadow cursor-pointer",
          compact ? "!h-[var(--h-input)]" : ""
        ].filter(Boolean).join(" "),
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2 min-w-0 flex-1", children: [
            (selectedOption == null ? void 0 : selectedOption.icon) && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0", children: selectedOption.icon }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-[var(--ct)] text-[15px] truncate", children: displayText })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            ChevronDown,
            {
              size: 15,
              strokeWidth: 2,
              className: `text-[var(--ct2)] shrink-0 transition-transform duration-150 ${open ? "rotate-180 text-[var(--accent)]" : ""}`
            }
          )
        ]
      }
    ),
    renderMenu()
  ] });
};
export {
  GlassSelect as G
};
