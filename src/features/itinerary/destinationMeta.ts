import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Place, type Trip } from '../../db';
import { hasValidCoordinates } from './mapMarkers';

export type WeatherIconKind =
  | 'sun'
  | 'cloud-sun'
  | 'cloud'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'fog';

export interface DayWeatherSummary {
  dateISO: string;
  tempMaxC: number;
  tempMinC: number;
  weatherCode: number;
  label: string;
  icon: WeatherIconKind;
  precipProb?: number;
}

export interface TripWeatherCacheEntry {
  tripKey: string;
  destination: string;
  lat?: number;
  lng?: number;
  timezone?: string;
  utcOffsetSeconds?: number;
  fetchedAt: number;
  daily: Record<string, DayWeatherSummary>;
}

interface WeatherCacheStore {
  byTripKey: Record<string, TripWeatherCacheEntry>;
}

const WEATHER_CACHE_KEY = 'tripmate_itinerary_weather_v1';
const WEATHER_STALE_MS = 3 * 60 * 60 * 1000;
const NETWORK_TIMEOUT_MS = 4500;

const EMPTY_CACHE_STORE: WeatherCacheStore = {
  byTripKey: {},
};

const DESTINATION_TIMEZONE_MAP: Array<[string, string]> = [
  ['tokyo', 'Asia/Tokyo'],
  ['kyoto', 'Asia/Tokyo'],
  ['osaka', 'Asia/Tokyo'],
  ['sapporo', 'Asia/Tokyo'],
  ['fukuoka', 'Asia/Tokyo'],
  ['okinawa', 'Asia/Tokyo'],
  ['nara', 'Asia/Tokyo'],
  ['japan', 'Asia/Tokyo'],
  ['seoul', 'Asia/Seoul'],
  ['busan', 'Asia/Seoul'],
  ['jeju', 'Asia/Seoul'],
  ['korea', 'Asia/Seoul'],
  ['singapore', 'Asia/Singapore'],
  ['bangkok', 'Asia/Bangkok'],
  ['chiang mai', 'Asia/Bangkok'],
  ['phuket', 'Asia/Bangkok'],
  ['krabi', 'Asia/Bangkok'],
  ['thailand', 'Asia/Bangkok'],
  ['hanoi', 'Asia/Ho_Chi_Minh'],
  ['ho chi minh', 'Asia/Ho_Chi_Minh'],
  ['saigon', 'Asia/Ho_Chi_Minh'],
  ['da nang', 'Asia/Ho_Chi_Minh'],
  ['vietnam', 'Asia/Ho_Chi_Minh'],
  ['bali', 'Asia/Makassar'],
  ['denpasar', 'Asia/Makassar'],
  ['ubud', 'Asia/Makassar'],
  ['jakarta', 'Asia/Jakarta'],
  ['indonesia', 'Asia/Jakarta'],
  ['kuala lumpur', 'Asia/Kuala_Lumpur'],
  ['penang', 'Asia/Kuala_Lumpur'],
  ['malaysia', 'Asia/Kuala_Lumpur'],
  ['manila', 'Asia/Manila'],
  ['cebu', 'Asia/Manila'],
  ['philippines', 'Asia/Manila'],
  ['taipei', 'Asia/Taipei'],
  ['taiwan', 'Asia/Taipei'],
  ['hong kong', 'Asia/Hong_Kong'],
  ['macau', 'Asia/Macau'],
  ['shanghai', 'Asia/Shanghai'],
  ['beijing', 'Asia/Shanghai'],
  ['shenzhen', 'Asia/Shanghai'],
  ['chengdu', 'Asia/Shanghai'],
  ['china', 'Asia/Shanghai'],
  ['mumbai', 'Asia/Kolkata'],
  ['delhi', 'Asia/Kolkata'],
  ['bengaluru', 'Asia/Kolkata'],
  ['bangalore', 'Asia/Kolkata'],
  ['india', 'Asia/Kolkata'],
  ['colombo', 'Asia/Colombo'],
  ['sri lanka', 'Asia/Colombo'],
  ['kathmandu', 'Asia/Kathmandu'],
  ['nepal', 'Asia/Kathmandu'],
  ['maldives', 'Indian/Maldives'],
  ['male', 'Indian/Maldives'],
  ['dubai', 'Asia/Dubai'],
  ['abu dhabi', 'Asia/Dubai'],
  ['uae', 'Asia/Dubai'],
  ['doha', 'Asia/Qatar'],
  ['istanbul', 'Europe/Istanbul'],
  ['turkey', 'Europe/Istanbul'],
  ['athens', 'Europe/Athens'],
  ['santorini', 'Europe/Athens'],
  ['greece', 'Europe/Athens'],
  ['london', 'Europe/London'],
  ['edinburgh', 'Europe/London'],
  ['manchester', 'Europe/London'],
  ['united kingdom', 'Europe/London'],
  ['uk', 'Europe/London'],
  ['dublin', 'Europe/Dublin'],
  ['ireland', 'Europe/Dublin'],
  ['lisbon', 'Europe/Lisbon'],
  ['porto', 'Europe/Lisbon'],
  ['portugal', 'Europe/Lisbon'],
  ['paris', 'Europe/Paris'],
  ['nice', 'Europe/Paris'],
  ['lyon', 'Europe/Paris'],
  ['france', 'Europe/Paris'],
  ['madrid', 'Europe/Madrid'],
  ['barcelona', 'Europe/Madrid'],
  ['seville', 'Europe/Madrid'],
  ['spain', 'Europe/Madrid'],
  ['rome', 'Europe/Rome'],
  ['milan', 'Europe/Rome'],
  ['venice', 'Europe/Rome'],
  ['florence', 'Europe/Rome'],
  ['naples', 'Europe/Rome'],
  ['italy', 'Europe/Rome'],
  ['amsterdam', 'Europe/Amsterdam'],
  ['netherlands', 'Europe/Amsterdam'],
  ['brussels', 'Europe/Brussels'],
  ['belgium', 'Europe/Brussels'],
  ['zurich', 'Europe/Zurich'],
  ['geneva', 'Europe/Zurich'],
  ['interlaken', 'Europe/Zurich'],
  ['switzerland', 'Europe/Zurich'],
  ['berlin', 'Europe/Berlin'],
  ['munich', 'Europe/Berlin'],
  ['frankfurt', 'Europe/Berlin'],
  ['germany', 'Europe/Berlin'],
  ['vienna', 'Europe/Vienna'],
  ['salzburg', 'Europe/Vienna'],
  ['austria', 'Europe/Vienna'],
  ['prague', 'Europe/Prague'],
  ['czech', 'Europe/Prague'],
  ['copenhagen', 'Europe/Copenhagen'],
  ['denmark', 'Europe/Copenhagen'],
  ['stockholm', 'Europe/Stockholm'],
  ['sweden', 'Europe/Stockholm'],
  ['oslo', 'Europe/Oslo'],
  ['bergen', 'Europe/Oslo'],
  ['norway', 'Europe/Oslo'],
  ['helsinki', 'Europe/Helsinki'],
  ['finland', 'Europe/Helsinki'],
  ['reykjavik', 'Atlantic/Reykjavik'],
  ['iceland', 'Atlantic/Reykjavik'],
  ['cairo', 'Africa/Cairo'],
  ['egypt', 'Africa/Cairo'],
  ['marrakech', 'Africa/Casablanca'],
  ['casablanca', 'Africa/Casablanca'],
  ['morocco', 'Africa/Casablanca'],
  ['cape town', 'Africa/Johannesburg'],
  ['johannesburg', 'Africa/Johannesburg'],
  ['south africa', 'Africa/Johannesburg'],
  ['nairobi', 'Africa/Nairobi'],
  ['kenya', 'Africa/Nairobi'],
  ['new york', 'America/New_York'],
  ['nyc', 'America/New_York'],
  ['boston', 'America/New_York'],
  ['miami', 'America/New_York'],
  ['orlando', 'America/New_York'],
  ['washington', 'America/New_York'],
  ['toronto', 'America/Toronto'],
  ['montreal', 'America/Toronto'],
  ['chicago', 'America/Chicago'],
  ['austin', 'America/Chicago'],
  ['mexico city', 'America/Mexico_City'],
  ['cancun', 'America/Cancun'],
  ['denver', 'America/Denver'],
  ['banff', 'America/Edmonton'],
  ['calgary', 'America/Edmonton'],
  ['los angeles', 'America/Los_Angeles'],
  ['san francisco', 'America/Los_Angeles'],
  ['seattle', 'America/Los_Angeles'],
  ['las vegas', 'America/Los_Angeles'],
  ['san diego', 'America/Los_Angeles'],
  ['vancouver', 'America/Vancouver'],
  ['honolulu', 'Pacific/Honolulu'],
  ['maui', 'Pacific/Honolulu'],
  ['hawaii', 'Pacific/Honolulu'],
  ['anchorage', 'America/Anchorage'],
  ['alaska', 'America/Anchorage'],
  ['lima', 'America/Lima'],
  ['cusco', 'America/Lima'],
  ['peru', 'America/Lima'],
  ['bogota', 'America/Bogota'],
  ['santiago', 'America/Santiago'],
  ['buenos aires', 'America/Argentina/Buenos_Aires'],
  ['rio de janeiro', 'America/Sao_Paulo'],
  ['sao paulo', 'America/Sao_Paulo'],
  ['brazil', 'America/Sao_Paulo'],
  ['sydney', 'Australia/Sydney'],
  ['melbourne', 'Australia/Melbourne'],
  ['brisbane', 'Australia/Brisbane'],
  ['perth', 'Australia/Perth'],
  ['australia', 'Australia/Sydney'],
  ['auckland', 'Pacific/Auckland'],
  ['queenstown', 'Pacific/Auckland'],
  ['wellington', 'Pacific/Auckland'],
  ['new zealand', 'Pacific/Auckland'],
];

