import { u as useAuth, br as useReminderPreferences, c1 as useReminderRuntimeState, c2 as useOnboardingAndReminders, r as reactExports, n as jsxRuntimeExports, E as EL05Card, a4 as EL14IconTile, c3 as Bell, H as EL01Button, ai as GroupedList, aa as Hotel, c4 as SquareCheckBig, J as Wallet, c5 as updateReminderPreferences, ax as Download, c6 as formatLastBackupLabel, aY as UserPlus, a5 as MessageSquare, P as Pencil, S as Sparkles, L as EL02Chip, aX as CircleCheck, c7 as recordCollabNotifWatermark } from "./index-8qpYqzyj.js";
import { E as EL10Switch } from "./GlassSwitch-Cdt-z1K0.js";
import { a as SettingsSplitLayout } from "./SettingsMasterColumn-ChOri8GA.js";
import "./firebase-BDsNgudU.js";
import "./rotate-ccw-clock-BiB2ZdOi.js";
import "./info-DlOsZMbQ.js";
const SettingsRemindersContent = () => {
  const { user } = useAuth();
  const { prefs } = useReminderPreferences();
  const { state: runtimeState } = useReminderRuntimeState();
  const {
    openReminderPreview,
    requestBrowserNotifications,
    permissionState
  } = useOnboardingAndReminders();
  const [requesting, setRequesting] = reactExports.useState(false);
  const handleMasterToggle = async (checked) => {
    await updateReminderPreferences({ masterEnabled: checked });
    if (checked && permissionState === "default") {
      await requestBrowserNotifications();
    }
  };
  const handleCategoryToggle = async (key, checked) => {
    await updateReminderPreferences({ [key]: checked });
  };
  const handleCollabToggle = async (key, checked) => {
    if (checked) {
      await recordCollabNotifWatermark(Date.now());
      if (permissionState === "default") {
        await requestBrowserNotifications();
      }
    }
    await updateReminderPreferences({ [key]: checked });
  };
  const handleRequestPermission = async () => {
    setRequesting(true);
    try {
      await requestBrowserNotifications();
      await updateReminderPreferences({ permissionPromptShown: true });
    } finally {
      setRequesting(false);
    }
  };
  const permissionChip = permissionState === "granted" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
    EL02Chip,
    {
      tone: "success",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 13, strokeWidth: 2 }),
      label: "Browser alerts allowed"
    }
  ) : permissionState === "denied" ? /* @__PURE__ */ jsxRuntimeExports.jsx(EL02Chip, { tone: "warning", label: "Blocked in browser" }) : permissionState === "unsupported" ? /* @__PURE__ */ jsxRuntimeExports.jsx(EL02Chip, { tone: "neutral", className: "!bg-[var(--field)]", label: "In-app glass alerts" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(EL02Chip, { tone: "accent", className: "!bg-[var(--tint)]", label: "Permission not requested" });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-5 min-w-0 max-w-[760px]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-4 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { size: 18, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: "Reminders" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption", children: "Local notifications & glass alert prompts" })
          ] })
        ] }),
        permissionChip
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL10Switch,
        {
          checked: prefs.masterEnabled,
          onChange: (checked) => void handleMasterToggle(checked),
          label: "Enable Tripmate reminders",
          description: "Show in-app glass reminders and browser notifications when permitted"
        }
      ),
      permissionState === "default" && /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL01Button,
        {
          variant: "tinted",
          fullWidth: true,
          loading: requesting,
          startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { size: 16, strokeWidth: 2 }),
          onClick: handleRequestPermission,
          children: "Allow Browser Notifications"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-header !pt-1", children: "Reminder Types" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(GroupedList, { className: "soft-shadow", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--cat-lodging, #8E6BD0)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Hotel, { size: 17, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              className: "flex-1 min-w-0",
              checked: prefs.checkin,
              disabled: !prefs.masterEnabled,
              onChange: (checked) => void handleCategoryToggle("checkin", checked),
              label: "Check-in reminders",
              description: "Alert on the day your hotel check-in opens (e.g. 3:00 PM)"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--thm-4, #2E7D32)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SquareCheckBig, { size: 17, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              className: "flex-1 min-w-0",
              checked: prefs.packing,
              disabled: !prefs.masterEnabled,
              onChange: (checked) => void handleCategoryToggle("packing", checked),
              label: "Packing reminders",
              description: "Remind the night before departure if items remain unpacked"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "list-item !h-auto !min-h-[64px] !py-3 flex flex-col items-stretch gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "#F2A33A", fgColor: "#12151F", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { size: 17, strokeWidth: 2 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL10Switch,
              {
                className: "flex-1 min-w-0",
                checked: prefs.budget,
                disabled: !prefs.masterEnabled,
                onChange: (checked) => void handleCategoryToggle("budget", checked),
                label: `Budget alerts (${prefs.budgetAlertThreshold}%+)`,
                description: `Alert when spending reaches ${prefs.budgetAlertThreshold}% of a trip budget with daily allowance`
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-3 flex flex-col gap-2.5 sm:ml-[54px]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "label",
                {
                  htmlFor: "budget-alert-threshold-slider",
                  className: "caption font-bold uppercase tracking-wide",
                  children: "Alert Threshold"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-extrabold text-[var(--ct)] tabular-nums", children: [
                prefs.budgetAlertThreshold,
                "% of budget"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "budget-alert-threshold-slider",
                type: "range",
                min: 50,
                max: 100,
                step: 5,
                disabled: !prefs.masterEnabled || !prefs.budget,
                value: prefs.budgetAlertThreshold,
                onChange: (e) => void updateReminderPreferences({
                  budgetAlertThreshold: Number(e.target.value)
                }),
                "aria-label": "Budget alert threshold percentage",
                className: "w-full h-7 cursor-pointer accent-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-1.5", children: [70, 75, 80, 85, 90].map((pct) => {
              const selected = prefs.budgetAlertThreshold === pct;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  disabled: !prefs.masterEnabled || !prefs.budget,
                  onClick: () => void updateReminderPreferences({ budgetAlertThreshold: pct }),
                  "aria-pressed": selected,
                  style: selected ? { boxShadow: "inset 0 0 0 1.5px var(--accent)" } : void 0,
                  className: [
                    "rounded-[var(--r-small)] bg-[var(--elevated)] py-1.5 min-h-[44px] text-[12px] font-bold tabular-nums transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                    selected ? "text-[var(--accent)]" : "text-[var(--ct2)] hover:text-[var(--ct)]"
                  ].join(" "),
                  children: [
                    pct,
                    "%"
                  ]
                },
                pct
              );
            }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--cat-transit, #14A39A)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 17, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              className: "flex-1 min-w-0",
              checked: prefs.backup,
              disabled: !prefs.masterEnabled,
              onChange: (checked) => void handleCategoryToggle("backup", checked),
              label: "Backup reminders",
              description: `Prompt when no JSON backup exists or after 7 days · ${formatLastBackupLabel(runtimeState.lastBackupAt)}`
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 px-4 pt-1 pb-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[12px] font-bold text-[var(--ct2)]", children: "Shared Trip Alerts (Opt-in)" }),
        !user && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption", children: "Sign in to sync alerts" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(GroupedList, { className: "soft-shadow", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--cat-flights, #2E86C1)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(UserPlus, { size: 17, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              className: "flex-1 min-w-0",
              checked: prefs.collabNewMember,
              disabled: !prefs.masterEnabled,
              onChange: (checked) => void handleCollabToggle("collabNewMember", checked),
              label: "New trip members",
              description: "Notify when someone accepts an invite and joins a shared trip"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--thm-6, #6A1B9A)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { size: 17, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              className: "flex-1 min-w-0",
              checked: prefs.collabCommentOnMyStop,
              disabled: !prefs.masterEnabled,
              onChange: (checked) => void handleCollabToggle("collabCommentOnMyStop", checked),
              label: "Comments on my stops",
              description: "Notify when a collaborator comments on a stop you added or edited"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "list-item !h-auto !min-h-[64px] !py-3 flex items-center gap-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { bgColor: "var(--cat-food, #F08A24)", fgColor: "#FFFFFF", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 17, strokeWidth: 2 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              className: "flex-1 min-w-0",
              checked: prefs.collabChangesToMyItems,
              disabled: !prefs.masterEnabled,
              onChange: (checked) => void handleCollabToggle("collabChangesToMyItems", checked),
              label: "Changes to my items",
              description: "Notify when someone edits or removes your stops, expenses, or packing items"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-4 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { size: 18, strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: "Preview Alerts" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption", children: "Test any reminder glass dialog or 340px budget toast" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            className: "!bg-[var(--field)]",
            label: "Permission prompt",
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { size: 14, strokeWidth: 2 }),
            onClick: () => openReminderPreview("permission")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            className: "!bg-[var(--field)]",
            label: "Check-in today",
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Hotel, { size: 14, strokeWidth: 2 }),
            onClick: () => openReminderPreview("checkin")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            className: "!bg-[var(--field)]",
            label: "Pack tonight",
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(SquareCheckBig, { size: 14, strokeWidth: 2 }),
            onClick: () => openReminderPreview("packing")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            className: "!bg-[var(--field)]",
            label: `${prefs.budgetAlertThreshold}% budget`,
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Wallet, { size: 14, strokeWidth: 2 }),
            onClick: () => openReminderPreview("budget")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            className: "!bg-[var(--field)]",
            label: "Back up trips",
            icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 14, strokeWidth: 2 }),
            onClick: () => openReminderPreview("backup")
          }
        )
      ] })
    ] })
  ] });
};
const SettingsRemindersPage = () => /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsSplitLayout, { activeSection: "reminders", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsRemindersContent, {}) });
export {
  SettingsRemindersContent,
  SettingsRemindersPage
};
