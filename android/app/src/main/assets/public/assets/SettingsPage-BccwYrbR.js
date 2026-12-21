import { n as jsxRuntimeExports } from "./index-8qpYqzyj.js";
import { S as SettingsMasterColumn } from "./SettingsMasterColumn-ChOri8GA.js";
import { SettingsGeneralContent } from "./SettingsGeneralPage-CYsTC_8n.js";
import "./firebase-BDsNgudU.js";
import "./rotate-ccw-clock-BiB2ZdOi.js";
import "./info-DlOsZMbQ.js";
import "./GlassSegmentedControl-D4t5KE-9.js";
import "./GlassSwitch-Cdt-z1K0.js";
import "./check-C-y3LFAg.js";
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