function getTripCacheKeys(trip: Pick<Trip, 'id' | 'cloudId'> | null | undefined): string[] {
  if (!trip) return [];
  const keys: string[] = [];
  if (trip.cloudId) keys.push(`cloud:${trip.cloudId}`);
  if (trip.id !== undefined) keys.push(`local:${trip.id}`);
  return keys;
}

function getPrimaryTripCacheKey(trip: Pick<Trip, 'id' | 'cloudId'> | null | undefined): string | null {
  if (!trip) return null;
  if (trip.cloudId) return `cloud:${trip.cloudId}`;
  if (trip.id !== undefined) return `local:${trip.id}`;
  return null;
}

function sanitizeWeatherCacheStore(raw: unknown): WeatherCacheStore {
  if (!raw || typeof raw !== 'object') return EMPTY_CACHE_STORE;
  const obj = raw as Partial<WeatherCacheStore>;
  if (!obj.byTripKey || typeof obj.byTripKey !== 'object') return EMPTY_CACHE_STORE;

  const byTripKey: Record<string, TripWeatherCacheEntry> = {};
  Object.entries(obj.byTripKey).forEach(([key, entry]) => {
    if (!key || !entry || typeof entry !== 'object') return;
    const daily: Record<string, DayWeatherSummary> = {};
    if (entry.daily && typeof entry.daily === 'object') {
      Object.entries(entry.daily).forEach(([dateISO, item]) => {
        if (!item || typeof item !== 'object') return;
        const max = Number(item.tempMaxC);
        const min = Number(item.tempMinC);
        const code = Number(item.weatherCode);
        if (!Number.isFinite(max) || !Number.isFinite(min)) return;
        daily[dateISO] = {
          dateISO: typeof item.dateISO === 'string' ? item.dateISO : dateISO,
          tempMaxC: Math.round(max),
          tempMinC: Math.round(min),
          weatherCode: Number.isFinite(code) ? code : 0,
          label: typeof item.label === 'string' && item.label ? item.label : 'Clear',
          icon: isValidWeatherIcon(item.icon) ? item.icon : 'sun',
          precipProb:
            typeof item.precipProb === 'number' && Number.isFinite(item.precipProb)
              ? Math.round(item.precipProb)
              : undefined,
        };
      });
    }

    byTripKey[key] = {
      tripKey: typeof entry.tripKey === 'string' ? entry.tripKey : key,
      destination: typeof entry.destination === 'string' ? entry.destination : '',
      lat: typeof entry.lat === 'number' && Number.isFinite(entry.lat) ? entry.lat : undefined,
      lng: typeof entry.lng === 'number' && Number.isFinite(entry.lng) ? entry.lng : undefined,
      timezone: typeof entry.timezone === 'string' ? entry.timezone : undefined,
      utcOffsetSeconds:
        typeof entry.utcOffsetSeconds === 'number' && Number.isFinite(entry.utcOffsetSeconds)
          ? entry.utcOffsetSeconds
          : undefined,
      fetchedAt:
        typeof entry.fetchedAt === 'number' && Number.isFinite(entry.fetchedAt)
          ? entry.fetchedAt
          : 0,
      daily,
    };
  });

  return { byTripKey };
}

