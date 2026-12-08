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
import type { ExpenseCategory, Trip } from '../../db';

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
    color: '#D96B00',
    icon: <RestaurantIcon fontSize="small" />,
  },
  {
    value: 'lodging',
    label: 'Lodging',
    color: '#5B4B8A',
    icon: <HotelIcon fontSize="small" />,
  },
  {
    value: 'flights',
    label: 'Flights',
    color: '#006493',
    icon: <FlightIcon fontSize="small" />,
  },
  {
    value: 'transit',
    label: 'Transit',
    color: '#006A6A',
    icon: <DirectionsTransitIcon fontSize="small" />,
  },
  {
    value: 'activities',
    label: 'Activities',
    color: '#2E6B3E',
    icon: <LocalActivityIcon fontSize="small" />,
  },
  {
    value: 'shopping',
    label: 'Shopping',
    color: '#A83256',
    icon: <ShoppingBagIcon fontSize="small" />,
  },
  {
    value: 'other',
    label: 'Other',
    color: '#4A6363',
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
