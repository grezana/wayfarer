import React, { useMemo } from 'react';
import { Backpack, FileText, MapPin, Wallet } from 'lucide-react';
import type { ChecklistItem, Expense, Place, Trip } from '../../db';
import { usePrivacyMode } from '../../db/settingsStorage';
import { EL06StatTile } from '../../components/glass';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import { formatCurrency, getTripDurationDays, splitFormattedCurrency } from '../trips/tripCovers';
import {
  convertExpenseToDisplayCurrency,
  convertTripBudgetToCurrency,
} from '../expenses/expenseCategories';

interface TripSummaryCardProps {
  trip: Trip;
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
  hideBudget?: boolean;
  activeSection?: 'itinerary' | 'checklist' | 'notes';
  onNavigateBudget: () => void;
  onSwitchSection: (section: 'itinerary' | 'checklist' | 'notes') => void;
}

export const TripSummaryCard: React.FC<TripSummaryCardProps> = ({
  trip,
  places,
  expenses,
  checklistItems,
  hideBudget = false,
  activeSection,
  onNavigateBudget,
  onSwitchSection,
}) => {
  const { defaultCurrency } = useCurrencyPreference();
  const { effectiveHidden, maskMoney } = usePrivacyMode();
  const totalDays = getTripDurationDays(trip.startDate, trip.endDate);
  const scheduledStops = places.filter((p) => p.day >= 1).length;
  const packedCount = checklistItems.filter((i) => i.completed).length;
  const docCount = trip.documents?.length ?? 0;

  const totalSpent = useMemo(
    () =>
      hideBudget
        ? 0
        : expenses.reduce(
            (sum, exp) =>
              sum +
              convertExpenseToDisplayCurrency(
                exp.amount,
                exp.currency,
                trip,
                defaultCurrency
              ),
            0
          ),
    [expenses, trip, defaultCurrency, hideBudget]
  );

  const displayBudget = useMemo(
    () => (hideBudget ? 0 : convertTripBudgetToCurrency(trip, defaultCurrency)),
    [trip, defaultCurrency, hideBudget]
  );

  const spentParts = splitFormattedCurrency(totalSpent, defaultCurrency);

  const stats = [
    {
      label: 'ITINERARY',
      value: scheduledStops,
      unit: scheduledStops === 1 ? 'stop' : 'stops',
      subtitle: `${totalDays} ${totalDays === 1 ? 'day' : 'days'}`,
      icon: <MapPin size={15} strokeWidth={2} />,
      active: activeSection === 'itinerary',
      onClick: () => onSwitchSection('itinerary'),
    },
    hideBudget
      ? {
          label: 'SPENT',
          value: 'Hidden',
          subtitle: 'Owner restricted',
          icon: <Wallet size={16} strokeWidth={2} />,
          active: false,
          onClick: onNavigateBudget,
        }
      : {
          label: 'SPENT',
          prefix: spentParts.currencyLabel,
          value: effectiveHidden ? '••••' : spentParts.numberText,
          subtitle: `of ${maskMoney(formatCurrency(displayBudget, defaultCurrency))}`,
          icon: <Wallet size={16} strokeWidth={2} />,
          fitToWidth: true,
          active: false,
          onClick: onNavigateBudget,
        },
    {
      label: 'PACKED',
      value: `${packedCount}/${checklistItems.length}`,
      subtitle: checklistItems.length === 0 ? 'Add items' : 'Checklist',
      icon: <Backpack size={15} strokeWidth={2} />,
      active: activeSection === 'checklist',
      onClick: () => onSwitchSection('checklist'),
    },
    {
      label: 'DOCS',
      value: `${docCount}`,
      subtitle: trip.notes?.trim() ? 'Has notes' : 'Bookings',
      icon: <FileText size={15} strokeWidth={2} />,
      active: activeSection === 'notes',
      onClick: () => onSwitchSection('notes'),
    },
  ];

  return (
    <div className="relative z-10 grid grid-cols-2 min-[960px]:grid-cols-4 gap-3 min-[1101px]:gap-3.5">
      {stats.map((item) => (
        <EL06StatTile
          key={item.label}
          label={item.label}
          prefix={item.prefix}
          value={item.value}
          unit={item.unit}
          subtitle={item.subtitle}
          icon={item.icon}
          fitToWidth={item.fitToWidth}
          active={item.active}
          onClick={item.onClick}
        />
      ))}
    </div>
  );
};
