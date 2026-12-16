import { useCallback, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './index';

export const ONBOARDING_COMPLETED_KEY = 'tripmate_onboarding_completed';
export const REMINDER_PREFS_KEY = 'tripmate_reminder_prefs';
export const REMINDER_STATE_KEY = 'tripmate_reminder_state';

export type ReminderType = 'checkin' | 'packing' | 'budget' | 'backup';

export interface ReminderPreferences {
  masterEnabled: boolean;
  permissionPromptShown: boolean;
  checkin: boolean;
  packing: boolean;
  budget: boolean;
  budgetAlertThreshold: number;
  backup: boolean;
  collabNewMember: boolean;
  collabCommentOnMyStop: boolean;
  collabChangesToMyItems: boolean;
}

export interface ReminderRuntimeState {
  lastBackupAt: number | null;
  collabEnabledAt: number | null;
  snoozedUntil: Record<string, number>;
  dismissedKeys: Record<string, number>;
  notifiedKeys: Record<string, number>;
}

export function clampBudgetAlertThreshold(raw?: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return 80;
  return Math.max(50, Math.min(100, Math.round(num)));
}

export const DEFAULT_REMINDER_PREFS: ReminderPreferences = {
  masterEnabled: true,
  permissionPromptShown: false,
  checkin: true,
  packing: true,
  budget: true,
  budgetAlertThreshold: 80,
  backup: true,
  collabNewMember: false,
  collabCommentOnMyStop: false,
  collabChangesToMyItems: false,
};

export const DEFAULT_REMINDER_STATE: ReminderRuntimeState = {
  lastBackupAt: null,
  collabEnabledAt: null,
  snoozedUntil: {},
  dismissedKeys: {},
  notifiedKeys: {},
};

async function readSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.appSettings.get(key);
  if (!row || row.value === undefined || row.value === null) return fallback;
  return row.value as T;
}

async function writeSetting<T>(key: string, value: T): Promise<void> {
  await db.appSettings.put({
    key,
    value,
    updatedAt: Date.now(),
  });
}

export function useOnboardingState() {
  const queryResult = useLiveQuery(async () => {
    const item = await db.appSettings.get(ONBOARDING_COMPLETED_KEY);
    return {
      ready: true as const,
      completed: item?.value === true,
    };
  }, []);

  return {
    ready: queryResult?.ready ?? false,
    completed: queryResult?.completed ?? false,
  };
}

export async function setOnboardingCompleted(completed: boolean): Promise<void> {
  await writeSetting(ONBOARDING_COMPLETED_KEY, completed);
}

export function useReminderPreferences() {
  const queryResult = useLiveQuery(async () => {
    const stored = await readSetting<Partial<ReminderPreferences>>(
      REMINDER_PREFS_KEY,
      {}
    );
    return {
      ready: true as const,
      prefs: {
        ...DEFAULT_REMINDER_PREFS,
        ...stored,
        budgetAlertThreshold: clampBudgetAlertThreshold(
          stored.budgetAlertThreshold ?? DEFAULT_REMINDER_PREFS.budgetAlertThreshold
        ),
      },
    };
  }, []);

  return {
    ready: queryResult?.ready ?? false,
    prefs: queryResult?.prefs ?? DEFAULT_REMINDER_PREFS,
  };
}

export async function updateReminderPreferences(
  patch: Partial<ReminderPreferences>
): Promise<ReminderPreferences> {
  const current = await readSetting<Partial<ReminderPreferences>>(
    REMINDER_PREFS_KEY,
    {}
  );
  const next: ReminderPreferences = {
    ...DEFAULT_REMINDER_PREFS,
    ...current,
    ...patch,
    budgetAlertThreshold: clampBudgetAlertThreshold(
      patch.budgetAlertThreshold ??
        current.budgetAlertThreshold ??
        DEFAULT_REMINDER_PREFS.budgetAlertThreshold
    ),
  };
  await writeSetting(REMINDER_PREFS_KEY, next);
  return next;
}

