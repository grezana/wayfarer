import { e as usePrivacyMode, b_ as useAppLockConfig, r as reactExports, an as isPlatformBiometricAvailable, n as jsxRuntimeExports, E as EL05Card, a4 as EL14IconTile, L as EL02Chip, H as EL01Button, al as ShieldCheck, b$ as triggerAppLockNow, ao as Lock, aq as KeyRound, T as Trash, Y as EL15GlassDialog, O as EL03Input, Z as EL16Toast, c0 as writeAppLockConfig, av as enrollBiometricPasskey, at as hashWalletPin } from "./index-8qpYqzyj.js";
import { E as EL10Switch } from "./GlassSwitch-Cdt-z1K0.js";
import { b as Shield, a as SettingsSplitLayout } from "./SettingsMasterColumn-ChOri8GA.js";
import { E as EyeOff } from "./eye-off-qhODobDR.js";
import { E as Eye } from "./eye-CLBSPY5x.js";
import "./firebase-BDsNgudU.js";
import "./rotate-ccw-clock-BiB2ZdOi.js";
import "./info-DlOsZMbQ.js";
const SettingsSecurityContent = () => {
  const { privacyMode, isPeeking, togglePeek, setPrivacyMode, maskMoney } = usePrivacyMode();
  const lockConfig = useAppLockConfig();
  const [bioSupported, setBioSupported] = reactExports.useState(false);
  const [pinModalMode, setPinModalMode] = reactExports.useState(null);
  const [currentPin, setCurrentPin] = reactExports.useState("");
  const [newPin, setNewPin] = reactExports.useState("");
  const [confirmPin, setConfirmPin] = reactExports.useState("");
  const [enableBioOnSetup, setEnableBioOnSetup] = reactExports.useState(true);
  const [modalError, setModalError] = reactExports.useState(null);
  const [saving, setSaving] = reactExports.useState(false);
  const [bioBusy, setBioBusy] = reactExports.useState(false);
  const [toastMessage, setToastMessage] = reactExports.useState(null);
  reactExports.useEffect(() => {
    let active = true;
    void isPlatformBiometricAvailable().then((avail) => {
      if (active) {
        setBioSupported(avail);
        setEnableBioOnSetup(avail);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  const resetModal = () => {
    setPinModalMode(null);
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setModalError(null);
  };
  const handlePrivacyToggle = async (checked) => {
    await setPrivacyMode(checked);
    setToastMessage(
      checked ? "Privacy mode enabled · Monetary figures masked" : "Privacy mode turned off"
    );
  };
  const handleAppLockToggle = async (checked) => {
    if (checked) {
      if (lockConfig.pinHash) {
        await writeAppLockConfig({
          ...lockConfig,
          enabled: true
        });
        setToastMessage("App Lock enabled");
      } else {
        setCurrentPin("");
        setNewPin("");
        setConfirmPin("");
        setModalError(null);
        setEnableBioOnSetup(bioSupported);
        setPinModalMode("setup");
      }
      return;
    }
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setModalError(null);
    setPinModalMode("disable");
  };
  const handleToggleBiometric = async (checked) => {
    if (!lockConfig.enabled || !lockConfig.pinHash || bioBusy) return;
    if (!checked) {
      await writeAppLockConfig({
        ...lockConfig,
        useBiometric: false
      });
      setToastMessage("Biometric unlock turned off");
      return;
    }
    setBioBusy(true);
    try {
      const credentialId = lockConfig.credentialId || await enrollBiometricPasskey("Tripmate App Lock");
      if (!credentialId) {
        setToastMessage("Biometric passkey could not be enrolled on this browser.");
        return;
      }
      await writeAppLockConfig({
        ...lockConfig,
        useBiometric: true,
        credentialId
      });
      setToastMessage("Biometric unlock enabled");
    } finally {
      setBioBusy(false);
    }
  };
  const handleToggleLockOnBackground = async (checked) => {
    await writeAppLockConfig({
      ...lockConfig,
      lockOnBackground: checked
    });
    setToastMessage(
      checked ? "Tripmate will re-lock when leaving the app" : "Background auto-lock disabled"
    );
  };
  const handleSubmitPinModal = async (e) => {
    e.preventDefault();
    if (!pinModalMode || saving) return;
    if (pinModalMode === "disable") {
      if (lockConfig.pinHash) {
        const currentHash = await hashWalletPin(currentPin.trim());
        if (currentHash !== lockConfig.pinHash) {
          setModalError("Current PIN is incorrect.");
          return;
        }
      }
      setSaving(true);
      try {
        await writeAppLockConfig({
          enabled: false,
          useBiometric: false,
          lockOnBackground: lockConfig.lockOnBackground,
          updatedAt: Date.now()
        });
        resetModal();
        setToastMessage("App Lock removed");
      } finally {
        setSaving(false);
      }
      return;
    }
    if (pinModalMode === "change" && lockConfig.pinHash) {
      const currentHash = await hashWalletPin(currentPin.trim());
      if (currentHash !== lockConfig.pinHash) {
        setModalError("Current PIN is incorrect.");
        return;
      }
    }
    const cleanedNew = newPin.trim();
    if (!/^\d{4,8}$/.test(cleanedNew)) {
      setModalError("Enter a numeric PIN between 4 and 8 digits.");
      return;
    }
    if (cleanedNew !== confirmPin.trim()) {
      setModalError("PIN entries do not match.");
      return;
    }
    setSaving(true);
    setModalError(null);
    try {
      const pinHash = await hashWalletPin(cleanedNew);
      let credentialId = lockConfig.credentialId;
      let useBiometric = lockConfig.useBiometric;
      if (pinModalMode === "setup") {
        if (enableBioOnSetup && bioSupported) {
          const enrolled = await enrollBiometricPasskey("Tripmate App Lock");
          if (enrolled) {
            credentialId = enrolled;
            useBiometric = true;
          } else {
            useBiometric = false;
          }
        } else {
          useBiometric = false;
        }
      }
      await writeAppLockConfig({
        enabled: true,
        useBiometric,
        pinHash,
        credentialId,
        lockOnBackground: lockConfig.lockOnBackground,
        updatedAt: Date.now()
      });
      resetModal();
      setToastMessage(
        pinModalMode === "change" ? "App PIN updated" : useBiometric ? "App Lock & biometrics enabled" : "App Lock PIN enabled"
      );
    } finally {
      setSaving(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL14IconTile,
            {
              style: {
                backgroundColor: "color-mix(in srgb, var(--thm-6, #6A1B9A) 18%, transparent)",
                color: "var(--thm-6, #6A1B9A)"
              },
              children: privacyMode ? /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { size: 18, strokeWidth: 2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 18, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Privacy Mode" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption mt-0.5 truncate", children: privacyMode ? isPeeking ? "On · Temporarily revealing amounts" : "On · Amounts masked across Tripmate" : "Off · Budgets & totals visible" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            tone: privacyMode ? "accent" : "neutral",
            className: privacyMode ? "!bg-[var(--tint)]" : "!bg-[var(--field)]",
            label: privacyMode ? "Masked" : "Visible"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[13px] text-[var(--ct2)] leading-relaxed", children: [
        "Mask trip budgets, spent totals, chart numbers, and split-settle balances with",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: "••••" }),
        " when browsing in public. You can peek anytime from Budget with one tap."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL10Switch,
        {
          checked: privacyMode,
          onChange: (checked) => void handlePrivacyToggle(checked),
          label: "Mask financial figures",
          description: "Applies to Trip cards, Summary tiles, Budget charts, and Settlements"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide block", children: "Live Preview" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[18px] font-extrabold text-[var(--ct)] tabular-nums", children: maskMoney("$2,480.00") })
        ] }),
        privacyMode && /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            size: "sm",
            startIcon: isPeeking ? /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { size: 14, strokeWidth: 2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 14, strokeWidth: 2 }),
            onClick: togglePeek,
            children: isPeeking ? "Hide" : "Peek"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL14IconTile,
            {
              style: {
                backgroundColor: "color-mix(in srgb, var(--thm-3, #1565C0) 18%, transparent)",
                color: "var(--thm-3, #1565C0)"
              },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Shield, { size: 18, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "App Lock" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption mt-0.5 truncate", children: lockConfig.enabled ? lockConfig.useBiometric ? "Protected · Biometrics & PIN" : "Protected · PIN required" : "Off · App opens without lock screen" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL02Chip,
          {
            tone: lockConfig.enabled ? "success" : "neutral",
            className: !lockConfig.enabled ? "!bg-[var(--field)]" : void 0,
            icon: lockConfig.enabled ? /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { size: 13, strokeWidth: 2.2 }) : void 0,
            label: lockConfig.enabled ? "Protected" : "Off"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)] leading-relaxed", children: "Protect all trips, itineraries, receipts, and budgets on this device behind a 4–8 digit PIN and optional device biometric passkey." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        EL10Switch,
        {
          checked: lockConfig.enabled,
          onChange: (checked) => void handleAppLockToggle(checked),
          label: "Enable App Lock",
          description: lockConfig.enabled ? "Requires authentication on launch" : "Set a 4–8 digit PIN to lock Tripmate"
        }
      ),
      lockConfig.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divider" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              checked: lockConfig.useBiometric,
              disabled: !bioSupported || bioBusy,
              onChange: (checked) => void handleToggleBiometric(checked),
              label: "Biometric unlock",
              description: bioSupported ? "Use Touch ID, Face ID, or platform biometrics" : "Platform biometrics unavailable in this browser context"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              checked: lockConfig.lockOnBackground,
              onChange: (checked) => void handleToggleLockOnBackground(checked),
              label: "Lock when leaving app",
              description: "Automatically lock Tripmate when switching tabs or minimizing"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2.5 pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "primary",
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 15, strokeWidth: 2 }),
              onClick: () => triggerAppLockNow(),
              children: "Lock App Now"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { size: 15, strokeWidth: 2 }),
              onClick: () => {
                setCurrentPin("");
                setNewPin("");
                setConfirmPin("");
                setModalError(null);
                setPinModalMode("change");
              },
              children: "Change PIN"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "danger",
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash, { size: 15, strokeWidth: 2 }),
              onClick: () => {
                setCurrentPin("");
                setModalError(null);
                setPinModalMode("disable");
              },
              children: "Remove"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: pinModalMode !== null,
        onClose: resetModal,
        phoneCentered: true,
        maxWidth: 420,
        headerIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(EL14IconTile, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { size: 18, strokeWidth: 2 }) }),
        title: pinModalMode === "setup" ? "Set App Lock PIN" : pinModalMode === "change" ? "Change App PIN" : "Remove App Lock",
        subtitle: pinModalMode === "disable" ? "Enter your current PIN to turn off App Lock" : "Choose a 4–8 digit PIN stored locally on this device",
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-2 w-full", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(EL01Button, { variant: "glass", onClick: resetModal, disabled: saving, children: "Cancel" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              type: "submit",
              form: "app-lock-pin-form",
              variant: pinModalMode === "disable" ? "danger" : "primary",
              loading: saving,
              children: pinModalMode === "disable" ? "Remove Lock" : pinModalMode === "change" ? "Save PIN" : "Enable App Lock"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "form",
          {
            id: "app-lock-pin-form",
            onSubmit: handleSubmitPinModal,
            className: "flex flex-col gap-3.5 py-1",
            children: [
              (pinModalMode === "change" || pinModalMode === "disable") && /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL03Input,
                {
                  type: "password",
                  inputMode: "numeric",
                  pattern: "[0-9]*",
                  autoComplete: "off",
                  maxLength: 8,
                  label: "Current PIN",
                  placeholder: "••••",
                  value: currentPin,
                  onChange: (e) => {
                    setCurrentPin(e.target.value.replace(/\D/g, "").slice(0, 8));
                    setModalError(null);
                  },
                  leadingIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 16, strokeWidth: 2 })
                }
              ),
              pinModalMode !== "disable" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL03Input,
                  {
                    type: "password",
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                    autoComplete: "off",
                    maxLength: 8,
                    label: pinModalMode === "change" ? "New PIN (4–8 digits)" : "PIN (4–8 digits)",
                    placeholder: "••••",
                    value: newPin,
                    onChange: (e) => {
                      setNewPin(e.target.value.replace(/\D/g, "").slice(0, 8));
                      setModalError(null);
                    },
                    leadingIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { size: 16, strokeWidth: 2 })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  EL03Input,
                  {
                    type: "password",
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                    autoComplete: "off",
                    maxLength: 8,
                    label: "Confirm PIN",
                    placeholder: "••••",
                    value: confirmPin,
                    onChange: (e) => {
                      setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 8));
                      setModalError(null);
                    },
                    leadingIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(KeyRound, { size: 16, strokeWidth: 2 })
                  }
                )
              ] }),
              pinModalMode === "setup" && bioSupported && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-3.5 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                EL10Switch,
                {
                  checked: enableBioOnSetup,
                  onChange: setEnableBioOnSetup,
                  label: "Also unlock with biometrics",
                  description: "Prompt for Touch ID / Face ID when opening Tripmate"
                }
              ) }),
              modalError && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "p",
                {
                  role: "alert",
                  className: "text-[13px] font-semibold px-1",
                  style: { color: "var(--danger)" },
                  children: modalError
                }
              )
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(toastMessage),
        onClose: () => setToastMessage(null),
        message: toastMessage ?? "",
        autoHideDuration: 2800
      }
    )
  ] });
};
const SettingsSecurityPage = () => /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsSplitLayout, { activeSection: "security", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsSecurityContent, {}) });
export {
  SettingsSecurityContent,
  SettingsSecurityPage
};
