import React from 'react';
import {
  Camera,
  CheckCircle2,
  Circle,
  Hotel,
  MapPin,
  Plane,
  ShoppingBag,
  Sparkles,
  TrainFront,
  Utensils,
  XCircle,
} from 'lucide-react';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import HotelIcon from '@mui/icons-material/Hotel';
import FlightIcon from '@mui/icons-material/Flight';
import DirectionsTransitIcon from '@mui/icons-material/DirectionsTransit';
import LocalActivityIcon from '@mui/icons-material/LocalActivity';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import PushPinIcon from '@mui/icons-material/PushPin';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import {
  formatDatePreference,
  formatTimePreference,
} from '../../db/settingsStorage';
import type { ExpenseCategory, PlaceCategory, PlaceStatus } from '../../db';
import { getLocalISODate } from '../../utils/localDate';

export interface CategoryMeta {
  value: PlaceCategory;
  label: string;
  color: string;
  icon: React.ReactElement;
}

export const PLACE_CATEGORIES: CategoryMeta[] = [
  {
    value: 'sightseeing',
    label: 'Sightseeing',
    color: 'var(--thm-1, #00796B)',
    icon: <CameraAltIcon fontSize="small" />,
  },
  {
    value: 'food',
    label: 'Food & Drink',
    color: 'var(--cat-food, #F08A24)',
    icon: <RestaurantIcon fontSize="small" />,
  },
  {
    value: 'lodging',
    label: 'Lodging',
    color: 'var(--cat-lodging, #8E6BD0)',
    icon: <HotelIcon fontSize="small" />,
  },
  {
    value: 'flights',
    label: 'Flights',
    color: 'var(--cat-flights, #2E86C1)',
    icon: <FlightIcon fontSize="small" />,
  },
  {
    value: 'transit',
    label: 'Transit',
    color: 'var(--cat-transit, #14A39A)',
    icon: <DirectionsTransitIcon fontSize="small" />,
  },
  {
    value: 'activity',
    label: 'Activity',
    color: 'var(--thm-4, #2E7D32)',
    icon: <LocalActivityIcon fontSize="small" />,
  },
  {
    value: 'shopping',
    label: 'Shopping',
    color: 'var(--thm-6, #6A1B9A)',
    icon: <ShoppingBagIcon fontSize="small" />,
  },
  {
    value: 'other',
    label: 'Other',
    color: 'var(--accent)',
    icon: <PushPinIcon fontSize="small" />,
  },
];

export function getCategoryMeta(category: PlaceCategory): CategoryMeta {
  return (
    PLACE_CATEGORIES.find((c) => c.value === category) ??
    PLACE_CATEGORIES[PLACE_CATEGORIES.length - 1]
  );
}

export function getCategoryLucideIcon(
  category: PlaceCategory,
  size = 15
): React.ReactElement {
  switch (category) {
    case 'sightseeing':
      return <Camera size={size} strokeWidth={2} />;
    case 'food':
      return <Utensils size={size} strokeWidth={2} />;
    case 'lodging':
      return <Hotel size={size} strokeWidth={2} />;
    case 'flights':
      return <Plane size={size} strokeWidth={2} />;
    case 'transit':
      return <TrainFront size={size} strokeWidth={2} />;
    case 'activity':
      return <Sparkles size={size} strokeWidth={2} />;
    case 'shopping':
      return <ShoppingBag size={size} strokeWidth={2} />;
    case 'other':
    default:
      return <MapPin size={size} strokeWidth={2} />;
  }
}

export const STATUS_ELIGIBLE_CATEGORIES: PlaceCategory[] = [
  'sightseeing',
  'food',
  'activity',
  'shopping',
  'other',
];

export function supportsPlaceStatus(category: PlaceCategory): boolean {
  return STATUS_ELIGIBLE_CATEGORIES.includes(category);
}

export interface PlaceStatusMeta {
  value: PlaceStatus;
  label: string;
  color: string;
  icon: React.ReactElement;
}

