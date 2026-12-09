export interface CoverPreset {
  id: string;
  label: string;
  gradient: string;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: 'teal-lagoon',
    label: 'Teal Lagoon',
    gradient: 'linear-gradient(135deg, #006A6A 0%, #004F4F 55%, #002020 100%)',
  },
  {
    id: 'sunset-coral',
    label: 'Sunset Coast',
    gradient: 'linear-gradient(135deg, #B3261E 0%, #9C4146 50%, #4A2532 100%)',
  },
  {
    id: 'alpine-fjord',
    label: 'Alpine Fjord',
    gradient: 'linear-gradient(135deg, #006493 0%, #1B4965 55%, #0D2538 100%)',
  },
  {
    id: 'bamboo-grove',
    label: 'Bamboo Grove',
    gradient: 'linear-gradient(135deg, #2E6B3E 0%, #1E4D2B 55%, #0E2916 100%)',
  },
  {
    id: 'amber-dunes',
    label: 'Amber Dunes',
    gradient: 'linear-gradient(135deg, #8F4E00 0%, #693C00 55%, #381E00 100%)',
  },
  {
    id: 'twilight-plum',
    label: 'Twilight City',
    gradient: 'linear-gradient(135deg, #6750A4 0%, #4F378B 55%, #21005D 100%)',
  },
];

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

export function formatDateRange(startDate: string, endDate: string): string {
  if (!startDate || !endDate) return '';
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();

  const startStr = start.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });

  const endStr = end.toLocaleDateString('en-US', {
    ...(sameMonth ? {} : { month: 'short' }),
    day: 'numeric',
    year: 'numeric',
  });

  return `${startStr} – ${endStr}`;
}

export function getTripDurationDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 1;
  return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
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
