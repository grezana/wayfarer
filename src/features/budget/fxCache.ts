import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Trip } from '../../db';
import {
  formatRateInputValue,
  getDefaultRatesForBase,
  normalizeCurrencyCode,
  USD_REFERENCE_RATES,
} from '../expenses/expenseCategories';

export type FxRateSource = 'live' | 'saved' | 'reference';

export interface CachedBaseRates {
  baseCurrency: string;
  rates: Record<string, number>;
  asOf: number;
  source: FxRateSource;
}

export interface TripFxLockMeta {
  baseCurrency: string;
  asOf: number;
  locked: boolean;
  source: FxRateSource;
}

export interface FxOfflineCacheState {
  byBase: Record<string, CachedBaseRates>;
  byTripKey: Record<string, TripFxLockMeta>;
}

const FX_CACHE_KEY = 'tripmate_fx_cache_v1';
const FX_CACHE_LOCAL_KEY = 'tripmate_fx_cache_v1';

const EMPTY_FX_CACHE: FxOfflineCacheState = {
  byBase: {},
  byTripKey: {},
};

function sanitizeRatesMap(
  raw: unknown,
  baseCurrency: string
): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const base = normalizeCurrencyCode(baseCurrency);
  const out: Record<string, number> = {};
  Object.entries(raw as Record<string, unknown>).forEach(([rawCode, val]) => {
    const code = normalizeCurrencyCode(rawCode, '');
    const num = Number(val);
    if (code && code !== base && Number.isFinite(num) && num > 0) {
      out[code] = num;
    }
  });
  return out;
}

function sanitizeCacheState(raw: unknown): FxOfflineCacheState {
  if (!raw || typeof raw !== 'object') return EMPTY_FX_CACHE;
  const obj = raw as Partial<FxOfflineCacheState>;
  const byBase: Record<string, CachedBaseRates> = {};
  const byTripKey: Record<string, TripFxLockMeta> = {};

  if (obj.byBase && typeof obj.byBase === 'object') {
    Object.entries(obj.byBase).forEach(([rawBase, entry]) => {
      if (!entry || typeof entry !== 'object') return;
      const base = normalizeCurrencyCode(entry.baseCurrency || rawBase, '');
      if (!base) return;
      const rates = sanitizeRatesMap(entry.rates, base);
      const asOf = Number(entry.asOf);
      const source: FxRateSource =
        entry.source === 'live' || entry.source === 'reference' ? entry.source : 'saved';
      if (Object.keys(rates).length > 0 && Number.isFinite(asOf) && asOf > 0) {
        byBase[base] = { baseCurrency: base, rates, asOf, source };
      }
    });
  }

  if (obj.byTripKey && typeof obj.byTripKey === 'object') {
    Object.entries(obj.byTripKey).forEach(([key, meta]) => {
      if (!key || !meta || typeof meta !== 'object') return;
      const baseCurrency = normalizeCurrencyCode(meta.baseCurrency, 'SGD');
      const asOf = Number(meta.asOf);
      const source: FxRateSource =
        meta.source === 'live' || meta.source === 'reference' ? meta.source : 'saved';
      if (Number.isFinite(asOf) && asOf > 0) {
        byTripKey[key] = {
          baseCurrency,
          asOf,
          locked: meta.locked !== false,
          source,
        };
      }
    });
  }

  return { byBase, byTripKey };
}

export function readLocalFxCache(): FxOfflineCacheState {
  if (typeof window === 'undefined') return EMPTY_FX_CACHE;
  try {
    const raw = window.localStorage.getItem(FX_CACHE_LOCAL_KEY);
    if (!raw) return EMPTY_FX_CACHE;
    return sanitizeCacheState(JSON.parse(raw));
  } catch {
    return EMPTY_FX_CACHE;
  }
}

async function readCombinedFxCache(): Promise<FxOfflineCacheState> {
  const local = readLocalFxCache();
  try {
    const row = await db.appSettings.get(FX_CACHE_KEY);
    if (!row?.value) return local;
    const dbState = sanitizeCacheState(row.value);
    return {
      byBase: { ...local.byBase, ...dbState.byBase },
      byTripKey: { ...local.byTripKey, ...dbState.byTripKey },
    };
  } catch {
    return local;
  }
}

async function writeFxCacheState(nextState: FxOfflineCacheState): Promise<void> {
  const normalized = sanitizeCacheState(nextState);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FX_CACHE_LOCAL_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota issues
    }
  }
  try {
    await db.appSettings.put({
      key: FX_CACHE_KEY,
      value: normalized,
      updatedAt: Date.now(),
    });
  } catch {
    // Ignore IndexedDB transient errors if local mirror succeeded
  }
}

export function getTripFxCacheKeys(
  trip: Pick<Trip, 'id' | 'cloudId'> | null | undefined
): string[] {
  if (!trip) return [];
  const keys: string[] = [];
  if (trip.cloudId) keys.push(`cloud:${trip.cloudId}`);
  if (trip.id !== undefined) keys.push(`local:${trip.id}`);
  return keys;
}