export function useReminderRuntimeState() {
  const queryResult = useLiveQuery(async () => {
    const stored = await readSetting<Partial<ReminderRuntimeState>>(
      REMINDER_STATE_KEY,
      {}
    );
    return {
      ready: true as const,
      state: {
        ...DEFAULT_REMINDER_STATE,
        ...stored,
        snoozedUntil: stored.snoozedUntil ?? {},
        dismissedKeys: stored.dismissedKeys ?? {},
        notifiedKeys: stored.notifiedKeys ?? {},
      },
    };
  }, []);

  return {
    ready: queryResult?.ready ?? false,
    state: queryResult?.state ?? DEFAULT_REMINDER_STATE,
  };
}

async function mutateReminderState(
  updater: (prev: ReminderRuntimeState) => ReminderRuntimeState
): Promise<void> {
  const stored = await readSetting<Partial<ReminderRuntimeState>>(
    REMINDER_STATE_KEY,
    {}
  );
  const current: ReminderRuntimeState = {
    ...DEFAULT_REMINDER_STATE,
    ...stored,
    snoozedUntil: stored.snoozedUntil ?? {},
    dismissedKeys: stored.dismissedKeys ?? {},
    notifiedKeys: stored.notifiedKeys ?? {},
  };
  const next = updater(current);
  await writeSetting(REMINDER_STATE_KEY, next);
}

export async function recordLastBackupTimestamp(timestamp = Date.now()): Promise<void> {
  await mutateReminderState((prev) => ({
    ...prev,
    lastBackupAt: timestamp,
  }));
}

export async function snoozeReminderKey(key: string, durationMs: number): Promise<void> {
  await mutateReminderState((prev) => ({
    ...prev,
    snoozedUntil: {
      ...prev.snoozedUntil,
      [key]: Date.now() + durationMs,
    },
  }));
}

export async function dismissReminderKey(key: string): Promise<void> {
  await mutateReminderState((prev) => ({
    ...prev,
    dismissedKeys: {
      ...prev.dismissedKeys,
      [key]: Date.now(),
    },
  }));
}

export async function markReminderNotified(key: string): Promise<void> {
  await mutateReminderState((prev) => ({
    ...prev,
    notifiedKeys: {
      ...prev.notifiedKeys,
      [key]: Date.now(),
    },
  }));
}

export async function recordCollabNotifWatermark(
  timestamp = Date.now()
): Promise<void> {
  await mutateReminderState((prev) => ({
    ...prev,
    collabEnabledAt: prev.collabEnabledAt ?? timestamp,
  }));
}

export const DEFAULT_CURRENCY_KEY = 'tripmate_default_currency';
export const FALLBACK_DEFAULT_CURRENCY = 'SGD';

export function normalizeStoredCurrency(raw?: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  return cleaned.length > 0 ? cleaned : null;
}

export function readStoredDefaultCurrencySync(): string {
  try {
    const val = normalizeStoredCurrency(localStorage.getItem(DEFAULT_CURRENCY_KEY));
    if (val) return val;
  } catch {
    // ignore storage errors
  }
  return FALLBACK_DEFAULT_CURRENCY;
}

export function writeStoredDefaultCurrencySync(code: string): void {
  const normalized = normalizeStoredCurrency(code) ?? FALLBACK_DEFAULT_CURRENCY;
  try {
    localStorage.setItem(DEFAULT_CURRENCY_KEY, normalized);
  } catch {
    // ignore storage errors
  }
}

export async function getStoredDefaultCurrency(): Promise<string> {
  const syncVal = readStoredDefaultCurrencySync();
  try {
    const row = await db.appSettings.get(DEFAULT_CURRENCY_KEY);
    const dbVal = normalizeStoredCurrency(row?.value);
    if (dbVal) return dbVal;
  } catch {
    // ignore Dexie errors
  }
  return syncVal;
}

export async function saveStoredDefaultCurrency(code: string): Promise<string> {
  const normalized = normalizeStoredCurrency(code) ?? FALLBACK_DEFAULT_CURRENCY;
  writeStoredDefaultCurrencySync(normalized);
  try {
    await writeSetting(DEFAULT_CURRENCY_KEY, normalized);
  } catch {
    // ignore Dexie errors
  }
  return normalized;
}

/* ==========================================================================
 * Part 19 Preferences: Display Formats, Invite Defaults, Privacy, App Lock, Auto-Backup
 * ========================================================================== */

export type DateFormatPreference = 'mdy' | 'dmy' | 'iso';
export type TimeFormatPreference = '12h' | '24h';

