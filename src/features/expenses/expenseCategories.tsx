import React from 'react';
import {
  Hotel,
  Plane,
  Receipt,
  ShoppingBag,
  Ticket,
  TrainFront,
  Utensils,
} from 'lucide-react';
import FlightIcon from '@mui/icons-material/Flight';
import HotelIcon from '@mui/icons-material/Hotel';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import DirectionsTransitIcon from '@mui/icons-material/DirectionsTransit';
import LocalActivityIcon from '@mui/icons-material/LocalActivity';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import type { Expense, ExpenseCategory, Trip } from '../../db';

export interface ExpenseCategoryMeta {
  value: ExpenseCategory;
  label: string;
  color: string;
  icon: React.ReactElement;
}

export function getExpenseCategoryLucideIcon(
  category: ExpenseCategory,
  size = 16
): React.ReactElement {
  switch (category) {
    case 'food':
      return <Utensils size={size} strokeWidth={2} />;
    case 'lodging':
      return <Hotel size={size} strokeWidth={2} />;
    case 'flights':
      return <Plane size={size} strokeWidth={2} />;
    case 'transit':
      return <TrainFront size={size} strokeWidth={2} />;
    case 'activities':
      return <Ticket size={size} strokeWidth={2} />;
    case 'shopping':
      return <ShoppingBag size={size} strokeWidth={2} />;
    case 'other':
    default:
      return <Receipt size={size} strokeWidth={2} />;
  }
}

export const EXPENSE_CATEGORIES: ExpenseCategoryMeta[] = [
  {
    value: 'food',
    label: 'Food & Drink',
    color: '#F08A24',
    icon: <RestaurantIcon fontSize="small" />,
  },
  {
    value: 'lodging',
    label: 'Lodging',
    color: '#8E6BD0',
    icon: <HotelIcon fontSize="small" />,
  },
  {
    value: 'flights',
    label: 'Flights',
    color: '#2E86C1',
    icon: <FlightIcon fontSize="small" />,
  },
  {
    value: 'transit',
    label: 'Transit',
    color: '#14A39A',
    icon: <DirectionsTransitIcon fontSize="small" />,
  },
  {
    value: 'activities',
    label: 'Activities',
    color: '#2E7D32',
    icon: <LocalActivityIcon fontSize="small" />,
  },
  {
    value: 'shopping',
    label: 'Shopping',
    color: '#6A1B9A',
    icon: <ShoppingBagIcon fontSize="small" />,
  },
  {
    value: 'other',
    label: 'Other',
    color: '#6B7A8C',
    icon: <ReceiptLongIcon fontSize="small" />,
  },
];

