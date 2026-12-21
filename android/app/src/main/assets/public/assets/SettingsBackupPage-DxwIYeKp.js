import { c as createLucideIcon, y as useTrips, A as useAllPlaces, z as useAllExpenses, u as useAuth, c8 as useAutoBackupPreferences, c9 as useAutoBackupSnapshot, b as useDisplayPreferences, r as reactExports, n as jsxRuntimeExports, a4 as EL14IconTile, aL as CircleExclamationPoint, q as EL08IconButton, X, E as EL05Card, ca as updateAutoBackupPreferences, aU as formatDatePreference, cb as formatClockDatePreference, H as EL01Button, aK as RefreshCw, ax as Download, Y as EL15GlassDialog, Z as EL16Toast, cc as runAutoBackupSnapshot, cd as downloadAutoBackupSnapshot, ce as exportWayfarerBackupJSON, cf as exportExpensesCSV, cg as restoreAutoBackupSnapshot, ch as importWayfarerBackupJSON } from "./index-8qpYqzyj.js";
import { E as EL04Segmented } from "./GlassSegmentedControl-D4t5KE-9.js";
import { E as EL10Switch } from "./GlassSwitch-Cdt-z1K0.js";
import { G as GlassSelect } from "./GlassSelect-E_7AN4k8.js";
import { a as SettingsSplitLayout } from "./SettingsMasterColumn-ChOri8GA.js";
import { C as Clock } from "./clock-DLFGyRN6.js";
import { R as RotateCcwClock } from "./rotate-ccw-clock-BiB2ZdOi.js";
import "./firebase-BDsNgudU.js";
import "./check-C-y3LFAg.js";
import "./info-DlOsZMbQ.js";
const __iconData$2 = {
  name: "rotate-ccw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
    ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
  ]
};
__iconData$2.node;
const RotateCcw = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "table-2",
  size: 24,
  node: [
    ["path", { d: "M3 9h18", key: "1pudct" }],
    ["path", { d: "M9 3v18", key: "fh3hqa" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }]
  ]
};
__iconData$1.node;
const Table2 = createLucideIcon(__iconData$1);
const __iconData = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
};
__iconData.node;
const Upload = createLucideIcon(__iconData);
const AUTO_BACKUP_FREQ_OPTIONS = [
  { value: "1", label: "Daily" },
  { value: "7", label: "Weekly" },
  { value: "30", label: "Monthly" }
];
const SettingsBackupContent = () => {
  const { trips } = useTrips();
  const { places } = useAllPlaces(trips);
  const { expenses } = useAllExpenses(trips);
  const { user } = useAuth();
  const { prefs: autoPrefs } = useAutoBackupPreferences();
  const autoSnapshot = useAutoBackupSnapshot();
  useDisplayPreferences();
  const counts = {
    tripCount: trips.length,
    placeCount: places.length,
    expenseCount: expenses.length
  };
  const fileInputRef = reactExports.useRef(null);
  const [pendingFile, setPendingFile] = reactExports.useState(null);
  const [pendingAutoRestore, setPendingAutoRestore] = reactExports.useState(false);
  const [selectedCsvTripId, setSelectedCsvTripId] = reactExports.useState("all");
  const [backingUpAuto, setBackingUpAuto] = reactExports.useState(false);
  const [toastMessage, setToastMessage] = reactExports.useState(null);
  const [errorMessage, setErrorMessage] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (selectedCsvTripId !== "all" && !trips.some((t) => String(t.id) === selectedCsvTripId)) {
      setSelectedCsvTripId("all");
    }
  }, [selectedCsvTripId, trips]);
  const handleExportJSON = async () => {
    try {
      const payload = await exportWayfarerBackupJSON(user == null ? void 0 : user.uid);
      setToastMessage(
        `Exported ${payload.data.trips.length} ${payload.data.trips.length === 1 ? "trip" : "trips"} to JSON`
      );
    } catch (err) {
      setErrorMessage(err.message || "Failed to export backup");
    }
  };
  const handleFileChosen = (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    if (file) {
      setPendingAutoRestore(false);
      setPendingFile(file);
    }
    e.target.value = "";
  };
  const handleConfirmImport = async (mode) => {
    const file = pendingFile;
    const isAuto = pendingAutoRestore;
    if (!file && !isAuto) return;
    setPendingFile(null);
    setPendingAutoRestore(false);
    setErrorMessage(null);
    try {
      const result = isAuto ? await restoreAutoBackupSnapshot(mode, user == null ? void 0 : user.uid) : await importWayfarerBackupJSON(file, mode, user == null ? void 0 : user.uid);
      setToastMessage(
        `Restored ${result.tripsCount} trips, ${result.placesCount} stops & ${result.expensesCount} expenses`
      );
    } catch (err) {
      setErrorMessage(err.message || "Failed to restore JSON backup");
    }
  };
  const handleExportCSV = async () => {
    try {
      const tripId = selectedCsvTripId === "all" ? void 0 : Number(selectedCsvTripId);
      const count = await exportExpensesCSV(tripId, user == null ? void 0 : user.uid);
      setToastMessage(`Exported ${count} ${count === 1 ? "expense" : "expenses"} to CSV`);
    } catch (err) {
      setErrorMessage(err.message || "Failed to export CSV");
    }
  };
  const handleToggleAutoBackup = async (enabled) => {
    await updateAutoBackupPreferences({ enabled });
    if (enabled && trips.length > 0 && !autoSnapshot) {
      setBackingUpAuto(true);
      try {
        await runAutoBackupSnapshot({ force: true });
      } finally {
        setBackingUpAuto(false);
      }
    }
    setToastMessage(
      enabled ? "Automatic local backups enabled" : "Automatic backups paused"
    );
  };
  const handleRunAutoSnapshotNow = async () => {
    setBackingUpAuto(true);
    setErrorMessage(null);
    try {
      const snap = await runAutoBackupSnapshot({ force: true });
      if (snap) {
        setToastMessage(
          `Saved local snapshot (${snap.tripCount} ${snap.tripCount === 1 ? "trip" : "trips"})`
        );
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to save auto-backup snapshot");
    } finally {
      setBackingUpAuto(false);
    }
  };
  const handleDownloadAutoSnapshot = async () => {
    try {
      const ok = await downloadAutoBackupSnapshot();
      if (ok) {
        setToastMessage("Downloaded latest automatic snapshot");
      } else {
        setErrorMessage("No automatic backup snapshot found yet.");
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to download snapshot");
    }
  };
  const restoreDialogOpen = Boolean(pendingFile) || pendingAutoRestore;
  const freqLabel = autoPrefs.frequencyDays === 1 ? "Daily" : autoPrefs.frequencyDays === 30 ? "Monthly" : "Weekly";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4 min-w-0", children: [
    errorMessage && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "alert",
        className: "glass g-sec soft-shadow rounded-[var(--r-card)] p-3.5 flex items-center gap-3",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL14IconTile,
            {
              style: { background: "var(--danger)", color: "#FFFFFF" },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleExclamationPoint, { size: 18, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "min-w-0 flex-1 text-[13px] font-medium text-[var(--ct)] leading-snug", children: errorMessage }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL08IconButton,
            {
              variant: "ghost",
              "aria-label": "Dismiss error",
              onClick: () => setErrorMessage(null),
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 16, strokeWidth: 2 })
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-4 min-w-0 min-[900px]:col-span-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL14IconTile,
              {
                style: {
                  backgroundColor: "color-mix(in srgb, var(--accent) 18%, transparent)",
                  color: "var(--accent)"
                },
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 18, strokeWidth: 2 })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)] leading-tight", children: "Auto-Backup" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "caption mt-0.5 truncate", children: autoPrefs.enabled ? `Enabled · ${freqLabel} local device snapshots` : "Off · Manual backups only" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL10Switch,
            {
              checked: autoPrefs.enabled,
              onChange: (checked) => void handleToggleAutoBackup(checked),
              "aria-label": "Enable automatic local backups"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 min-[700px]:grid-cols-2 gap-4 items-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Backup Frequency" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              EL04Segmented,
              {
                options: AUTO_BACKUP_FREQ_OPTIONS,
                value: String(autoPrefs.frequencyDays),
                onChange: (daysStr) => {
                  const days = Number(daysStr);
                  void updateAutoBackupPreferences({ frequencyDays: days });
                  setToastMessage(
                    `Auto-backup schedule set to ${days === 1 ? "Daily" : days === 30 ? "Monthly" : "Weekly"}`
                  );
                },
                fullWidth: true,
                ariaLabel: "Auto-backup frequency"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 flex flex-col gap-1 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "caption font-bold uppercase tracking-wide", children: "Latest Local Snapshot" }),
            autoSnapshot ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[13px] font-bold text-[var(--ct)] tabular-nums truncate", children: [
                formatDatePreference(autoSnapshot.createdAt),
                " ·",
                " ",
                formatClockDatePreference(new Date(autoSnapshot.createdAt))
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "caption tabular-nums truncate", children: [
                autoSnapshot.tripCount,
                " ",
                autoSnapshot.tripCount === 1 ? "trip" : "trips",
                " ·",
                " ",
                autoSnapshot.placeCount,
                " ",
                autoSnapshot.placeCount === 1 ? "stop" : "stops",
                " ·",
                " ",
                autoSnapshot.expenseCount,
                " ",
                autoSnapshot.expenseCount === 1 ? "expense" : "expenses"
              ] })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[13px] text-[var(--ct2)]", children: "No local snapshot captured yet." })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2.5 pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "tinted",
              loading: backingUpAuto,
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { size: 15, strokeWidth: 2 }),
              onClick: () => void handleRunAutoSnapshotNow(),
              children: "Back Up Now"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              disabled: !autoSnapshot,
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 15, strokeWidth: 2 }),
              onClick: () => void handleDownloadAutoSnapshot(),
              children: "Download Snapshot"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              disabled: !autoSnapshot,
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { size: 15, strokeWidth: 2 }),
              onClick: () => {
                setPendingFile(null);
                setPendingAutoRestore(true);
              },
              children: "Restore Snapshot"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-4 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL14IconTile,
            {
              style: {
                backgroundColor: "color-mix(in srgb, var(--thm-1, #00796B) 18%, transparent)",
                color: "var(--thm-1, #00796B)"
              },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcwClock, { size: 18, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: "JSON Full Backup" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)] leading-relaxed", children: "Download a complete snapshot of your trips, places, notes, documents, checklists, and expenses, or restore from a previous backup." }),
        counts && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 text-[13px] font-bold text-[var(--ct)] tabular-nums", children: [
          counts.tripCount,
          " ",
          counts.tripCount === 1 ? "trip" : "trips",
          " ·",
          " ",
          counts.placeCount,
          " ",
          counts.placeCount === 1 ? "stop" : "stops",
          " ·",
          " ",
          counts.expenseCount,
          " ",
          counts.expenseCount === 1 ? "expense" : "expenses"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "primary",
              fullWidth: true,
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 16, strokeWidth: 2 }),
              onClick: handleExportJSON,
              children: "Export JSON"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              fullWidth: true,
              startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { size: 16, strokeWidth: 2 }),
              onClick: () => {
                var _a;
                return (_a = fileInputRef.current) == null ? void 0 : _a.click();
              },
              children: "Import JSON"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            ref: fileInputRef,
            type: "file",
            accept: "application/json,.json",
            onChange: handleFileChosen,
            className: "hidden"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(EL05Card, { padding: "lg", className: "flex flex-col gap-4 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL14IconTile,
            {
              style: {
                backgroundColor: "color-mix(in srgb, var(--cat-transit, #14A39A) 18%, transparent)",
                color: "var(--cat-transit, #14A39A)"
              },
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Table2, { size: 18, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "label text-[var(--ct)]", children: "CSV Expense Export" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[13px] text-[var(--ct2)] leading-relaxed", children: "Export expenses with original, locked home FX, and converted currencies plus payer and split details for Excel or Google Sheets." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          GlassSelect,
          {
            variant: "field",
            id: "csv-trip-scope-select",
            label: "Trip Scope",
            value: selectedCsvTripId,
            onChange: setSelectedCsvTripId,
            options: [
              { value: "all", label: "All Trips" },
              ...trips.map((trip) => ({
                value: String(trip.id),
                label: `${trip.name} (${trip.currency})`
              }))
            ],
            menuMaxWidth: 280
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          EL01Button,
          {
            variant: "glass",
            fullWidth: true,
            startIcon: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 16, strokeWidth: 2 }),
            onClick: handleExportCSV,
            disabled: ((counts == null ? void 0 : counts.expenseCount) ?? 0) === 0,
            children: "Download Expenses CSV"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL15GlassDialog,
      {
        open: restoreDialogOpen,
        onClose: () => {
          setPendingFile(null);
          setPendingAutoRestore(false);
        },
        title: "Restore JSON Backup",
        subtitle: pendingFile ? `Selected file: ${pendingFile.name}` : autoSnapshot ? `Local auto-snapshot from ${formatDatePreference(autoSnapshot.createdAt)}` : void 0,
        footer: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-end gap-2 w-full", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "glass",
              onClick: () => {
                setPendingFile(null);
                setPendingAutoRestore(false);
              },
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "danger",
              onClick: () => void handleConfirmImport("replace"),
              children: "Replace All"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            EL01Button,
            {
              variant: "primary",
              onClick: () => void handleConfirmImport("merge"),
              children: "Merge Data"
            }
          )
        ] }),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[14px] text-[var(--ct2)] leading-relaxed py-2", children: [
          "Choose whether to ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: "Merge" }),
          " matching records into your existing trips or",
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-[var(--ct)]", children: "Replace All" }),
          " data with this backup."
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      EL16Toast,
      {
        open: Boolean(toastMessage),
        onClose: () => setToastMessage(null),
        message: toastMessage ?? "",
        autoHideDuration: 3500
      }
    )
  ] });
};
const SettingsBackupPage = () => /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsSplitLayout, { activeSection: "backup", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SettingsBackupContent, {}) });
export {
  SettingsBackupContent,
  SettingsBackupPage
};