export interface DisplayPreferences {
  dateFormat: DateFormatPreference;
  timeFormat: TimeFormatPreference;
}

export const DISPLAY_PREFS_KEY = 'tripmate_display_prefs';
export const DEFAULT_DISPLAY_PREFS: DisplayPreferences = {
  dateFormat: 'mdy',
  timeFormat: '12h',
};

const DISPLAY_PREFS_EVENT = 'tripmate:display-prefs-changed';

function sanitizeDisplayPrefs(raw?: unknown): DisplayPreferences {
  if (!raw || typeof raw !== 'object') return DEFAULT_DISPLAY_PREFS;
  const obj = raw as Partial<DisplayPreferences>;
  const dateFormat: DateFormatPreference =
    obj.dateFormat === 'dmy' || obj.dateFormat === 'iso' || obj.dateFormat === 'mdy'
      ? obj.dateFormat
      : DEFAULT_DISPLAY_PREFS.dateFormat;
  const timeFormat: TimeFormatPreference =
    obj.timeFormat === '24h' || obj.timeFormat === '12h'
      ? obj.timeFormat
      : DEFAULT_DISPLAY_PREFS.timeFormat;
  return { dateFormat, timeFormat };
}

export function readDisplayPreferencesSync(): DisplayPreferences {
  if (typeof window === 'undefined') return DEFAULT_DISPLAY_PREFS;
  try {
    const raw = window.localStorage.getItem(DISPLAY_PREFS_KEY);
    if (!raw) return DEFAULT_DISPLAY_PREFS;
    return sanitizeDisplayPrefs(JSON.parse(raw));
  } catch {
    return DEFAULT_DISPLAY_PREFS;
  }
}

export async function updateDisplayPreferences(
  patch: Partial<DisplayPreferences>
): Promise<DisplayPreferences> {
  const next = sanitizeDisplayPrefs({
    ...readDisplayPreferencesSync(),
    ...patch,
  });
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DISPLAY_PREFS_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(DISPLAY_PREFS_EVENT, { detail: next }));
    } catch {
      // ignore storage errors
    }
  }
  try {
    await writeSetting(DISPLAY_PREFS_KEY, next);
  } catch {
    // localStorage mirror saved
  }
  return next;
}

export function useDisplayPreferences(): {
  ready: boolean;
  prefs: DisplayPreferences;
  updateDisplayPreferences: typeof updateDisplayPreferences;
} {
  const [localPrefs, setLocalPrefs] = useState<DisplayPreferences>(readDisplayPreferencesSync);
  const dbRow = useLiveQuery(() => db.appSettings.get(DISPLAY_PREFS_KEY), []);

  useEffect(() => {
    if (dbRow?.value) {
      const sanitized = sanitizeDisplayPrefs(dbRow.value);
      setLocalPrefs(sanitized);
      try {
        window.localStorage.setItem(DISPLAY_PREFS_KEY, JSON.stringify(sanitized));
      } catch {
        // ignore
      }
    }
  }, [dbRow?.value]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleEvent = (e: Event) => {
      const detail = (e as CustomEvent<DisplayPreferences>).detail;
      setLocalPrefs(detail ? sanitizeDisplayPrefs(detail) : readDisplayPreferencesSync());
    };
    window.addEventListener(DISPLAY_PREFS_EVENT, handleEvent);
    return () => window.removeEventListener(DISPLAY_PREFS_EVENT, handleEvent);
  }, []);

  return {
    ready: dbRow !== undefined,
    prefs: localPrefs,
    updateDisplayPreferences,
  };
}

export function formatTimePreference(
  time24?: string,
  options?: { padHour12?: boolean; fallback?: string }
): string {
  if (!time24) return options?.fallback ?? '';
  const parts = time24.split(':');
  if (parts.length < 2) return options?.fallback ?? time24;
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return options?.fallback ?? time24;
  }
  const { timeFormat } = readDisplayPreferencesSync();
  const mm = String(minutes).padStart(2, '0');
  if (timeFormat === '24h') {
    return `${String(hours).padStart(2, '0')}:${mm}`;
  }
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  const hh = options?.padHour12 ? String(h12).padStart(2, '0') : String(h12);
  return `${hh}:${mm} ${period}`;
}

export function formatClockDatePreference(date: Date): string {
  const { timeFormat } = readDisplayPreferencesSync();
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: timeFormat === '12h',
  });
}

