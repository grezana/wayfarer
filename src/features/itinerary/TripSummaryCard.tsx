import React, { useMemo } from 'react';
import { Box, Card, Typography, alpha, useTheme } from '@mui/material';
import type { ChecklistItem, Expense, Place, Trip } from '../../db';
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
  const theme = useTheme();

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
      sub: `${totalDays} ${totalDays === 1 ? 'day' : 'days'}`,
      onClick: () => onSwitchSection('itinerary'),
    },
    {
      label: 'SPENT',
      value: formatCurrency(totalSpent, trip.currency),
      sub: `of ${formatCurrency(trip.budget, trip.currency)}`,
      onClick: onNavigateBudget,
    },
    {
      label: 'PACKED',
      value: `${packedCount}/${checklistItems.length}`,
      sub: checklistItems.length === 0 ? 'Add items' : 'Checklist',
      onClick: () => onSwitchSection('checklist'),
    },
    {
      label: 'DOCS',
      value: `${docCount}`,
      sub: trip.notes?.trim() ? 'Has notes' : 'Bookings',
      onClick: () => onSwitchSection('notes'),
    },
  ];

  const isLight = theme.palette.mode === 'light';
  const rimStart = isLight ? 'rgba(255, 255, 255, 0.95)' : alpha(theme.palette.primary.main, 0.55);
  const rimMid = isLight ? 'rgba(255, 255, 255, 0.42)' : 'rgba(255, 255, 255, 0.12)';
  const rimEnd = isLight ? 'rgba(255, 255, 255, 0.85)' : alpha(theme.palette.secondary.main, 0.48);

  return (
    <Box
      sx={{
        position: 'relative',
        zIndex: 1,
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          md: 'repeat(4, minmax(0, 1fr))',
        },
        gap: { xs: 1.35, sm: 1.5 },
      }}
    >
      {stats.map((item) => (
        <Card
          key={item.label}
          onClick={item.onClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              item.onClick();
            }
          }}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            p: { xs: 1.75, sm: 2 },
            borderRadius: '22px',
            cursor: 'pointer',
            minWidth: 0,
            background: isLight
              ? 'linear-gradient(155deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 100%)'
              : 'linear-gradient(155deg, rgba(16, 22, 36, 0.62) 0%, rgba(12, 16, 28, 0.52) 100%)',
            backdropFilter: 'blur(26px) saturate(190%)',
            WebkitBackdropFilter: 'blur(26px) saturate(190%)',
            border: isLight
              ? '1px solid rgba(255, 255, 255, 0.88)'
              : '1px solid rgba(255, 255, 255, 0.14)',
            boxShadow: isLight
              ? `0 12px 30px rgba(15, 23, 42, 0.06), inset 0 1.5px 0 rgba(255, 255, 255, 0.94)`
              : `0 14px 34px rgba(0, 0, 0, 0.44), 0 0 18px ${alpha(theme.palette.primary.main, 0.08)}, inset 0 1.5px 0 rgba(255, 255, 255, 0.20)`,
            transition: 'transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease',
            '&::before': {
              content: '""',
              position: 'absolute',
              inset: 0,
              borderRadius: 'inherit',
              padding: '1px',
              background: `linear-gradient(145deg, ${rimStart} 0%, ${rimMid} 50%, ${rimEnd} 100%)`,
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              pointerEvents: 'none',
            },
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: isLight
                ? `0 16px 36px rgba(15, 23, 42, 0.10), inset 0 1.5px 0 rgba(255, 255, 255, 0.98)`
                : `0 18px 40px rgba(0, 0, 0, 0.56), 0 0 24px ${alpha(theme.palette.primary.main, 0.16)}, inset 0 1.5px 0 rgba(255, 255, 255, 0.28)`,
            },
            '&:active': {
              transform: 'scale(0.98)',
            },
            '&:focus-visible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2,
            },
          }}
        >
          <Typography
            variant="caption"
            fontWeight={700}
            color="text.secondary"
            noWrap
            sx={{
              display: 'block',
              fontSize: '0.68rem',
              letterSpacing: '0.07em',
              mb: 0.45,
            }}
          >
            {item.label}
          </Typography>
          <Typography
            variant="subtitle1"
            fontWeight={800}
            noWrap
            sx={{
              fontSize: { xs: '1.05rem', sm: '1.15rem' },
              lineHeight: 1.25,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '-0.015em',
            }}
          >
            {item.value}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{
              display: 'block',
              mt: 0.35,
              fontSize: '0.75rem',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {item.sub}
          </Typography>
        </Card>
      ))}
    </Box>
  );
};
