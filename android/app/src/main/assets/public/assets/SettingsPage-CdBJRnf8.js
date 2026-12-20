import { n as jsxRuntimeExports } from "./index-D2h1O0-s.js";
import { S as SettingsMasterColumn } from "./SettingsMasterColumn-CYoajOHh.js";
import { SettingsGeneralContent } from "./SettingsGeneralPage-CbF-BCte.js";
import "./firebase-BDsNgudU.js";
import "./rotate-ccw-clock-CNCIirCs.js";
import "./info-Dewx-dhC.js";
import "./GlassSegmentedControl-CMETggkm.js";
import "./GlassSwitch-D3Wan8Z5.js";
import "./check-CMfo9FGh.js";
const SettingsPage = () => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full min-w-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-[700px]:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsMasterColumn, { highlightActiveOnDesktop: false }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden min-[700px]:grid grid-cols-[248px_minmax(0,1fr)] min-[900px]:grid-cols-[300px_minmax(0,1fr)] gap-5 min-[1101px]:gap-[28px] items-start", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-[248px] min-[900px]:w-[300px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsMasterColumn, { activeSection: "general" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-w-0 w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsGeneralContent, {}) })
    ] })
  ] });
};
export {
  SettingsPage
};