function toValidDate(input: string | number | Date): Date | null {
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input;
  }
  if (typeof input === 'number') {
    const d = new Date(input);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const clean = input.replace(/\s*\([^)]*\)/g, '').trim();
  if (!clean) return null;
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(clean)
    ? new Date(`${clean}T00:00:00`)
    : new Date(clean);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toISOParts(date: Date): { y: string; m: string; d: string; shortMonth: string; weekday: string } {
  const y = String(date.getFullYear());
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const shortMonth = date.toLocaleDateString('en-US', { month: 'short' });
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
  return { y, m, d, shortMonth, weekday };
}

export function formatDatePreference(
  input: string | number | Date,
  options?: { includeYear?: boolean; includeWeekday?: boolean }
): string {
  const date = toValidDate(input);
  if (!date) return typeof input === 'string' ? input : '';
  const includeYear = options?.includeYear ?? true;
  const includeWeekday = options?.includeWeekday ?? false;
  const { dateFormat } = readDisplayPreferencesSync();
  const { y, m, d, shortMonth, weekday } = toISOParts(date);
  const dayNum = String(date.getDate());

  let core = '';
  if (dateFormat === 'iso') {
    core = includeYear ? `${y}-${m}-${d}` : `${m}-${d}`;
  } else if (dateFormat === 'dmy') {
    core = includeYear ? `${dayNum} ${shortMonth} ${y}` : `${dayNum} ${shortMonth}`;
  } else {
    core = includeYear ? `${shortMonth} ${dayNum}, ${y}` : `${shortMonth} ${dayNum}`;
  }

  return includeWeekday ? `${weekday}, ${core}` : core;
}

export function formatDateRangePreference(
  startDate: string,
  endDate: string,
  options?: { compactSameMonth?: boolean }
): string {
  const cleanStart = startDate?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
  const cleanEnd = endDate?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
  if (!cleanStart || !cleanEnd) return '';
  const start = toValidDate(cleanStart);
  const end = toValidDate(cleanEnd);
  if (!start || !end) return `${cleanStart} – ${cleanEnd}`;

  const { dateFormat } = readDisplayPreferencesSync();
  if (dateFormat === 'iso') {
    const s = toISOParts(start);
    const e = toISOParts(end);
    return `${s.y}-${s.m}-${s.d} – ${e.y}-${e.m}-${e.d}`;
  }

  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const s = toISOParts(start);
  const e = toISOParts(end);
  const sDay = String(start.getDate());
  const eDay = String(end.getDate());

  if (dateFormat === 'dmy') {
    const startStr = sameYear ? `${sDay} ${s.shortMonth}` : `${sDay} ${s.shortMonth} ${s.y}`;
    const endStr =
      options?.compactSameMonth && sameMonth
        ? `${eDay} ${e.y}`
        : `${eDay} ${e.shortMonth} ${e.y}`;
    return `${startStr} – ${endStr}`;
  }

  const startStr = sameYear ? `${s.shortMonth} ${sDay}` : `${s.shortMonth} ${sDay}, ${s.y}`;
  const endStr =
    options?.compactSameMonth && sameMonth
      ? `${eDay}, ${e.y}`
      : `${e.shortMonth} ${eDay}, ${e.y}`;
  return `${startStr} – ${endStr}`;
}

/* ---------- Default Invite Role & Expiry ---------- */

export interface InviteDefaults {
  defaultRole: 'editor' | 'viewer';
  expiresIn7Days: boolean;
}

export const INVITE_DEFAULTS_KEY = 'tripmate_invite_defaults';
export const DEFAULT_INVITE_DEFAULTS: InviteDefaults = {
  defaultRole: 'editor',
  expiresIn7Days: true,
};

function sanitizeInviteDefaults(raw?: unknown): InviteDefaults {
  if (!raw || typeof raw !== 'object') return DEFAULT_INVITE_DEFAULTS;
  const obj = raw as Partial<InviteDefaults>;
  return {
    defaultRole: obj.defaultRole === 'viewer' ? 'viewer' : 'editor',
    expiresIn7Days: typeof obj.expiresIn7Days === 'boolean' ? obj.expiresIn7Days : true,
  };
}