export function getExpenseCategoryMeta(category: ExpenseCategory): ExpenseCategoryMeta {
  return (
    EXPENSE_CATEGORIES.find((c) => c.value === category) ??
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
}

export const DEFAULT_SGD_RATES: Record<string, number> = {
  MYR: 3.182,
  USD: 0.745,
  EUR: 0.69,
  JPY: 113.5,
  THB: 25.5,
  VND: 18900,
  IDR: 11900,
  KRW: 1040,
  GBP: 0.585,
  AUD: 1.15,
};

/**
 * Reference exchange rates anchored to 1 USD = X currency.
 * Used to derive starter FX rates and cross-currency conversions for any user-defined default currency.
 */
export const USD_REFERENCE_RATES: Record<string, number> = {
  USD: 1,
  SGD: 1.34,
  MYR: 4.42,
  EUR: 0.92,
  JPY: 152.5,
  THB: 34.2,
  VND: 25350,
  IDR: 15950,
  KRW: 1395,
  HKD: 7.78,
  TWD: 32.4,
  CNY: 7.24,
  GBP: 0.79,
  AUD: 1.54,
  CHF: 0.88,
  CAD: 1.39,
  NZD: 1.67,
  PHP: 58.6,
  INR: 84.4,
};

export function normalizeCurrencyCode(code?: string, fallback = 'SGD'): string {
  const cleaned = (code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);
  return cleaned || fallback;
}

export function formatRateInputValue(rate: number): number {
  if (!Number.isFinite(rate) || rate <= 0) return 1;
  if (rate >= 1000) return Math.round(rate * 100) / 100;
  if (rate >= 10) return Math.round(rate * 100) / 100;
  return Math.round(rate * 10000) / 10000;
}

export function getReferenceRate(fromCode: string, toCode: string): number | null {
  const from = normalizeCurrencyCode(fromCode, '');
  const to = normalizeCurrencyCode(toCode, '');
  if (!from || !to) return null;
  if (from === to) return 1;

  const fromPerUsd = USD_REFERENCE_RATES[from];
  const toPerUsd = USD_REFERENCE_RATES[to];
  if (fromPerUsd && toPerUsd) {
    return formatRateInputValue(toPerUsd / fromPerUsd);
  }
  return null;
}

export function getDefaultRatesForBase(baseCode: string): Record<string, number> {
  const base = normalizeCurrencyCode(baseCode);
  const out: Record<string, number> = {};
  Object.keys(USD_REFERENCE_RATES).forEach((code) => {
    if (code === base) return;
    const rate = getReferenceRate(base, code);
    if (rate !== null && rate > 0) {
      out[code] = rate;
    }
  });
  return out;
}

export function getQuickStarterCurrencyCodes(baseCode: string): string[] {
  const base = normalizeCurrencyCode(baseCode);
  if (base === 'SGD') {
    return ['JPY', 'USD', 'MYR'];
  }
  return ['USD', 'EUR', 'JPY', 'SGD', 'GBP']
    .filter((code) => code !== base)
    .slice(0, 3);
}

/**
 * Returns how many units of `trip.currency` equal 1 unit of `targetCurrency`.
 * Example: if trip.currency = 'SGD' and targetCurrency = 'USD', returns ~1.34 (1 USD = 1.34 SGD).
 */
export function getTripUnitsPerTargetCurrency(
  trip: Pick<Trip, 'currency' | 'exchangeRates'>,
  targetCurrency: string
): number {
  const tripBase = normalizeCurrencyCode(trip.currency, targetCurrency);
  const target = normalizeCurrencyCode(targetCurrency);
  if (!tripBase || tripBase === target) return 1;

  const explicitTargetRate = trip.exchangeRates?.[target];
  if (
    explicitTargetRate !== undefined &&
    Number.isFinite(explicitTargetRate) &&
    explicitTargetRate > 0
  ) {
    return 1 / explicitTargetRate;
  }

  return getReferenceRate(target, tripBase) ?? 1;
}

/**
 * Normalizes a trip's stored exchangeRates (`1 trip.currency = r code`) so every entry
 * is expressed relative to `targetCurrency` (`1 targetCurrency = r code`).
 */
export function getEffectiveExchangeRatesForTarget(
  trip: Pick<Trip, 'currency' | 'exchangeRates'>,
  targetCurrency: string
): Record<string, number> {
  const target = normalizeCurrencyCode(targetCurrency);
  const tripBase = normalizeCurrencyCode(trip.currency, target);
  const rawRates = trip.exchangeRates ?? {};
  const result: Record<string, number> = {};

  if (tripBase === target) {
    Object.entries(rawRates).forEach(([rawCode, val]) => {
      const code = normalizeCurrencyCode(rawCode, '');
      if (code && code !== target && Number.isFinite(val) && val > 0) {
        result[code] = val;
      }
    });
    return result;
  }

  const tripUnitsPerTarget = getTripUnitsPerTargetCurrency(trip, target);
  if (Number.isFinite(tripUnitsPerTarget) && tripUnitsPerTarget > 0) {
    result[tripBase] = formatRateInputValue(tripUnitsPerTarget);
  }

  Object.entries(rawRates).forEach(([rawCode, val]) => {
    const code = normalizeCurrencyCode(rawCode, '');
    if (!code || code === target || code === tripBase) return;
    if (Number.isFinite(val) && val > 0) {
      result[code] = formatRateInputValue(val * tripUnitsPerTarget);
    }
  });

  return result;
}

export function convertToTargetCurrency(
  amount: number,
  expenseCurrency: string,
  targetCurrency: string,
  ratesRelativeToTarget?: Record<string, number>
): number {
  const from = normalizeCurrencyCode(expenseCurrency, '');
  const target = normalizeCurrencyCode(targetCurrency);
  if (!from || from === target) return amount;

  const rate = ratesRelativeToTarget?.[from];
  if (rate !== undefined && Number.isFinite(rate) && rate > 0) {
    return amount / rate;
  }
  return amount;
}

export function convertExpenseToDisplayCurrency(
  amount: number,
  expenseCurrency: string,
  trip: Pick<Trip, 'currency' | 'exchangeRates'>,
  displayCurrency: string
): number {
  const target = normalizeCurrencyCode(displayCurrency);
  const effectiveRates = getEffectiveExchangeRatesForTarget(trip, target);
  return convertToTargetCurrency(amount, expenseCurrency, target, effectiveRates);
}

export function convertExpenseWithLockedFxToDisplayCurrency(
  expense: Pick<Expense, 'amount' | 'currency' | 'lockedFxRate' | 'lockedHomeCurrency'>,
  trip: Pick<Trip, 'currency' | 'exchangeRates'>,
  displayCurrency: string
): number {
  const target = normalizeCurrencyCode(displayCurrency);
  const expCurr = normalizeCurrencyCode(expense.currency, target);
  if (expCurr === target) {
    return expense.amount;
  }

  if (
    expense.lockedFxRate !== undefined &&
    Number.isFinite(expense.lockedFxRate) &&
    expense.lockedFxRate > 0
  ) {
    const tripBase = normalizeCurrencyCode(trip.currency, target);
    const lockedHome = expense.lockedHomeCurrency
      ? normalizeCurrencyCode(expense.lockedHomeCurrency, tripBase)
      : tripBase;
    const inLockedHome =
      expCurr === lockedHome ? expense.amount : expense.amount / expense.lockedFxRate;
    if (lockedHome === target) {
      return inLockedHome;
    }
    return convertExpenseToDisplayCurrency(inLockedHome, lockedHome, trip, target);
  }

  return convertExpenseToDisplayCurrency(expense.amount, expCurr, trip, target);
}

export function convertTripBudgetToCurrency(
  trip: Pick<Trip, 'budget' | 'currency' | 'exchangeRates'>,
  targetCurrency: string
): number {
  const budget = Number(trip.budget) || 0;
  const target = normalizeCurrencyCode(targetCurrency);
  const tripBase = normalizeCurrencyCode(trip.currency, target);
  if (tripBase === target) return budget;
  const tripUnitsPerTarget = getTripUnitsPerTargetCurrency(trip, target);
  return tripUnitsPerTarget > 0 ? budget / tripUnitsPerTarget : budget;
}

export function convertToTripCurrency(
  amount: number,
  expenseCurrency: string,
  trip: Pick<Trip, 'currency' | 'exchangeRates'>
): number {
  if (!expenseCurrency || expenseCurrency === trip.currency) {
    return amount;
  }
  const rate = trip.exchangeRates?.[expenseCurrency];
  if (rate !== undefined && Number.isFinite(rate) && rate > 0) {
    return amount / rate;
  }
  return amount;
}
