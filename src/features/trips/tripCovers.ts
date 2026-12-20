import { formatDateRangePreference } from '../../db/settingsStorage';

export interface CoverPreset {
  id: string;
  label: string;
  themeColor: string;
  gradient: string;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: 'teal-lagoon',
    label: 'Teal Lagoon',
    themeColor: 'var(--thm-1, #00796B)',
    gradient: 'linear-gradient(135deg, #00796B 0%, #004D40 58%, #00251A 100%)',
  },
  {
    id: 'sunset-coral',
    label: 'Sunset Coast',
    themeColor: 'var(--thm-2, #C62828)',
    gradient: 'linear-gradient(135deg, #C62828 0%, #8E0000 58%, #4A0D12 100%)',
  },
  {
    id: 'alpine-fjord',
    label: 'Alpine Fjord',
    themeColor: 'var(--thm-3, #1565C0)',
    gradient: 'linear-gradient(135deg, #1565C0 0%, #0D47A1 58%, #072654 100%)',
  },
  {
    id: 'bamboo-grove',
    label: 'Bamboo Grove',
    themeColor: 'var(--thm-4, #2E7D32)',
    gradient: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 58%, #0B2E10 100%)',
  },
  {
    id: 'amber-dunes',
    label: 'Amber Dunes',
    themeColor: 'var(--thm-5, #EF6C00)',
    gradient: 'linear-gradient(135deg, #EF6C00 0%, #B53D00 58%, #4A1C00 100%)',
  },
  {
    id: 'twilight-plum',
    label: 'Twilight City',
    themeColor: 'var(--thm-6, #6A1B9A)',
    gradient: 'linear-gradient(135deg, #6A1B9A 0%, #4A148C 58%, #210042 100%)',
  },
];

/**
 * Theme presets displayed in the Trip Form picker (5 color gradients + 6th online image button).
 * 'bamboo-grove' remains in COVER_PRESETS above for backward compatibility with existing trips.
 */
export const PICKER_COVER_PRESETS: CoverPreset[] = COVER_PRESETS.filter(
  (preset) => preset.id !== 'bamboo-grove'
);

export function isCustomCoverImage(cover?: string): boolean {
  return Boolean(cover && /^(https?:\/\/|data:image\/)/i.test(cover.trim()));
}

const NON_PHOTO_IMAGE_PATTERN =
  /(\.svg($|\?)|flag_of|coat_of_arms|locator|location_map|blankmap|blank_map|emblem|seal_of|logo|pictogram|icon|map_of_|map\.png|route_map)/i;

function isUsableDestinationImage(url?: string, width?: number, height?: number): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!/^https:\/\//i.test(trimmed) || trimmed.length > 1000) return false;
  if (NON_PHOTO_IMAGE_PATTERN.test(trimmed)) return false;
  if (typeof width === 'number' && width < 280) return false;
  if (typeof width === 'number' && typeof height === 'number' && height > width * 1.65) {
    return false;
  }
  return true;
}

interface WikiSummaryResponse {
  thumbnail?: { source?: string; width?: number; height?: number };
  originalimage?: { source?: string; width?: number; height?: number };
}

interface WikiQueryPage {
  index?: number;
  thumbnail?: { source?: string; width?: number; height?: number };
  original?: { source?: string; width?: number; height?: number };
}

interface WikiQueryResponse {
  query?: {
    pages?: Record<string, WikiQueryPage>;
  };
}

/**
 * Fetches popular online landmark / city photographs matching a destination
 * via public CORS-enabled Wikipedia / Wikimedia endpoints (no API key required).
 */
export async function fetchDestinationCoverImages(destination: string): Promise<string[]> {
  const clean = destination.replace(/\s*\([^)]*\)/g, '').trim();
  if (!clean) return [];

  const primaryPart = clean.split(',')[0]?.trim() || clean;
  const candidates: string[] = [];
  const seen = new Set<string>();

  const pushCandidate = (url?: string, width?: number, height?: number) => {
    if (!isUsableDestinationImage(url, width, height)) return;
    if (!seen.has(url)) {
      seen.add(url);
      candidates.push(url);
    }
  };

  const fetchSummaryForTerm = async (term: string) => {
    const slug = term.replace(/\s+/g, '_');
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`
      );
      if (!res.ok) return;
      const data = (await res.json()) as WikiSummaryResponse;
      pushCandidate(
        data.thumbnail?.source,
        data.thumbnail?.width,
        data.thumbnail?.height
      );
      if (!data.thumbnail?.source) {
        pushCandidate(
          data.originalimage?.source,
          data.originalimage?.width,
          data.originalimage?.height
        );
      }
    } catch {
      // ignore and rely on search fallback
    }
  };

  const fetchSearchForTerm = async (term: string) => {
    try {
      const params = new URLSearchParams({
        action: 'query',
        generator: 'search',
        gsrsearch: term,
        gsrlimit: '6',
        prop: 'pageimages',
        piprop: 'thumbnail|original',
        pithumbsize: '1200',
        format: 'json',
        origin: '*',
      });
      const res = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`);
      if (!res.ok) return;
      const data = (await res.json()) as WikiQueryResponse;
      const pages = Object.values(data.query?.pages ?? {}).sort(
        (a, b) => (a.index ?? 99) - (b.index ?? 99)
      );
      for (const page of pages) {
        pushCandidate(
          page.thumbnail?.source,
          page.thumbnail?.width,
          page.thumbnail?.height
        );
        if (!page.thumbnail?.source) {
          pushCandidate(
            page.original?.source,
            page.original?.width,
            page.original?.height
          );
        }
      }
    } catch {
      // ignore network/search error
    }
  };

  await Promise.all([fetchSummaryForTerm(clean), fetchSearchForTerm(clean)]);

  if (candidates.length === 0 && primaryPart && primaryPart !== clean) {
    await Promise.all([fetchSummaryForTerm(primaryPart), fetchSearchForTerm(primaryPart)]);
  }

  return candidates.slice(0, 6);
}