export function readInviteDefaultsSync(): InviteDefaults {
  if (typeof window === 'undefined') return DEFAULT_INVITE_DEFAULTS;
  try {
    const raw = window.localStorage.getItem(INVITE_DEFAULTS_KEY);
    if (!raw) return DEFAULT_INVITE_DEFAULTS;
    return sanitizeInviteDefaults(JSON.parse(raw));
  } catch {
    return DEFAULT_INVITE_DEFAULTS;
  }
}

export async function updateInviteDefaults(
  patch: Partial<InviteDefaults>
): Promise<InviteDefaults> {
  const next = sanitizeInviteDefaults({
    ...readInviteDefaultsSync(),
    ...patch,
  });
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(INVITE_DEFAULTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  try {
    await writeSetting(INVITE_DEFAULTS_KEY, next);
  } catch {
    // ignore
  }
  return next;
}

export function useInviteDefaults(): {
  prefs: InviteDefaults;
  updateInviteDefaults: typeof updateInviteDefaults;
} {
  const [prefs, setPrefs] = useState<InviteDefaults>(readInviteDefaultsSync);
  const row = useLiveQuery(() => db.appSettings.get(INVITE_DEFAULTS_KEY), []);

  useEffect(() => {
    if (row?.value) {
      const sanitized = sanitizeInviteDefaults(row.value);
      setPrefs(sanitized);
      try {
        window.localStorage.setItem(INVITE_DEFAULTS_KEY, JSON.stringify(sanitized));
      } catch {
        // ignore
      }
    }
  }, [row?.value]);

  const update = useCallback(async (patch: Partial<InviteDefaults>) => {
    const next = await updateInviteDefaults(patch);
    setPrefs(next);
    return next;
  }, []);

  return { prefs, updateInviteDefaults: update };
}

/* ---------- Privacy Mode (Mask Financial Amounts) ---------- */

export const PRIVACY_MODE_KEY = 'tripmate_privacy_mode';
const PRIVACY_MODE_EVENT = 'tripmate:privacy-mode-changed';
let ephemeralPrivacyPeek = false;

export function readPrivacyModeSync(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(PRIVACY_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function readEffectivePrivacyHiddenSync(): boolean {
  return readPrivacyModeSync() && !ephemeralPrivacyPeek;
}

export async function setPrivacyModePreference(enabled: boolean): Promise<boolean> {
  ephemeralPrivacyPeek = false;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PRIVACY_MODE_KEY, String(enabled));
      window.dispatchEvent(new CustomEvent(PRIVACY_MODE_EVENT));
    } catch {
      // ignore
    }
  }
  try {
    await writeSetting(PRIVACY_MODE_KEY, enabled);
  } catch {
    // ignore
  }
  return enabled;
}

export function setPrivacyPeekState(peek: boolean): void {
  ephemeralPrivacyPeek = peek;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PRIVACY_MODE_EVENT));
  }
}

export function maskCurrencyDisplay(formatted: string): string {
  if (!formatted) return '••••';
  const masked = formatted.replace(/[0-9][0-9.,]*/g, '••••');
  return masked === formatted ? '••••' : masked;
}

export function usePrivacyMode() {
  const [privacyMode, setPrivacyState] = useState<boolean>(readPrivacyModeSync);
  const [isPeeking, setIsPeeking] = useState<boolean>(ephemeralPrivacyPeek);
  const row = useLiveQuery(() => db.appSettings.get(PRIVACY_MODE_KEY), []);

  useEffect(() => {
    if (typeof row?.value === 'boolean') {
      setPrivacyState(row.value);
      try {
        window.localStorage.setItem(PRIVACY_MODE_KEY, String(row.value));
      } catch {
        // ignore
      }
    }
  }, [row?.value]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sync = () => {
      setPrivacyState(readPrivacyModeSync());
      setIsPeeking(ephemeralPrivacyPeek);
    };
    window.addEventListener(PRIVACY_MODE_EVENT, sync);
    return () => window.removeEventListener(PRIVACY_MODE_EVENT, sync);
  }, []);

  const effectiveHidden = privacyMode && !isPeeking;

  const maskMoney = useCallback(
    (formatted: string) => (effectiveHidden ? maskCurrencyDisplay(formatted) : formatted),
    [effectiveHidden]
  );

  return {
    privacyMode,
    isPeeking,
    effectiveHidden,
    setPrivacyMode: setPrivacyModePreference,
    togglePeek: () => setPrivacyPeekState(!ephemeralPrivacyPeek),
    maskMoney,
  };
}