export const PLACE_STATUS_OPTIONS: PlaceStatusMeta[] = [
  {
    value: 'plan',
    label: 'Plan',
    color: '#0284C7',
    icon: <RadioButtonUncheckedRoundedIcon fontSize="small" />,
  },
  {
    value: 'completed',
    label: 'Completed',
    color: '#15803D',
    icon: <CheckCircleOutlineRoundedIcon fontSize="small" />,
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
    color: '#DC2626',
    icon: <CancelOutlinedIcon fontSize="small" />,
  },
];

export function getPlaceStatusMeta(status?: PlaceStatus): PlaceStatusMeta {
  return (
    PLACE_STATUS_OPTIONS.find((s) => s.value === status) ?? PLACE_STATUS_OPTIONS[0]
  );
}

export function getPlaceStatusLucideIcon(
  status?: PlaceStatus,
  size = 14
): React.ReactElement {
  switch (status) {
    case 'completed':
      return <CheckCircle2 size={size} strokeWidth={2} />;
    case 'cancelled':
      return <XCircle size={size} strokeWidth={2} />;
    case 'plan':
    default:
      return <Circle size={size} strokeWidth={2} />;
  }
}

export function mapPlaceCategoryToExpenseCategory(
  category: PlaceCategory
): ExpenseCategory {
  switch (category) {
    case 'flights':
      return 'flights';
    case 'lodging':
      return 'lodging';
    case 'food':
      return 'food';
    case 'transit':
      return 'transit';
    case 'activity':
    case 'sightseeing':
      return 'activities';
    case 'shopping':
      return 'shopping';
    case 'other':
    default:
      return 'other';
  }
}

export function getDateForTripDay(startDate: string, dayNumber: number): string {
  if (dayNumber <= 0 || !startDate) return 'Unscheduled';
  const base = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return `Day ${dayNumber}`;
  base.setDate(base.getDate() + (dayNumber - 1));
  return formatDatePreference(base, { includeYear: false, includeWeekday: true });
}

export function getISODateForTripDay(startDate: string, dayNumber: number): string {
  if (!startDate) return getLocalISODate(0);
  if (dayNumber <= 0) return startDate;
  const base = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return startDate;
  base.setDate(base.getDate() + (dayNumber - 1));
  const year = base.getFullYear();
  const month = String(base.getMonth() + 1).padStart(2, '0');
  const day = String(base.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTime12h(time24?: string): string {
  if (!time24) return '';
  return formatTimePreference(time24, { padHour12: true, fallback: time24 });
}

export function computeFlightDuration(depTime?: string, arrTime?: string): string | null {
  if (!depTime || !arrTime) return null;
  const [dh, dm] = depTime.split(':').map(Number);
  const [ah, am] = arrTime.split(':').map(Number);
  if ([dh, dm, ah, am].some((n) => Number.isNaN(n))) return null;
  const depMins = dh * 60 + dm;
  let arrMins = ah * 60 + am;
  if (arrMins < depMins) {
    arrMins += 24 * 60;
  }
  const diff = arrMins - depMins;
  if (diff <= 0) return null;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatShortDisplayDate(isoDate?: string): string {
  if (!isoDate) return '';
  return formatDatePreference(isoDate, { includeYear: true });
}

export function computeNights(checkInDate?: string, checkOutDate?: string): number | null {
  if (!checkInDate || !checkOutDate) return null;
  const start = new Date(`${checkInDate}T00:00:00`).getTime();
  const end = new Date(`${checkOutDate}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function getAirlineMonogram(airline: string, flightNumber: string): string {
  const cleanedFlight = flightNumber.trim().toUpperCase();
  const prefixMatch = cleanedFlight.match(/^[A-Z0-9]{2}/);
  if (prefixMatch) return prefixMatch[0];
  const words = airline.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return airline.trim().slice(0, 2).toUpperCase() || 'FL';
}