export const CURRENCIES = [
  { code: 'SGD', label: 'SGD — Singapore Dollar' },
  { code: 'MYR', label: 'MYR — Malaysian Ringgit' },
  { code: 'USD', label: 'USD — US Dollar' },
  { code: 'EUR', label: 'EUR — Euro' },
  { code: 'JPY', label: 'JPY — Japanese Yen' },
  { code: 'THB', label: 'THB — Thai Baht' },
  { code: 'VND', label: 'VND — Vietnamese Dong' },
  { code: 'IDR', label: 'IDR — Indonesian Rupiah' },
  { code: 'KRW', label: 'KRW — South Korean Won' },
  { code: 'HKD', label: 'HKD — Hong Kong Dollar' },
  { code: 'TWD', label: 'TWD — New Taiwan Dollar' },
  { code: 'CNY', label: 'CNY — Chinese Yuan' },
  { code: 'GBP', label: 'GBP — British Pound' },
  { code: 'AUD', label: 'AUD — Australian Dollar' },
  { code: 'CHF', label: 'CHF — Swiss Franc' },
  { code: 'CAD', label: 'CAD — Canadian Dollar' },
  { code: 'NZD', label: 'NZD — New Zealand Dollar' },
  { code: 'PHP', label: 'PHP — Philippine Peso' },
  { code: 'INR', label: 'INR — Indian Rupee' },
];

export function resolveCoverStyle(cover?: string): string {
  if (!cover) return COVER_PRESETS[0].gradient;
  const preset = COVER_PRESETS.find((p) => p.id === cover);
  if (preset) return preset.gradient;
  if (cover.startsWith('linear-gradient')) return cover;
  return `url("${cover}") center / cover no-repeat`;
}

export function resolveCoverThemeColor(cover?: string): string {
  if (!cover) return COVER_PRESETS[0].themeColor;
  const preset = COVER_PRESETS.find((p) => p.id === cover);
  return preset ? preset.themeColor : COVER_PRESETS[0].themeColor;
}

export function formatDateRange(startDate: string, endDate: string): string {
  return formatDateRangePreference(startDate, endDate, { compactSameMonth: true });
}

export function getTripDurationDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 1;
  return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

export function getTripDaysChipInfo(
  startDate: string,
  endDate: string,
  todayISO: string
): { label: string; tone: 'accent' | 'warning' | 'neutral' } {
  const cleanStart = startDate?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
  const cleanEnd = endDate?.replace(/\s*\([^)]*\)/g, '').trim() || cleanStart;
  const durationDays = getTripDurationDays(cleanStart, cleanEnd);

  const startMs = new Date(`${cleanStart}T00:00:00`).getTime();
  const endMs = new Date(`${cleanEnd}T00:00:00`).getTime();
  const todayMs = new Date(`${todayISO}T00:00:00`).getTime();

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || Number.isNaN(todayMs)) {
    return {
      label: `${durationDays} ${durationDays === 1 ? 'day' : 'days'}`,
      tone: 'accent',
    };
  }

  const DAY_MS = 1000 * 60 * 60 * 24;

  if (todayMs < startMs) {
    const daysUntil = Math.round((startMs - todayMs) / DAY_MS);
    return {
      label: daysUntil === 1 ? 'In 1 day' : `In ${daysUntil} days`,
      tone: 'accent',
    };
  }

  if (todayMs <= endMs) {
    const daysRemaining = Math.round((endMs - todayMs) / DAY_MS);
    if (startMs === endMs) {
      return { label: 'Today', tone: 'accent' };
    }
    if (daysRemaining === 0) {
      return { label: 'Last day', tone: 'warning' };
    }
    return {
      label: daysRemaining === 1 ? '1 day left' : `${daysRemaining} days left`,
      tone: 'accent',
    };
  }

  return {
    label: `Done · ${durationDays}d`,
    tone: 'neutral',
  };
}

export function formatCurrency(amount: number, currency: string): string {
  const code = (currency || 'SGD').trim().toUpperCase();
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits:
        code === 'JPY' || code === 'VND' || code === 'IDR' || code === 'KRW' ? 0 : 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
}

export function splitFormattedCurrency(
  amount: number,
  currency: string
): { currencyLabel: string; numberText: string; fullText: string } {
  const code = (currency || 'SGD').trim().toUpperCase();
  try {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits:
        code === 'JPY' || code === 'VND' || code === 'IDR' || code === 'KRW' ? 0 : 2,
    });
    const parts = formatter.formatToParts(amount);
    let currencyLabel = code;
    let sign = '';
    let numberBuffer = '';

    for (const part of parts) {
      if (part.type === 'currency') {
        currencyLabel = part.value;
      } else if (part.type === 'minusSign' || part.type === 'plusSign') {
        sign += part.value;
      } else if (
        part.type === 'integer' ||
        part.type === 'group' ||
        part.type === 'decimal' ||
        part.type === 'fraction'
      ) {
        numberBuffer += part.value;
      }
    }

    const numberText = `${sign}${numberBuffer}`;
    return {
      currencyLabel,
      numberText,
      fullText: `${currencyLabel} ${numberText}`.trim(),
    };
  } catch {
    const numberText = amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return {
      currencyLabel: code,
      numberText,
      fullText: `${code} ${numberText}`,
    };
  }
}