/* ---------- App Lock (Biometric / PIN) ---------- */

export interface AppLockConfig {
  enabled: boolean;
  useBiometric: boolean;
  pinHash?: string;
  credentialId?: string;
  lockOnBackground: boolean;
  updatedAt: number;
}

export const APP_LOCK_KEY = 'tripmate_app_lock_v1';
const APP_LOCK_NOW_EVENT = 'tripmate:app-lock-now';
const APP_LOCK_CHANGE_EVENT = 'tripmate:app-lock-changed';

export const DEFAULT_APP_LOCK_CONFIG: AppLockConfig = {
  enabled: false,
  useBiometric: false,
  lockOnBackground: true,
  updatedAt: 0,
};

function sanitizeAppLockConfig(raw: unknown): AppLockConfig {
  if (!raw || typeof raw !== 'object') return DEFAULT_APP_LOCK_CONFIG;
  const obj = raw as Partial<AppLockConfig>;
  return {
    enabled: Boolean(obj.enabled && obj.pinHash),
    useBiometric: Boolean(obj.useBiometric && obj.credentialId),
    pinHash: typeof obj.pinHash === 'string' && obj.pinHash ? obj.pinHash : undefined,
    credentialId:
      typeof obj.credentialId === 'string' && obj.credentialId ? obj.credentialId : undefined,
    lockOnBackground: typeof obj.lockOnBackground === 'boolean' ? obj.lockOnBackground : true,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : 0,
  };
}

export function readAppLockConfigSync(): AppLockConfig {
  if (typeof window === 'undefined') return DEFAULT_APP_LOCK_CONFIG;
  try {
    const raw = window.localStorage.getItem(APP_LOCK_KEY);
    if (!raw) return DEFAULT_APP_LOCK_CONFIG;
    return sanitizeAppLockConfig(JSON.parse(raw));
  } catch {
    return DEFAULT_APP_LOCK_CONFIG;
  }
}

export async function writeAppLockConfig(config: AppLockConfig): Promise<AppLockConfig> {
  const clean = sanitizeAppLockConfig({ ...config, updatedAt: Date.now() });
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(APP_LOCK_KEY, JSON.stringify(clean));
      window.dispatchEvent(new CustomEvent(APP_LOCK_CHANGE_EVENT, { detail: clean }));
    } catch {
      // ignore
    }
  }
  try {
    await writeSetting(APP_LOCK_KEY, clean);
  } catch {
    // ignore
  }
  return clean;
}

export function useAppLockConfig(): AppLockConfig {
  const [config, setConfig] = useState<AppLockConfig>(readAppLockConfigSync);
  const record = useLiveQuery(() => db.appSettings.get(APP_LOCK_KEY), []);

  useEffect(() => {
    if (record?.value) {
      const sanitized = sanitizeAppLockConfig(record.value);
      setConfig(sanitized);
      try {
        window.localStorage.setItem(APP_LOCK_KEY, JSON.stringify(sanitized));
      } catch {
        // ignore
      }
    }
  }, [record?.value]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handle = (e: Event) => {
      const detail = (e as CustomEvent<AppLockConfig>).detail;
      setConfig(detail ? sanitizeAppLockConfig(detail) : readAppLockConfigSync());
    };
    window.addEventListener(APP_LOCK_CHANGE_EVENT, handle);
    return () => window.removeEventListener(APP_LOCK_CHANGE_EVENT, handle);
  }, []);

  return config;
}

export function triggerAppLockNow(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APP_LOCK_NOW_EVENT));
  }
}

export function subscribeAppLockTrigger(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(APP_LOCK_NOW_EVENT, callback);
  return () => window.removeEventListener(APP_LOCK_NOW_EVENT, callback);
}

/* ---------- Auto-Backup Preferences & Local Snapshot ---------- */

export type AutoBackupFrequencyDays = 1 | 7 | 30;

export interface AutoBackupPreferences {
  enabled: boolean;
  frequencyDays: AutoBackupFrequencyDays;
  lastAutoBackupAt: number | null;
}

