import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Expense, type ExpenseCategory } from '../../db';

export type PaymentMethod = 'card' | 'cash';

export interface ExpenseReceiptThumbnail {
  dataUrl: string;
  fileName: string;
  sizeBytes: number;
  updatedAt: number;
}

export interface ExpenseExtrasRecord {
  paymentMethod?: PaymentMethod;
  receipt?: ExpenseReceiptThumbnail;
  updatedAt: number;
}

export interface QuickAddPreferences {
  lastCurrency?: string;
  lastCategory?: ExpenseCategory;
  lastPaymentMethod?: PaymentMethod;
  updatedAt: number;
}

const QUICK_ADD_PREFS_KEY = 'tripmate_quick_add_prefs_v1';
const EXPENSE_EXTRAS_KEY = 'tripmate_expense_extras_v1';

const VALID_CATEGORIES = new Set<ExpenseCategory>([
  'food',
  'lodging',
  'flights',
  'transit',
  'activities',
  'shopping',
  'other',
]);

function readLocalPrefs(): QuickAddPreferences {
  if (typeof window === 'undefined') return { updatedAt: 0 };
  try {
    const raw = window.localStorage.getItem(QUICK_ADD_PREFS_KEY);
    if (!raw) return { updatedAt: 0 };
    const parsed = JSON.parse(raw) as Partial<QuickAddPreferences>;
    return {
      lastCurrency:
        typeof parsed.lastCurrency === 'string' && parsed.lastCurrency.trim()
          ? parsed.lastCurrency.trim().toUpperCase()
          : undefined,
      lastCategory:
        parsed.lastCategory && VALID_CATEGORIES.has(parsed.lastCategory)
          ? parsed.lastCategory
          : undefined,
      lastPaymentMethod:
        parsed.lastPaymentMethod === 'cash' || parsed.lastPaymentMethod === 'card'
          ? parsed.lastPaymentMethod
          : undefined,
      updatedAt: Number(parsed.updatedAt) || 0,
    };
  } catch {
    return { updatedAt: 0 };
  }
}

function writeLocalPrefs(prefs: QuickAddPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUICK_ADD_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota issues
  }
}

export function useQuickAddPreferences(): QuickAddPreferences {
  const dbRecord = useLiveQuery(() => db.appSettings.get(QUICK_ADD_PREFS_KEY), []);
  const local = readLocalPrefs();
  if (!dbRecord?.value || typeof dbRecord.value !== 'object') {
    return local;
  }
  const val = dbRecord.value as Partial<QuickAddPreferences>;
  return {
    lastCurrency:
      typeof val.lastCurrency === 'string' && val.lastCurrency.trim()
        ? val.lastCurrency.trim().toUpperCase()
        : local.lastCurrency,
    lastCategory:
      val.lastCategory && VALID_CATEGORIES.has(val.lastCategory)
        ? val.lastCategory
        : local.lastCategory,
    lastPaymentMethod:
      val.lastPaymentMethod === 'cash' || val.lastPaymentMethod === 'card'
        ? val.lastPaymentMethod
        : local.lastPaymentMethod,
    updatedAt: Number(val.updatedAt) || local.updatedAt || 0,
  };
}

export async function saveQuickAddPreferences(patch: {
  lastCurrency?: string;
  lastCategory?: ExpenseCategory;
  lastPaymentMethod?: PaymentMethod;
}): Promise<void> {
  const current = readLocalPrefs();
  const next: QuickAddPreferences = {
    lastCurrency:
      patch.lastCurrency?.trim().toUpperCase() || current.lastCurrency,
    lastCategory:
      patch.lastCategory && VALID_CATEGORIES.has(patch.lastCategory)
        ? patch.lastCategory
        : current.lastCategory,
    lastPaymentMethod:
      patch.lastPaymentMethod ?? current.lastPaymentMethod ?? 'card',
    updatedAt: Date.now(),
  };
  writeLocalPrefs(next);
  try {
    await db.appSettings.put({
      key: QUICK_ADD_PREFS_KEY,
      value: next,
      updatedAt: next.updatedAt,
    });
  } catch {
    // Local fallback already persisted
  }
}

export type ExpenseExtrasMap = Record<string, ExpenseExtrasRecord>;

function sanitizeExtrasMap(raw: unknown): ExpenseExtrasMap {
  if (!raw || typeof raw !== 'object') return {};
  const out: ExpenseExtrasMap = {};
  Object.entries(raw as Record<string, unknown>).forEach(([key, value]) => {
    if (!key || !value || typeof value !== 'object') return;
    const item = value as Partial<ExpenseExtrasRecord>;
    const paymentMethod =
      item.paymentMethod === 'cash' || item.paymentMethod === 'card'
        ? item.paymentMethod
        : undefined;
    const receipt =
      item.receipt &&
      typeof item.receipt === 'object' &&
      typeof item.receipt.dataUrl === 'string' &&
      item.receipt.dataUrl.startsWith('data:image/')
        ? {
            dataUrl: item.receipt.dataUrl,
            fileName:
              typeof item.receipt.fileName === 'string'
                ? item.receipt.fileName
                : 'receipt.jpg',
            sizeBytes: Number(item.receipt.sizeBytes) || 0,
            updatedAt: Number(item.receipt.updatedAt) || Date.now(),
          }
        : undefined;

    if (paymentMethod || receipt) {
      out[key] = {
        paymentMethod,
        receipt,
        updatedAt: Number(item.updatedAt) || Date.now(),
      };
    }
  });
  return out;
}