function isValidWeatherIcon(icon: unknown): icon is WeatherIconKind {
  return (
    icon === 'sun' ||
    icon === 'cloud-sun' ||
    icon === 'cloud' ||
    icon === 'rain' ||
    icon === 'storm' ||
    icon === 'snow' ||
    icon === 'fog'
  );
}

function readLocalWeatherCache(): WeatherCacheStore {
  if (typeof window === 'undefined') return EMPTY_CACHE_STORE;
  try {
    const raw = window.localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return EMPTY_CACHE_STORE;
    return sanitizeWeatherCacheStore(JSON.parse(raw));
  } catch {
    return EMPTY_CACHE_STORE;
  }
}

async function readCombinedWeatherCache(): Promise<WeatherCacheStore> {
  const local = readLocalWeatherCache();
  try {
    const row = await db.appSettings.get(WEATHER_CACHE_KEY);
    if (!row?.value) return local;
    const dbState = sanitizeWeatherCacheStore(row.value);
    return {
      byTripKey: { ...local.byTripKey, ...dbState.byTripKey },
    };
  } catch {
    return local;
  }
}

async function writeWeatherCacheEntry(
  trip: Pick<Trip, 'id' | 'cloudId'>,
  entry: TripWeatherCacheEntry
): Promise<void> {
  const keys = getTripCacheKeys(trip);
  if (keys.length === 0) return;

  const current = await readCombinedWeatherCache();
  const nextByTripKey = { ...current.byTripKey };
  keys.forEach((key) => {
    nextByTripKey[key] = { ...entry, tripKey: key };
  });

  const normalized = sanitizeWeatherCacheStore({ byTripKey: nextByTripKey });

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore quota errors
    }
  }

  try {
    await db.appSettings.put({
      key: WEATHER_CACHE_KEY,
      value: normalized,
      updatedAt: Date.now(),
    });
  } catch {
    // Local cache still remains intact
  }
}