export interface AutoBackupSnapshot {
  createdAt: number;
  tripCount: number;
  placeCount: number;
  expenseCount: number;
  checklistCount: number;
  jsonText: string;
}

export const AUTO_BACKUP_PREFS_KEY = 'tripmate_auto_backup_prefs';
export const AUTO_BACKUP_SNAPSHOT_KEY = 'tripmate_auto_backup_snapshot';

export const DEFAULT_AUTO_BACKUP_PREFS: AutoBackupPreferences = {
  enabled: false,
  frequencyDays: 7,
  lastAutoBackupAt: null,
};

function sanitizeAutoBackupPrefs(raw?: unknown): AutoBackupPreferences {
  if (!raw || typeof raw !== 'object') return DEFAULT_AUTO_BACKUP_PREFS;
  const obj = raw as Partial<AutoBackupPreferences>;
  const freq: AutoBackupFrequencyDays =
    obj.frequencyDays === 1 || obj.frequencyDays === 30 || obj.frequencyDays === 7
      ? obj.frequencyDays
      : 7;
  return {
    enabled: Boolean(obj.enabled),
    frequencyDays: freq,
    lastAutoBackupAt:
      typeof obj.lastAutoBackupAt === 'number' ? obj.lastAutoBackupAt : null,
  };
}

export async function getAutoBackupPreferences(): Promise<AutoBackupPreferences> {
  const stored = await readSetting<Partial<AutoBackupPreferences>>(
    AUTO_BACKUP_PREFS_KEY,
    {}
  );
  return sanitizeAutoBackupPrefs(stored);
}

export async function updateAutoBackupPreferences(
  patch: Partial<AutoBackupPreferences>
): Promise<AutoBackupPreferences> {
  const current = await getAutoBackupPreferences();
  const next = sanitizeAutoBackupPrefs({ ...current, ...patch });
  await writeSetting(AUTO_BACKUP_PREFS_KEY, next);
  return next;
}

export function useAutoBackupPreferences(): {
  ready: boolean;
  prefs: AutoBackupPreferences;
} {
  const query = useLiveQuery(async () => {
    const prefs = await getAutoBackupPreferences();
    return { ready: true as const, prefs };
  }, []);
  return {
    ready: query?.ready ?? false,
    prefs: query?.prefs ?? DEFAULT_AUTO_BACKUP_PREFS,
  };
}

export async function saveAutoBackupSnapshot(
  snapshot: AutoBackupSnapshot
): Promise<void> {
  await writeSetting(AUTO_BACKUP_SNAPSHOT_KEY, snapshot);
}

export async function getAutoBackupSnapshot(): Promise<AutoBackupSnapshot | null> {
  const row = await db.appSettings.get(AUTO_BACKUP_SNAPSHOT_KEY);
  if (!row?.value || typeof row.value !== 'object') return null;
  const obj = row.value as Partial<AutoBackupSnapshot>;
  if (typeof obj.jsonText !== 'string' || typeof obj.createdAt !== 'number') return null;
  return {
    createdAt: obj.createdAt,
    tripCount: typeof obj.tripCount === 'number' ? obj.tripCount : 0,
    placeCount: typeof obj.placeCount === 'number' ? obj.placeCount : 0,
    expenseCount: typeof obj.expenseCount === 'number' ? obj.expenseCount : 0,
    checklistCount: typeof obj.checklistCount === 'number' ? obj.checklistCount : 0,
    jsonText: obj.jsonText,
  };
}

export function useAutoBackupSnapshot(): AutoBackupSnapshot | null {
  const row = useLiveQuery(() => db.appSettings.get(AUTO_BACKUP_SNAPSHOT_KEY), []);
  if (!row?.value || typeof row.value !== 'object') return null;
  const obj = row.value as Partial<AutoBackupSnapshot>;
  if (typeof obj.jsonText !== 'string' || typeof obj.createdAt !== 'number') return null;
  return {
    createdAt: obj.createdAt,
    tripCount: typeof obj.tripCount === 'number' ? obj.tripCount : 0,
    placeCount: typeof obj.placeCount === 'number' ? obj.placeCount : 0,
    expenseCount: typeof obj.expenseCount === 'number' ? obj.expenseCount : 0,
    checklistCount: typeof obj.checklistCount === 'number' ? obj.checklistCount : 0,
    jsonText: obj.jsonText,
  };
}

