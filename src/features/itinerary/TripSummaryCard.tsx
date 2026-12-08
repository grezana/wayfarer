import React, { useMemo } from 'react';
import { Backpack, FileText, MapPin, Wallet } from 'lucide-react';
import type { ChecklistItem, Expense, Place, Trip } from '../../db';
import { GlassStatTile } from '../../components/glass';
import { formatCurrency, getTripDurationDays } from '../trips/tripCovers';
import { convertToTripCurrency } from '../expenses/expenseCategories';

interface TripSummaryCardProps {
  trip: Trip;
  places: Place[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
  onNavigateBudget: () => void;
  onSwitchSection: (section: 'itinerary' | 'checklist' | 'notes') => void;
}

export const TripSummaryCard: React.FC<TripSummaryCardProps> = ({
  trip,
  places,
  expenses,
  checklistItems,
  onNavigateBudget,
  onSwitchSection,
}) => {
  const totalDays = getTripDurationDays(trip.startDate, trip.endDate);
  const scheduledStops = places.filter((p) => p.day >= 1).length;
  const packedCount = checklistItems.filter((i) => i.completed).length;
  const docCount = trip.documents?.length ?? 0;

  const totalSpent = useMemo(
    () =>
      expenses.reduce(
        (sum, exp) => sum + convertToTripCurrency(exp.amount, exp.currency, trip),
        0
      ),
    [expenses, trip]
  );

  const stats = [
    {
      label: 'ITINERARY',
      value: `${scheduledStops} ${scheduledStops === 1 ? 'stop' : 'stops'}`,
      subtitle: `${totalDays} ${totalDays === 1 ? 'day' : 'days'}`,
      icon: <MapPin size={16} strokeWidth={2} />,
      onClick: () => onSwitchSection('itinerary'),
    },
    {
      label: 'SPENT',
      value: formatCurrency(totalSpent, trip.currency),
      subtitle: `of ${formatCurrency(trip.budget, trip.currency)}`,
      icon: <Wallet size={16} strokeWidth={2} />,
      onClick: onNavigateBudget,
    },
    {
      label: 'PACKED',
      value: `${packedCount}/${checklistItems.length}`,
      subtitle: checklistItems.length === 0 ? 'Add items' : 'Checklist',
      icon: <Backpack size={16} strokeWidth={2} />,
      onClick: () => onSwitchSection('checklist'),
    },
    {
      label: 'DOCS',
      value: `${docCount}`,
      subtitle: trip.notes?.trim() ? 'Has notes' : 'Bookings',
      icon: <FileText size={16} strokeWidth={2} />,
      onClick: () => onSwitchSection('notes'),
    },
  ];

  return (
    <div className="relative z-10 grid grid-cols-2 min-[700px]:grid-cols-4 gap-3 min-[1101px]:gap-3.5">
      {stats.map((item) => (
        <GlassStatTile
          key={item.label}
          label={item.label}
          value={item.value}
          subtitle={item.subtitle}
          icon={item.icon}
          onClick={item.onClick}
          className="p-4 sm:p-4.5"
        />
      ))}
    </div>
  );
};