export function getTripFxLockMeta(
  cache: FxOfflineCacheState,
  trip: Pick<Trip, 'id' | 'cloudId'> | null | undefined
): TripFxLockMeta | null {
  for (const key of getTripFxCacheKeys(trip)) {
    const found = cache.byTripKey[key];
    if (found) return found;
  }
  return null;
}

export function useFxCacheState(): FxOfflineCacheState {
  const dbRecord = useLiveQuery(() => db.appSettings.get(FX_CACHE_KEY), []);
  const local = readLocalFxCache();
  if (!dbRecord?.value) return local;
  const dbState = sanitizeCacheState(dbRecord.value);
  return {
    byBase: { ...local.byBase, ...dbState.byBase },
    byTripKey: { ...local.byTripKey, ...dbState.byTripKey },
  };
}

export async function recordTripFxRatesAsOf(
  trip: Pick<Trip, 'id' | 'cloudId'>,
  baseCurrency: string,
  rates: Record<string, number>,
  source: FxRateSource,
  asOf = Date.now(),
  locked = true
): Promise<void> {
  const base = normalizeCurrencyCode(baseCurrency);
  const cleanRates = sanitizeRatesMap(rates, base);
  const current = await readCombinedFxCache();
  const nextByBase = { ...current.byBase };
  if (Object.keys(cleanRates).length > 0) {
    nextByBase[base] = {
      baseCurrency: base,
      rates: {
        ...(nextByBase[base]?.rates ?? {}),
        ...cleanRates,
      },
      asOf,
      source,
    };
  }

  const nextByTripKey = { ...current.byTripKey };
  const meta: TripFxLockMeta = {
    baseCurrency: base,
    asOf,
    locked,
    source,
  };
  getTripFxCacheKeys(trip).forEach((key) => {
    nextByTripKey[key] = meta;
  });

  await writeFxCacheState({
    byBase: nextByBase,
    byTripKey: nextByTripKey,
  });
}

export interface FetchFxRatesResult {
  rates: Record<string, number>;
  asOf: number;
  source: FxRateSource;
  fromCache: boolean;
}

interface OpenExchangeApiResponse {
  result?: string;
  rates?: Record<string, number>;
  time_last_update_unix?: number;
}

export async function fetchLiveFxRatesWithOfflineCache(
  baseCurrency: string
): Promise<FetchFxRatesResult> {
  const base = normalizeCurrencyCode(baseCurrency);
  const isOffline =
    typeof navigator !== 'undefined' && navigator.onLine === false;

  if (!isOffline) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch(
        `https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`,
        { signal: controller.signal }
      );
      if (res.ok) {
        const data = (await res.json()) as OpenExchangeApiResponse;
        if (data?.rates && typeof data.rates === 'object') {
          const filtered: Record<string, number> = {};
          Object.entries(data.rates).forEach(([rawCode, val]) => {
            const code = normalizeCurrencyCode(rawCode, '');
            if (
              code &&
              code !== base &&
              typeof val === 'number' &&
              Number.isFinite(val) &&
              val > 0 &&
              (code in USD_REFERENCE_RATES || code.length === 3)
            ) {
              filtered[code] = formatRateInputValue(val);
            }
          });
          if (Object.keys(filtered).length > 0) {
            const asOf = Date.now();
            const current = await readCombinedFxCache();
            await writeFxCacheState({
              ...current,
              byBase: {
                ...current.byBase,
                [base]: {
                  baseCurrency: base,
                  rates: filtered,
                  asOf,
                  source: 'live',
                },
              },
            });
            return {
              rates: filtered,
              asOf,
              source: 'live',
              fromCache: false,
            };
          }
        }
      }
    } catch {
      // Fall through to offline cache
    } finally {
      window.clearTimeout(timer);
    }
  }

  const cachedState = await readCombinedFxCache();
  const cachedBase = cachedState.byBase[base];
  if (cachedBase && Object.keys(cachedBase.rates).length > 0) {
    return {
      rates: cachedBase.rates,
      asOf: cachedBase.asOf,
      source: cachedBase.source,
      fromCache: true,
    };
  }

  return {
    rates: getDefaultRatesForBase(base),
    asOf: Date.now(),
    source: 'reference',
    fromCache: true,
  };
}

export function formatRatesAsOfLabel(asOf?: number | null): string {
  if (!asOf || !Number.isFinite(asOf) || asOf <= 0) {
    return 'Not locked yet';
  }
  const date = new Date(asOf);
  if (Number.isNaN(date.getTime())) {
    return 'Saved offline';
  }
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const timeText = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  if (sameDay) {
    return `Today, ${timeText}`;
  }

  const dateText = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  return `${dateText}, ${timeText}`;
}
