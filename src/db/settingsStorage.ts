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
  backup: boolean;
}

export interface ReminderRuntimeState {
  lastBackupAt: number | null;
  snoozedUntil: Record<string, number>;
  dismissedKeys: Record<string, number>;
  notifiedKeys: Record<string, number>;
}

export const DEFAULT_REMINDER_PREFS: ReminderPreferences = {
  masterEnabled: true,
  permissionPromptShown: false,
  checkin: true,
  packing: true,
  budget: true,
  backup: true,
};

export const DEFAULT_REMINDER_STATE: ReminderRuntimeState = {
  lastBackupAt: null,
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