export function mapWmoCodeToWeather(code: number): { label: string; icon: WeatherIconKind } {
  if (code === 0) return { label: 'Clear', icon: 'sun' };
  if (code === 1 || code === 2) return { label: 'Partly cloudy', icon: 'cloud-sun' };
  if (code === 3) return { label: 'Cloudy', icon: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Foggy', icon: 'fog' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: code >= 61 ? 'Rain' : 'Drizzle', icon: 'rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Snow', icon: 'snow' };
  }
  if (code >= 95) {
    return { label: 'Storms', icon: 'storm' };
  }
  return { label: 'Cloudy', icon: 'cloud' };
}

function isValidIanaTimeZone(tz: string | undefined): tz is string {
  if (!tz) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

function getTimeZoneOffsetMinutes(timeZone: string, date: Date): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const offsetRaw = parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
    if (offsetRaw === 'GMT' || offsetRaw === 'UTC') return 0;
    const match = offsetRaw.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/i);
    if (!match) return null;
    const sign = match[1] === '-' ? -1 : 1;
    const hours = Number(match[2]);
    const mins = Number(match[3] ?? '0');
    return sign * (hours * 60 + mins);
  } catch {
    return null;
  }
}

function formatOffsetLabel(offsetMinutes: number): string {
  if (offsetMinutes === 0) return 'UTC+0';
  const sign = offsetMinutes > 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  return mins === 0
    ? `UTC${sign}${hrs}`
    : `UTC${sign}${hrs}:${String(mins).padStart(2, '0')}`;
}

function formatDiffFromHome(destOffsetMin: number, date: Date): string {
  // JS getTimezoneOffset() is minutes behind UTC (e.g. UTC+8 -> -480)
  const localOffsetMin = -date.getTimezoneOffset();
  const diffMin = destOffsetMin - localOffsetMin;
  if (diffMin === 0) return 'Same time as you';
  const sign = diffMin > 0 ? '+' : '-';
  const abs = Math.abs(diffMin);
  const hrs = Math.floor(abs / 60);
  const mins = abs % 60;
  const amount =
    mins === 0 ? `${hrs}h` : hrs === 0 ? `${mins}m` : `${hrs}h ${mins}m`;
  return diffMin > 0 ? `${sign}${amount} ahead` : `${sign}${amount} behind`;
}

export interface DestinationTimeZoneInfo {
  ianaZone: string | null;
  abbr: string;
  utcOffsetLabel: string;
  localTimeLabel: string;
  diffLabel: string;
  compactLabel: string;
  fullLabel: string;
  isEstimated: boolean;
}