export function getExpenseExtrasKeys(
  expense: Pick<Expense, 'id' | 'cloudId'> | number | null | undefined
): string[] {
  if (expense === null || expense === undefined) return [];
  if (typeof expense === 'number') {
    return [`local:${expense}`];
  }
  const keys: string[] = [];
  if (expense.cloudId) keys.push(`cloud:${expense.cloudId}`);
  if (expense.id !== undefined) keys.push(`local:${expense.id}`);
  return keys;
}

export function resolveExpenseExtras(
  map: ExpenseExtrasMap,
  expense: Pick<Expense, 'id' | 'cloudId'> | null | undefined
): ExpenseExtrasRecord | null {
  for (const key of getExpenseExtrasKeys(expense)) {
    const found = map[key];
    if (found) return found;
  }
  return null;
}

export function useExpenseExtrasMap(): ExpenseExtrasMap {
  const dbRecord = useLiveQuery(() => db.appSettings.get(EXPENSE_EXTRAS_KEY), []);
  if (!dbRecord?.value) return {};
  return sanitizeExtrasMap(dbRecord.value);
}

export async function saveExpenseExtras(
  expense: Pick<Expense, 'id' | 'cloudId'> | number,
  patch: {
    paymentMethod?: PaymentMethod;
    receipt?: ExpenseReceiptThumbnail | null;
  }
): Promise<void> {
  const keys = getExpenseExtrasKeys(expense);
  if (keys.length === 0) return;

  const existingRow = await db.appSettings.get(EXPENSE_EXTRAS_KEY);
  const nextMap = sanitizeExtrasMap(existingRow?.value);
  const now = Date.now();

  let current: ExpenseExtrasRecord = { updatedAt: now };
  for (const k of keys) {
    if (nextMap[k]) {
      current = nextMap[k];
      break;
    }
  }

  const nextRecord: ExpenseExtrasRecord = {
    paymentMethod: patch.paymentMethod ?? current.paymentMethod ?? 'card',
    receipt:
      patch.receipt === null
        ? undefined
        : patch.receipt !== undefined
          ? patch.receipt
          : current.receipt,
    updatedAt: now,
  };

  for (const k of keys) {
    nextMap[k] = nextRecord;
  }

  await db.appSettings.put({
    key: EXPENSE_EXTRAS_KEY,
    value: nextMap,
    updatedAt: now,
  });
}

export async function deleteExpenseExtras(
  expense: Pick<Expense, 'id' | 'cloudId'>
): Promise<void> {
  const keys = getExpenseExtrasKeys(expense);
  if (keys.length === 0) return;

  const existingRow = await db.appSettings.get(EXPENSE_EXTRAS_KEY);
  if (!existingRow?.value) return;
  const nextMap = sanitizeExtrasMap(existingRow.value);
  let changed = false;
  for (const k of keys) {
    if (k in nextMap) {
      delete nextMap[k];
      changed = true;
    }
  }
  if (!changed) return;
  await db.appSettings.put({
    key: EXPENSE_EXTRAS_KEY,
    value: nextMap,
    updatedAt: Date.now(),
  });
}

export async function compressReceiptImageFile(
  file: File
): Promise<ExpenseReceiptThumbnail> {
  const readAsDataUrl = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(blob);
    });

  const rawDataUrl = await readAsDataUrl(file);
  if (typeof document === 'undefined') {
    return {
      dataUrl: rawDataUrl,
      fileName: file.name || 'receipt.jpg',
      sizeBytes: file.size,
      updatedAt: Date.now(),
    };
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image'));
      el.src = rawDataUrl;
    });

    const MAX_DIM = 900;
    const scale = Math.min(1, MAX_DIM / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || 1) * scale));
    const height = Math.max(1, Math.round((img.height || 1) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas unavailable');
    }
    ctx.drawImage(img, 0, 0, width, height);
    const compressedUrl = canvas.toDataURL('image/jpeg', 0.78);
    const estimatedBytes = Math.round((compressedUrl.length * 3) / 4);

    return {
      dataUrl: compressedUrl,
      fileName: file.name || 'receipt.jpg',
      sizeBytes: estimatedBytes,
      updatedAt: Date.now(),
    };
  } catch {
    return {
      dataUrl: rawDataUrl,
      fileName: file.name || 'receipt.jpg',
      sizeBytes: file.size,
      updatedAt: Date.now(),
    };
  }
}
