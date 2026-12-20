import { r as reactExports, n as jsxRuntimeExports, ci as haptic } from "./index-D2h1O0-s.js";
function GlassSegmentedControl({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = true,
  className = ""
}) {
  const currentIdx = options.findIndex((opt) => opt.value === value);
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;
  const slotCount = Math.max(1, options.length);
  const trackRef = reactExports.useRef(null);
  const buttonRefs = reactExports.useRef([]);
  const suppressClickRef = reactExports.useRef(false);
  const dragRef = reactExports.useRef(null);
  const [swipeIndex, setSwipeIndex] = reactExports.useState(null);
  const [isSwiping, setIsSwiping] = reactExports.useState(false);
  const [tabMetrics, setTabMetrics] = reactExports.useState([]);
  const optionsKey = options.map((opt) => opt.value).join("\0");
  reactExports.useLayoutEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const measure = () => {
      if (trackEl.offsetWidth === 0) return;
      const next = options.map((_, idx) => {
        const btn = buttonRefs.current[idx];
        return btn ? { left: btn.offsetLeft, width: btn.offsetWidth } : { left: 0, width: 0 };
      });
      setTabMetrics((prev) => {
        if (prev.length === next.length && prev.every((m, i) => m.left === next[i].left && m.width === next[i].width)) {
          return prev;
        }
        return next;
      });
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(trackEl);
      buttonRefs.current.slice(0, options.length).forEach((btn) => {
        if (btn) ro.observe(btn);
      });
      return () => ro.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [optionsKey, options.length]);
  const hasMeasured = tabMetrics.length === options.length && tabMetrics.some((m) => m.width > 0);
  const computeTrackMetrics = (clientX) => {
    const trackEl = trackRef.current;
    if (!trackEl || options.length === 0) {
      return { continuousIdx: activeIndex, snappedIdx: activeIndex };
    }
    const rect = trackEl.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const x = clientX - rect.left;
    if (hasMeasured) {
      let snappedIdx2 = options.length - 1;
      for (let i = 0; i < tabMetrics.length; i += 1) {
        const m = tabMetrics[i];
        if (x < m.left + m.width) {
          snappedIdx2 = i;
          break;
        }
      }
      if (x < 0) snappedIdx2 = 0;
      const centers = tabMetrics.map((m) => m.left + m.width / 2);
      const last = centers.length - 1;
      let continuousIdx = activeIndex;
      if (last === 0) {
        continuousIdx = 0;
      } else if (x <= centers[0]) {
        continuousIdx = Math.max(
          -0.12,
          (x - centers[0]) / Math.max(1, tabMetrics[0].width) * 0.25
        );
      } else if (x >= centers[last]) {
        continuousIdx = Math.min(
          last + 0.12,
          last + (x - centers[last]) / Math.max(1, tabMetrics[last].width) * 0.25
        );
      } else {
        for (let i = 0; i < last; i += 1) {
          if (x >= centers[i] && x <= centers[i + 1]) {
            const span = Math.max(1, centers[i + 1] - centers[i]);
            continuousIdx = i + (x - centers[i]) / span;
            break;
          }
        }
      }
      return { continuousIdx, snappedIdx: snappedIdx2 };
    }
    const rel = Math.min(1, Math.max(0, x / width));
    const rawIdx = x / width * options.length - 0.5;
    const clampedIdx = rawIdx < 0 ? Math.max(-0.12, rawIdx * 0.25) : rawIdx > options.length - 1 ? Math.min(
      options.length - 1 + 0.12,
      options.length - 1 + (rawIdx - (options.length - 1)) * 0.25
    ) : rawIdx;
    const snappedIdx = Math.min(
      options.length - 1,
      Math.max(0, Math.floor(rel * options.length))
    );
    return { continuousIdx: clampedIdx, snappedIdx };
  };
  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (options.length <= 1) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      swiped: false,
      latestSwipeIdx: null
    };
  };
  const handlePointerMove = (e) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    if (!state.swiped && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      state.swiped = true;
      setIsSwiping(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
    }
    if (state.swiped) {
      const metrics = computeTrackMetrics(e.clientX);
      state.latestSwipeIdx = metrics.continuousIdx;
      setSwipeIndex(metrics.continuousIdx);
    }
  };
  const finishPointer = (e, cancelled = false) => {
    var _a, _b;
    const state = dragRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    const wasSwiped = state.swiped;
    const latestSwipeIdx = state.latestSwipeIdx;
    dragRef.current = null;
    if (wasSwiped) {
      try {
        if ((_b = (_a = e.currentTarget).hasPointerCapture) == null ? void 0 : _b.call(_a, e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
      }
      const targetIdx = Math.min(
        options.length - 1,
        Math.max(0, Math.round(latestSwipeIdx ?? swipeIndex ?? activeIndex))
      );
      suppressClickRef.current = true;
      window.requestAnimationFrame(() => {
        suppressClickRef.current = false;
      });
      setIsSwiping(false);
      setSwipeIndex(null);
      if (!cancelled && options[targetIdx] && targetIdx !== activeIndex) {
        haptic(6);
        onChange(options[targetIdx].value);
      }
    }
  };
  const handleKeyDown = (e) => {
    if (options.length <= 1) return;
    let nextIdx = null;
    if (e.key === "ArrowRight") {
      nextIdx = (activeIndex + 1) % options.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (activeIndex - 1 + options.length) % options.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = options.length - 1;
    }
    if (nextIdx !== null && options[nextIdx]) {
      e.preventDefault();
      onChange(options[nextIdx].value);
    }
  };
  const visualIndex = swipeIndex !== null ? swipeIndex : activeIndex;
  const focusedPreviewIndex = swipeIndex !== null ? Math.min(options.length - 1, Math.max(0, Math.round(swipeIndex))) : activeIndex;
  let pillStyle;
  if (hasMeasured) {
    const maxIdx = tabMetrics.length - 1;
    let leftPx = tabMetrics[0].left;
    let widthPx = tabMetrics[0].width;
    if (visualIndex <= 0) {
      leftPx = tabMetrics[0].left + visualIndex * tabMetrics[0].width * 0.5;
      widthPx = tabMetrics[0].width;
    } else if (visualIndex >= maxIdx) {
      leftPx = tabMetrics[maxIdx].left + (visualIndex - maxIdx) * tabMetrics[maxIdx].width * 0.5;
      widthPx = tabMetrics[maxIdx].width;
    } else {
      const lo = Math.floor(visualIndex);
      const hi = Math.ceil(visualIndex);
      const ratio = visualIndex - lo;
      leftPx = tabMetrics[lo].left + (tabMetrics[hi].left - tabMetrics[lo].left) * ratio;
      widthPx = tabMetrics[lo].width + (tabMetrics[hi].width - tabMetrics[lo].width) * ratio;
    }
    pillStyle = {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: `${leftPx}px`,
      width: `${widthPx}px`,
      background: "var(--accent)",
      borderRadius: "var(--r-pill)",
      pointerEvents: "none",
      transition: isSwiping ? "none" : "left var(--t-page) var(--spring-press), width var(--t-page) var(--spring-press)"
    };
  } else {
    const pillWidthPct = 100 / slotCount;
    const pillLeftPct = visualIndex * pillWidthPct;
    pillStyle = {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: `${pillLeftPct}%`,
      width: `${pillWidthPct}%`,
      background: "var(--accent)",
      borderRadius: "var(--r-pill)",
      pointerEvents: "none",
      transition: isSwiping ? "none" : "left var(--t-page) var(--spring-press)"
    };
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      role: "tablist",
      "aria-label": ariaLabel,
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: (e) => finishPointer(e, false),
      onPointerCancel: (e) => finishPointer(e, true),
      onLostPointerCapture: (e) => finishPointer(e, false),
      onKeyDown: handleKeyDown,
      style: { touchAction: "pan-y" },
      className: [
        "segmented glass g-seg select-none relative overflow-hidden",
        fullWidth ? "w-full" : "inline-flex",
        className
      ].filter(Boolean).join(" "),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: trackRef, className: "relative flex flex-1 min-w-0 items-stretch", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { "aria-hidden": "true", style: pillStyle }),
        options.map((option, idx) => {
          const isActive = idx === activeIndex;
          const isHighlighted = idx === focusedPreviewIndex;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              ref: (el) => {
                buttonRefs.current[idx] = el;
              },
              type: "button",
              role: "tab",
              "aria-selected": isActive,
              "aria-label": option.ariaLabel,
              onClick: () => {
                if (suppressClickRef.current) return;
                if (idx !== activeIndex) {
                  haptic(6);
                  onChange(option.value);
                }
              },
              style: {
                color: isHighlighted ? "var(--on-accent)" : "var(--ct2)",
                borderRadius: "var(--r-pill)",
                transition: "color var(--t-fade) ease"
              },
              className: "relative z-10 flex-auto min-w-0 inline-flex items-center justify-center gap-1 px-2 min-[400px]:px-3 text-[12px] min-[380px]:text-[13px] font-bold whitespace-nowrap bg-transparent border-0 cursor-pointer",
              children: [
                option.icon && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center shrink-0", children: option.icon }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: option.label })
              ]
            },
            option.value
          );
        })
      ] })
    }
  );
}
const EL04Segmented = GlassSegmentedControl;
export {
  EL04Segmented as E
};