export function resolveDestinationTimeZone(
  destination: string,
  places: Place[],
  cachedEntry?: TripWeatherCacheEntry | null
): { ianaZone: string | null; isEstimated: boolean; utcOffsetSeconds?: number } {
  if (isValidIanaTimeZone(cachedEntry?.timezone)) {
    return {
      ianaZone: cachedEntry.timezone,
      isEstimated: false,
      utcOffsetSeconds: cachedEntry?.utcOffsetSeconds,
    };
  }

  const normalizedDest = (destination ?? '')
    .replace(/\s*\([^)]*\)/g, ' ')
    .trim()
    .toLowerCase();

  if (normalizedDest) {
    for (const [needle, tz] of DESTINATION_TIMEZONE_MAP) {
      if (normalizedDest.includes(needle) && isValidIanaTimeZone(tz)) {
        return { ianaZone: tz, isEstimated: false };
      }
    }
  }

  const validPlace = places.find(hasValidCoordinates);
  if (validPlace) {
    const approxHours = Math.max(-12, Math.min(12, Math.round(validPlace.lng / 15)));
    // Etc/GMT signs are inverted vs standard UTC notation
    const etcName =
      approxHours === 0
        ? 'Etc/GMT'
        : approxHours > 0
          ? `Etc/GMT-${approxHours}`
          : `Etc/GMT+${Math.abs(approxHours)}`;
    if (isValidIanaTimeZone(etcName)) {
      return {
        ianaZone: etcName,
        isEstimated: true,
        utcOffsetSeconds: approxHours * 3600,
      };
    }
  }

  return {
    ianaZone: null,
    isEstimated: true,
    utcOffsetSeconds: cachedEntry?.utcOffsetSeconds,
  };
}

export function buildDestinationTimeZoneInfo(
  destination: string,
  places: Place[],
  cachedEntry?: TripWeatherCacheEntry | null,
  now = new Date()
): DestinationTimeZoneInfo | null {
  const resolved = resolveDestinationTimeZone(destination, places, cachedEntry);
  if (!resolved.ianaZone && resolved.utcOffsetSeconds === undefined) {
    return null;
  }

  if (resolved.ianaZone && isValidIanaTimeZone(resolved.ianaZone)) {
    try {
      const localTimeLabel = new Intl.DateTimeFormat('en-US', {
        timeZone: resolved.ianaZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now);

      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: resolved.ianaZone,
        timeZoneName: 'short',
      }).formatToParts(now);
      const rawAbbr = parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
      const offsetMin =
        getTimeZoneOffsetMinutes(resolved.ianaZone, now) ??
        (resolved.utcOffsetSeconds !== undefined
          ? Math.round(resolved.utcOffsetSeconds / 60)
          : 0);
      const utcOffsetLabel = formatOffsetLabel(offsetMin);
      const cleanAbbr =
        rawAbbr && !rawAbbr.startsWith('GMT') && !rawAbbr.startsWith('UTC')
          ? rawAbbr
          : resolved.ianaZone.split('/').pop()?.replace(/_/g, ' ') || utcOffsetLabel;

      const diffLabel = formatDiffFromHome(offsetMin, now);
      const zoneShort =
        cleanAbbr !== utcOffsetLabel ? `${cleanAbbr} · ${utcOffsetLabel}` : utcOffsetLabel;

      return {
        ianaZone: resolved.ianaZone,
        abbr: cleanAbbr,
        utcOffsetLabel,
        localTimeLabel,
        diffLabel,
        compactLabel: `${zoneShort} · ${localTimeLabel}`,
        fullLabel: `${resolved.isEstimated ? '~' : ''}${zoneShort} · Local ${localTimeLabel} (${diffLabel})`,
        isEstimated: resolved.isEstimated,
      };
    } catch {
      return null;
    }
  }

  if (resolved.utcOffsetSeconds !== undefined) {
    const offsetMin = Math.round(resolved.utcOffsetSeconds / 60);
    const utcOffsetLabel = formatOffsetLabel(offsetMin);
    const targetDate = new Date(now.getTime() + offsetMin * 60_000);
    const localTimeLabel = `${String(targetDate.getUTCHours()).padStart(2, '0')}:${String(
      targetDate.getUTCMinutes()
    ).padStart(2, '0')}`;
    const diffLabel = formatDiffFromHome(offsetMin, now);

    return {
      ianaZone: null,
      abbr: utcOffsetLabel,
      utcOffsetLabel,
      localTimeLabel,
      diffLabel,
      compactLabel: `${utcOffsetLabel} · ${localTimeLabel}`,
      fullLabel: `${utcOffsetLabel} · Local ${localTimeLabel} (${diffLabel})`,
      isEstimated: true,
    };
  }

  return null;
}

function getBestAnchorCoordinates(
  places: Place[],
  cachedEntry?: TripWeatherCacheEntry | null
): { lat: number; lng: number } | null {
  const scheduled = places.find((p) => p.day >= 1 && hasValidCoordinates(p));
  if (scheduled) return { lat: scheduled.lat, lng: scheduled.lng };

  const anyValid = places.find(hasValidCoordinates);
  if (anyValid) return { lat: anyValid.lat, lng: anyValid.lng };

  if (
    typeof cachedEntry?.lat === 'number' &&
    Number.isFinite(cachedEntry.lat) &&
    typeof cachedEntry?.lng === 'number' &&
    Number.isFinite(cachedEntry.lng) &&
    (cachedEntry.lat !== 0 || cachedEntry.lng !== 0)
  ) {
    return { lat: cachedEntry.lat, lng: cachedEntry.lng };
  }
  return null;
}

async function fetchJsonWithTimeout<T>(url: string): Promise<T | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

interface OpenMeteoGeocodeResponse {
  results?: Array<{
    latitude: number;
    longitude: number;
    timezone?: string;
  }>;
}

interface OpenMeteoForecastResponse {
  timezone?: string;
  utc_offset_seconds?: number;
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: Array<number | null>;
  };
}

async function geocodeDestination(
  destination: string
): Promise<{ lat: number; lng: number; timezone?: string } | null> {
  const cleaned = (destination ?? '').replace(/\s*\([^)]*\)/g, '').trim();
  if (!cleaned) return null;

  const queries = Array.from(
    new Set([cleaned, cleaned.split(',')[0]?.trim()].filter((q): q is string => Boolean(q)))
  );

  for (const query of queries) {
    const data = await fetchJsonWithTimeout<OpenMeteoGeocodeResponse>(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        query
      )}&count=1&language=en&format=json`
    );
    const first = data?.results?.[0];
    if (
      first &&
      Number.isFinite(first.latitude) &&
      Number.isFinite(first.longitude)
    ) {
      return {
        lat: first.latitude,
        lng: first.longitude,
        timezone: first.timezone,
      };
    }
  }
  return null;
}

export async function fetchTripWeatherWithCache(
  trip: Trip,
  places: Place[]
): Promise<TripWeatherCacheEntry | null> {
  const primaryKey = getPrimaryTripCacheKey(trip);
  if (!primaryKey) return null;

  const store = await readCombinedWeatherCache();
  let existing: TripWeatherCacheEntry | null = null;
  for (const key of getTripCacheKeys(trip)) {
    if (store.byTripKey[key]) {
      existing = store.byTripKey[key];
      break;
    }
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return existing;
  }

  let anchor = getBestAnchorCoordinates(places, existing);
  let geocodedTimezone: string | undefined;

  if (!anchor && trip.destination) {
    const geo = await geocodeDestination(trip.destination);
    if (geo) {
      anchor = { lat: geo.lat, lng: geo.lng };
      geocodedTimezone = geo.timezone;
    }
  }

  if (!anchor) return existing;

  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    anchor.lat.toFixed(4)
  )}&longitude=${encodeURIComponent(
    anchor.lng.toFixed(4)
  )}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16`;

  const forecast = await fetchJsonWithTimeout<OpenMeteoForecastResponse>(forecastUrl);
  if (!forecast?.daily?.time?.length) {
    if (geocodedTimezone && existing?.timezone !== geocodedTimezone) {
      const updatedEntry: TripWeatherCacheEntry = {
        tripKey: primaryKey,
        destination: trip.destination,
        lat: anchor.lat,
        lng: anchor.lng,
        timezone: geocodedTimezone,
        utcOffsetSeconds: existing?.utcOffsetSeconds,
        fetchedAt: Date.now(),
        daily: existing?.daily ?? {},
      };
      await writeWeatherCacheEntry(trip, updatedEntry);
      return updatedEntry;
    }
    return existing;
  }

  const daily: Record<string, DayWeatherSummary> = { ...(existing?.daily ?? {}) };
  const times = forecast.daily.time;
  const codes = forecast.daily.weather_code ?? [];
  const maxTemps = forecast.daily.temperature_2m_max ?? [];
  const minTemps = forecast.daily.temperature_2m_min ?? [];
  const precipProbs = forecast.daily.precipitation_probability_max ?? [];

  times.forEach((dateISO, idx) => {
    const max = maxTemps[idx];
    const min = minTemps[idx];
    if (!dateISO || !Number.isFinite(max) || !Number.isFinite(min)) return;
    const code = Number.isFinite(codes[idx]) ? codes[idx] : 0;
    const mapped = mapWmoCodeToWeather(code);
    const precip = precipProbs[idx];
    daily[dateISO] = {
      dateISO,
      tempMaxC: Math.round(max),
      tempMinC: Math.round(min),
      weatherCode: code,
      label: mapped.label,
      icon: mapped.icon,
      precipProb:
        typeof precip === 'number' && Number.isFinite(precip)
          ? Math.round(precip)
          : undefined,
    };
  });

  const nextEntry: TripWeatherCacheEntry = {
    tripKey: primaryKey,
    destination: trip.destination,
    lat: anchor.lat,
    lng: anchor.lng,
    timezone: forecast.timezone || geocodedTimezone || existing?.timezone,
    utcOffsetSeconds:
      typeof forecast.utc_offset_seconds === 'number'
        ? forecast.utc_offset_seconds
        : existing?.utcOffsetSeconds,
    fetchedAt: Date.now(),
    daily,
  };

  await writeWeatherCacheEntry(trip, nextEntry);
  return nextEntry;
}

export interface UseTripDestinationMetaResult {
  weatherByIsoDate: Record<string, DayWeatherSummary>;
  timeZoneInfo: DestinationTimeZoneInfo | null;
  isRefreshing: boolean;
  isOffline: boolean;
  lastFetchedAt: number | null;
  refreshWeather: () => Promise<boolean>;
}

export function useTripDestinationMeta(
  trip: Trip | undefined,
  places: Place[]
): UseTripDestinationMetaResult {
  const dbRecord = useLiveQuery(() => db.appSettings.get(WEATHER_CACHE_KEY), []);
  const [now, setNow] = useState<Date>(() => new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );
  const autoAttemptedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 30_000);
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const cachedEntry = useMemo<TripWeatherCacheEntry | null>(() => {
    if (!trip) return null;
    const local = readLocalWeatherCache();
    const dbStore = dbRecord?.value
      ? sanitizeWeatherCacheStore(dbRecord.value)
      : EMPTY_CACHE_STORE;
    const combined = { ...local.byTripKey, ...dbStore.byTripKey };
    for (const key of getTripCacheKeys(trip)) {
      if (combined[key]) return combined[key];
    }
    return null;
  }, [trip, dbRecord?.value]);

  const refreshWeather = useCallback(async (): Promise<boolean> => {
    if (!trip) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setIsOffline(true);
      return false;
    }
    setIsRefreshing(true);
    try {
      const updated = await fetchTripWeatherWithCache(trip, places);
      return Boolean(updated);
    } finally {
      setIsRefreshing(false);
    }
  }, [trip, places]);

  useEffect(() => {
    if (!trip) return;
    const primaryKey = getPrimaryTripCacheKey(trip);
    if (!primaryKey) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    const anchorKey = `${primaryKey}:${trip.destination}:${
      places.find(hasValidCoordinates)?.id ?? 'none'
    }`;
    const isStale =
      !cachedEntry ||
      cachedEntry.destination !== trip.destination ||
      Date.now() - cachedEntry.fetchedAt > WEATHER_STALE_MS;

    if (!isStale || autoAttemptedRef.current.has(anchorKey)) return;
    autoAttemptedRef.current.add(anchorKey);
    void refreshWeather();
  }, [trip, places, cachedEntry, refreshWeather]);

  const timeZoneInfo = useMemo(() => {
    if (!trip) return null;
    return buildDestinationTimeZoneInfo(trip.destination, places, cachedEntry, now);
  }, [trip, places, cachedEntry, now]);

  return {
    weatherByIsoDate: cachedEntry?.daily ?? {},
    timeZoneInfo,
    isRefreshing,
    isOffline,
    lastFetchedAt: cachedEntry?.fetchedAt ?? null,
    refreshWeather,
  };
}
