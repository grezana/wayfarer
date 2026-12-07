import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Fab,
  Snackbar,
  Stack,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import ExploreIcon from '@mui/icons-material/Explore';
import {
  useChecklist,
  useExpenses,
  usePlaces,
  useTrip,
  useTrips,
  type Expense,
  type NewPlace,
  type Place,
  type PlaceStatus,
} from '../../db';
import {
  getTripDurationDays,
} from '../trips/tripCovers';
import {
  getDateForTripDay,
  getISODateForTripDay,
  getPlaceStatusMeta,
  mapPlaceCategoryToExpenseCategory,
} from './placeCategories';
import { ItineraryStopCard } from './ItineraryStopCard';
import { FlightCard } from './FlightCard';
import { LodgingCard } from './LodgingCard';
import { TransitCard } from './TransitCard';
import { PlaceFormDialog, type PlaceExpenseInput } from './PlaceFormDialog';
import { TripSummaryCard } from './TripSummaryCard';
import { TripChecklistSection } from './TripChecklistSection';
import { TripNotesDocsSection } from './TripNotesDocsSection';

function formatHeroSubtitle(destination: string, startDate: string, endDate: string): string {
  const cleanDest = (destination ?? '').replace(/\s*\([^)]*\)/g, '').trim();
  const cleanStart = (startDate ?? '').replace(/\s*\([^)]*\)/g, '').trim();
  const cleanEnd = (endDate ?? '').replace(/\s*\([^)]*\)/g, '').trim();

  let datePart = '';
  if (cleanStart && cleanEnd) {
    const start = new Date(`${cleanStart}T00:00:00`);
    const end = new Date(`${cleanEnd}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      datePart = `${cleanStart} – ${cleanEnd}`;
    } else {
      const sameYear = start.getFullYear() === end.getFullYear();
      const startStr = start.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        ...(sameYear ? {} : { year: 'numeric' }),
      });
      const endStr = end.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      datePart = `${startStr} – ${endStr}`;
    }
  }

  const cleanDate = datePart.replace(/\s*\([^)]*\)/g, '').trim();
  if (cleanDest && cleanDate) return `${cleanDest} · ${cleanDate}`;
  return cleanDest || cleanDate;
}

const HERO_COVER_PALETTES: Record<
  string,
  { c1: string; c2: string; c3: string; c4: string }
> = {
  'teal-lagoon': {
    c1: '#008B8B',
    c2: '#26B5A8',
    c3: '#0E4C75',
    c4: '#1E2D5C',
  },
  'sunset-coral': {
    c1: '#A81E24',
    c2: '#DF6D2D',
    c3: '#68245B',
    c4: '#1D2558',
  },
  'alpine-fjord': {
    c1: '#00629B',
    c2: '#2B95D6',
    c3: '#1B3A6B',
    c4: '#29225C',
  },
  'bamboo-grove': {
    c1: '#1E6F3E',
    c2: '#4BA468',
    c3: '#164E54',
    c4: '#172E44',
  },
  'amber-dunes': {
    c1: '#A65400',
    c2: '#DF8B2E',
    c3: '#6A2E38',
    c4: '#241F46',
  },
  'twilight-plum': {
    c1: '#5D3FA3',
    c2: '#9C5CD4',
    c3: '#293B7A',
    c4: '#1B224C',
  },
};

function resolveHeroCoverBackdrop(
  cover: string | undefined,
  isLight: boolean
): { mesh: string; imageUrl: string | null } {
  const palette =
    (cover && HERO_COVER_PALETTES[cover]) || HERO_COVER_PALETTES['teal-lagoon'];
  const isImage =
    Boolean(cover) &&
    !HERO_COVER_PALETTES[cover!] &&
    !cover!.startsWith('linear-gradient');

  const mesh = isLight
    ? [
        `radial-gradient(82% 72% at 14% 8%, ${alpha(palette.c1, 0.36)} 0%, transparent 68%)`,
        `radial-gradient(68% 64% at 56% 18%, ${alpha(palette.c2, 0.32)} 0%, transparent 68%)`,
        `radial-gradient(76% 68% at 92% 22%, ${alpha(palette.c3, 0.28)} 0%, transparent 72%)`,
        `radial-gradient(70% 62% at 78% 62%, ${alpha(palette.c4, 0.22)} 0%, transparent 74%)`,
      ].join(', ')
    : [
        `radial-gradient(84% 72% at 12% 6%, ${alpha(palette.c1, 0.88)} 0%, transparent 66%)`,
        `radial-gradient(66% 60% at 58% 16%, ${alpha(palette.c2, 0.72)} 0%, transparent 66%)`,
        `radial-gradient(78% 68% at 94% 24%, ${alpha(palette.c3, 0.78)} 0%, transparent 72%)`,
        `radial-gradient(72% 64% at 76% 64%, ${alpha(palette.c4, 0.68)} 0%, transparent 74%)`,
      ].join(', ');

  return { mesh, imageUrl: isImage ? cover! : null };
}

type TripSection = 'itinerary' | 'checklist' | 'notes';

export const TripDetailPage: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const numericTripId = tripId ? Number(tripId) : undefined;
  const navigate = useNavigate();
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';

  const { trip, isLoading: tripLoading } = useTrip(numericTripId);
  const { updateTrip } = useTrips();
  const {
    places,
    isLoading: placesLoading,
    addPlace,
    updatePlace,
    deletePlace,
    reorderPlaces,
  } = usePlaces(numericTripId);
  const {
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
  } = useExpenses(numericTripId);
  const { items: checklistItems } = useChecklist(numericTripId);

  const [section, setSection] = useState<TripSection>('itinerary');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState<Place | null>(null);

  const [draggedPlaceId, setDraggedPlaceId] = useState<number | null>(null);
  const [dropTargetPlaceId, setDropTargetPlaceId] = useState<number | null>(null);
  const [dropTargetTabDay, setDropTargetTabDay] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const totalDays = useMemo(() => {
    if (!trip) return 1;
    return getTripDurationDays(trip.startDate, trip.endDate);
  }, [trip]);

  const activeDay = selectedDay > totalDays ? 1 : selectedDay;

  const dayPlaces = useMemo(
    () =>
      places
        .filter((p) => p.day === activeDay)
        .sort((a, b) => a.order - b.order),
    [places, activeDay]
  );

  const dayFlights = useMemo(
    () => dayPlaces.filter((p) => p.category === 'flights'),
    [dayPlaces]
  );
  const dayLodging = useMemo(
    () => dayPlaces.filter((p) => p.category === 'lodging'),
    [dayPlaces]
  );
  const dayTransit = useMemo(
    () => dayPlaces.filter((p) => p.category === 'transit'),
    [dayPlaces]
  );
  const dayStops = useMemo(
    () =>
      dayPlaces.filter(
        (p) =>
          p.category !== 'flights' &&
          p.category !== 'lodging' &&
          p.category !== 'transit'
      ),
    [dayPlaces]
  );

  const expenseByPlaceId = useMemo(() => {
    const map = new Map<number, Expense>();
    expenses.forEach((exp) => {
      if (exp.placeId !== undefined) {
        map.set(exp.placeId, exp);
      }
    });
    return map;
  }, [expenses]);

  const handleOpenAdd = () => {
    setEditingPlace(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (place: Place) => {
    setEditingPlace(place);
    setDialogOpen(true);
  };

  const handleSavePlace = async (
    data: NewPlace,
    existingId?: number,
    expenseInput?: PlaceExpenseInput | null
  ) => {
    let savedPlaceId: number;
    if (existingId !== undefined) {
      await updatePlace(existingId, data);
      savedPlaceId = existingId;
      setToastMessage(`Updated "${data.name}"`);
    } else {
      savedPlaceId = await addPlace(data);
      setToastMessage(`Added "${data.name}"`);
    }

    if (trip) {
      const existingExpense = expenseByPlaceId.get(savedPlaceId);
      const expenseDate = getISODateForTripDay(trip.startDate, data.day);
      const expenseCategory = mapPlaceCategoryToExpenseCategory(data.category);

      if (expenseInput && expenseInput.amount > 0) {
        if (existingExpense?.id !== undefined) {
          await updateExpense(existingExpense.id, {
            amount: expenseInput.amount,
            currency: expenseInput.currency,
            category: expenseCategory,
            date: expenseDate,
            note: data.name,
            placeId: savedPlaceId,
          });
        } else {
          await addExpense({
            tripId: data.tripId,
            amount: expenseInput.amount,
            currency: expenseInput.currency,
            category: expenseCategory,
            date: expenseDate,
            note: data.name,
            placeId: savedPlaceId,
          });
        }
      } else if (existingExpense?.id !== undefined) {
        await deleteExpense(existingExpense.id);
      }
    }

    setSelectedDay(data.day);
  };

  const handleMoveToDay = async (place: Place, targetDay: number) => {
    if (place.id === undefined) return;
    const targetDayCount = places.filter((p) => p.day === targetDay).length;
    await updatePlace(place.id, {
      day: targetDay,
      order: targetDayCount,
    });

    const linkedExpense = expenseByPlaceId.get(place.id);
    if (trip && linkedExpense?.id !== undefined) {
      await updateExpense(linkedExpense.id, {
        date: getISODateForTripDay(trip.startDate, targetDay),
      });
    }

    setToastMessage(
      targetDay === 0
        ? `Moved "${place.name}" to Saved Ideas`
        : `Moved "${place.name}" to Day ${targetDay}`
    );
  };

  const handleChangeStatus = async (place: Place, status: PlaceStatus) => {
    if (place.id === undefined) return;
    await updatePlace(place.id, { status });
    setToastMessage(`Marked "${place.name}" as ${getPlaceStatusMeta(status).label}`);
  };

  const handleDropOnCard = async (targetPlace: Place) => {
    if (
      draggedPlaceId === null ||
      targetPlace.id === undefined ||
      draggedPlaceId === targetPlace.id
    ) {
      setDraggedPlaceId(null);
      setDropTargetPlaceId(null);
      return;
    }

    const currentList = [...dayPlaces];
    const fromIdx = currentList.findIndex((p) => p.id === draggedPlaceId);
    const toIdx = currentList.findIndex((p) => p.id === targetPlace.id);

    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = currentList.splice(fromIdx, 1);
    currentList.splice(toIdx, 0, moved);

    const updates = currentList
      .filter((p): p is Place & { id: number } => p.id !== undefined)
      .map((p, idx) => ({
        id: p.id,
        day: activeDay,
        order: idx,
      }));

    setDraggedPlaceId(null);
    setDropTargetPlaceId(null);
    await reorderPlaces(updates);
  };

  const handleDropOnDayTab = async (targetDay: number) => {
    if (draggedPlaceId === null) return;
    const draggedPlace = places.find((p) => p.id === draggedPlaceId);
    setDraggedPlaceId(null);
    setDropTargetTabDay(null);

    if (!draggedPlace || draggedPlace.day === targetDay) return;
    await handleMoveToDay(draggedPlace, targetDay);
  };

  if (tripLoading || placesLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!trip || numericTripId === undefined) {
    return (
      <Box sx={{ pt: 'calc(76px + env(safe-area-inset-top))' }}>
        <Card>
          <CardContent sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              Trip not found
            </Typography>
            <Button variant="contained" onClick={() => navigate('/trips')} sx={{ mt: 1 }}>
              Back to Trips
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  const heroBackdrop = resolveHeroCoverBackdrop(trip.cover, isLight);

  return (
    <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
      {/* Full-Screen Edge-to-Edge Blended Top Cover Backdrop */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100vw',
          height: { xs: 475, sm: 495, md: 430 },
          pointerEvents: 'none',
          zIndex: 0,
          overflow: 'hidden',
        }}
      >
        {heroBackdrop.imageUrl ? (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url("${heroBackdrop.imageUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: isLight ? 0.34 : 0.68,
            }}
          />
        ) : null}

        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: heroBackdrop.mesh,
          }}
        />

        {/* Seamless progressive dissolve into the clean flat app canvas */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: isLight
              ? `linear-gradient(180deg, ${alpha(theme.palette.background.default, 0.12)} 0%, ${alpha(
                  theme.palette.background.default,
                  0.32
                )} 42%, ${alpha(theme.palette.background.default, 0.85)} 78%, ${
                  theme.palette.background.default
                } 100%)`
              : `linear-gradient(180deg, rgba(8, 10, 18, 0.10) 0%, rgba(8, 10, 18, 0.24) 40%, ${alpha(
                  theme.palette.background.default,
                  0.88
                )} 80%, ${theme.palette.background.default} 100%)`,
          }}
        />
      </Box>

      {/* Top Hero Header (Blended seamlessly over the full-screen cover) */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          pt: 'calc(66px + env(safe-area-inset-top))',
          pb: 0.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            mb: 1.5,
          }}
        >
          <Button
            size="small"
            startIcon={<MapOutlinedIcon sx={{ fontSize: 17 }} />}
            onClick={() => navigate(`/map?tripId=${trip.id}`)}
            sx={{
              height: 38,
              borderRadius: 999,
              background: isLight
                ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.54) 100%)'
                : 'linear-gradient(145deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.06) 100%)',
              color: isLight ? 'text.primary' : '#FFFFFF',
              backdropFilter: 'blur(22px) saturate(185%)',
              WebkitBackdropFilter: 'blur(22px) saturate(185%)',
              border: isLight
                ? '1px solid rgba(255, 255, 255, 0.92)'
                : '1px solid rgba(255, 255, 255, 0.28)',
              boxShadow: isLight
                ? 'inset 0 1.5px 0 rgba(255, 255, 255, 0.95), 0 6px 18px rgba(15, 23, 42, 0.08)'
                : 'inset 0 1.5px 0 rgba(255, 255, 255, 0.34), 0 8px 22px rgba(0, 0, 0, 0.28)',
              px: 1.9,
              fontWeight: 600,
              fontSize: '0.82rem',
              transition:
                'transform 0.16s cubic-bezier(0.16, 1, 0.3, 1), background 0.18s ease',
              '&:hover': {
                transform: 'translateY(-1px)',
                background: isLight
                  ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.72) 100%)'
                  : 'linear-gradient(145deg, rgba(255, 255, 255, 0.26) 0%, rgba(255, 255, 255, 0.12) 100%)',
              },
            }}
          >
            View Map
          </Button>
        </Box>

        <Box>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              color: isLight ? 'text.primary' : '#FFFFFF',
              lineHeight: 1.15,
              fontSize: { xs: '1.62rem', sm: '1.95rem' },
              letterSpacing: '-0.028em',
              textWrap: 'balance',
              textShadow: isLight ? 'none' : '0 2px 16px rgba(0, 0, 0, 0.35)',
            }}
          >
            {trip.name}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: isLight ? 'text.secondary' : 'rgba(255, 255, 255, 0.80)',
              mt: 0.5,
              fontSize: '0.88rem',
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatHeroSubtitle(trip.destination, trip.startDate, trip.endDate)}
          </Typography>
        </Box>
      </Box>

      <TripSummaryCard
        trip={trip}
        places={places}
        expenses={expenses}
        checklistItems={checklistItems}
        onNavigateBudget={() => navigate(`/budget?tripId=${trip.id}`)}
        onSwitchSection={setSection}
      />

      {/* Fluid Glass Section Segmented Pill */}
      <ToggleButtonGroup
        value={section}
        exclusive
        fullWidth
        onChange={(_, next: TripSection | null) => {
          if (next) setSection(next);
        }}
        aria-label="Trip sections"
        sx={{
          position: 'relative',
          zIndex: 1,
          background: theme.glass.pillTrackBg,
          backdropFilter: theme.glass.menuBackdrop,
          WebkitBackdropFilter: theme.glass.menuBackdrop,
          p: 0.55,
          borderRadius: 999,
          border: theme.glass.border,
          boxShadow: theme.glass.shadow,
          '& .MuiToggleButton-root': {
            border: '1px solid transparent',
            borderRadius: '999px !important',
            py: 0.9,
            px: 1,
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '0.84rem',
            color: 'text.primary',
            whiteSpace: 'nowrap',
            transition:
              'background 0.18s ease, color 0.16s ease, box-shadow 0.18s ease, border-color 0.18s ease',
            '&.Mui-selected': {
              background: theme.glass.pillActiveBg,
              color: theme.glass.pillActiveColor,
              fontWeight: 700,
              borderColor: alpha(theme.palette.primary.main, isLight ? 0.22 : 0.34),
              boxShadow: theme.glass.pillActiveShadow,
              '&:hover': {
                background: theme.glass.pillActiveBg,
              },
            },
          },
        }}
      >
        <ToggleButton value="itinerary">Itinerary</ToggleButton>
        <ToggleButton value="checklist">Packing</ToggleButton>
        <ToggleButton value="notes">Notes &amp; Docs</ToggleButton>
      </ToggleButtonGroup>

      {section === 'itinerary' && (
        <>
          {/* Frosted Horizontal Day Selector */}
          <Tabs
            value={activeDay}
            onChange={(_, val: number) => setSelectedDay(val)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            TabIndicatorProps={{ style: { display: 'none' } }}
            sx={{
              minHeight: 56,
              '& .MuiTabs-scroller': {
                overflowY: 'visible',
              },
              '& .MuiTabs-scrollButtons.Mui-disabled': {
                opacity: 0.25,
              },
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                minHeight: 52,
                minWidth: 82,
                px: 1.5,
                py: 0.75,
                mr: 0.75,
                borderRadius: '16px',
                border: '1px solid transparent',
                color: 'text.primary',
                transition: 'all 0.18s ease',
                '&:hover': {
                  background: theme.glass.wellBg,
                },
                '&.Mui-selected': {
                  borderColor: alpha(theme.palette.primary.main, isLight ? 0.42 : 0.5),
                  background: theme.glass.pillActiveBg,
                  backdropFilter: 'blur(18px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(18px) saturate(180%)',
                  boxShadow: theme.glass.pillActiveShadow,
                  color: 'primary.main',
                },
              },
            }}
          >
            {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
              const count = places.filter((p) => p.day === dayNum).length;
              const isTabDropTarget = dropTargetTabDay === dayNum;
              const isSelected = activeDay === dayNum;
              return (
                <Tab
                  key={dayNum}
                  value={dayNum}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDropTargetTabDay(dayNum);
                  }}
                  onDragLeave={() => setDropTargetTabDay(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnDayTab(dayNum);
                  }}
                  sx={{
                    bgcolor: isTabDropTarget
                      ? alpha(theme.palette.primary.main, 0.2)
                      : undefined,
                  }}
                  label={
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography
                          variant="body2"
                          fontWeight={isSelected ? 700 : 600}
                          color={isSelected ? 'primary.main' : 'text.primary'}
                          sx={{ fontSize: '0.84rem', lineHeight: 1.2 }}
                        >
                          Day {dayNum}
                        </Typography>
                        {count > 0 && (
                          <Chip
                            size="small"
                            label={count}
                            sx={{
                              height: 17,
                              minWidth: 17,
                              fontSize: '0.65rem',
                              fontWeight: 700,
                              fontVariantNumeric: 'tabular-nums',
                              background: isSelected
                                ? alpha(theme.palette.primary.main, 0.18)
                                : theme.glass.wellBg,
                              color: isSelected ? 'primary.main' : 'text.secondary',
                              '& .MuiChip-label': { px: 0.6 },
                            }}
                          />
                        )}
                      </Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          fontSize: '0.68rem',
                          mt: 0.25,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {getDateForTripDay(trip.startDate, dayNum)}
                      </Typography>
                    </Box>
                  }
                />
              );
            })}

            <Tab
              value={0}
              onDragOver={(e) => {
                e.preventDefault();
                setDropTargetTabDay(0);
              }}
              onDragLeave={() => setDropTargetTabDay(null)}
              onDrop={(e) => {
                e.preventDefault();
                handleDropOnDayTab(0);
              }}
              label={
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.2 }}>
                  <Typography
                    variant="body2"
                    fontWeight={activeDay === 0 ? 700 : 600}
                    color={activeDay === 0 ? 'primary.main' : 'text.primary'}
                    sx={{ fontSize: '0.84rem', lineHeight: 1.2 }}
                  >
                    Ideas
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', mt: 0.25 }}>
                    Unscheduled
                  </Typography>
                </Box>
              }
            />
          </Tabs>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 0.5 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              sx={{ letterSpacing: '0.07em', fontSize: '0.72rem' }}
            >
              {activeDay === 0
                ? 'SAVED IDEAS'
                : `DAY ${activeDay} · ${getDateForTripDay(trip.startDate, activeDay).toUpperCase()}`}
            </Typography>
            {dayStops.length > 1 && (
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                Drag stops to reorder
              </Typography>
            )}
          </Box>

          {dayPlaces.length === 0 ? (
            <Card
              sx={{
                borderStyle: 'dashed',
                borderWidth: 1.5,
                borderColor: alpha(theme.palette.primary.main, 0.28),
              }}
            >
              <CardContent
                sx={{
                  p: 3.5,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 1.25,
                }}
              >
                <ExploreIcon sx={{ fontSize: 34, color: 'primary.main', opacity: 0.85 }} />
                <Typography variant="subtitle1" fontWeight={700}>
                  {activeDay === 0 ? 'No saved ideas yet' : `Nothing planned for Day ${activeDay}`}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 270 }}>
                  Add flights, lodging, transit, restaurants, or landmarks to build out your route.
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleOpenAdd}
                  sx={{ mt: 0.5 }}
                >
                  Add Place
                </Button>
              </CardContent>
            </Card>
          ) : (
            (() => {
              const hasLogistics =
                dayFlights.length > 0 || dayLodging.length > 0 || dayTransit.length > 0;
              const hasStops = dayStops.length > 0;

              const logisticsBlock = hasLogistics ? (
                <Stack spacing={2.25}>
                  {dayFlights.length > 0 && (
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={700}
                        sx={{ display: 'block', px: 0.5, mb: 1, letterSpacing: '0.07em', fontSize: '0.7rem' }}
                      >
                        FLIGHTS
                      </Typography>
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns:
                            !hasStops && dayFlights.length > 1
                              ? { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }
                              : '1fr',
                          gap: 1.5,
                        }}
                      >
                        {dayFlights.map((place) => (
                          <FlightCard
                            key={place.id}
                            place={place}
                            linkedExpense={
                              place.id !== undefined ? expenseByPlaceId.get(place.id) : undefined
                            }
                            totalDays={totalDays}
                            tripStartDate={trip.startDate}
                            onEdit={handleOpenEdit}
                            onMoveToDay={handleMoveToDay}
                            onDelete={async (p) => {
                              if (p.id !== undefined) {
                                await deletePlace(p.id);
                                setToastMessage(`Removed "${p.name}"`);
                              }
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}

                  {dayLodging.length > 0 && (
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={700}
                        sx={{ display: 'block', px: 0.5, mb: 1, letterSpacing: '0.07em', fontSize: '0.7rem' }}
                      >
                        LODGING
                      </Typography>
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns:
                            !hasStops && dayLodging.length > 1
                              ? { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }
                              : '1fr',
                          gap: 1.5,
                        }}
                      >
                        {dayLodging.map((place) => (
                          <LodgingCard
                            key={place.id}
                            place={place}
                            linkedExpense={
                              place.id !== undefined ? expenseByPlaceId.get(place.id) : undefined
                            }
                            totalDays={totalDays}
                            tripStartDate={trip.startDate}
                            onEdit={handleOpenEdit}
                            onMoveToDay={handleMoveToDay}
                            onDelete={async (p) => {
                              if (p.id !== undefined) {
                                await deletePlace(p.id);
                                setToastMessage(`Removed "${p.name}"`);
                              }
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}

                  {dayTransit.length > 0 && (
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={700}
                        sx={{ display: 'block', px: 0.5, mb: 1, letterSpacing: '0.07em', fontSize: '0.7rem' }}
                      >
                        TRANSIT
                      </Typography>
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns:
                            !hasStops && dayTransit.length > 1
                              ? { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }
                              : '1fr',
                          gap: 1.5,
                        }}
                      >
                        {dayTransit.map((place) => (
                          <TransitCard
                            key={place.id}
                            place={place}
                            linkedExpense={
                              place.id !== undefined ? expenseByPlaceId.get(place.id) : undefined
                            }
                            totalDays={totalDays}
                            tripStartDate={trip.startDate}
                            onEdit={handleOpenEdit}
                            onMoveToDay={handleMoveToDay}
                            onDelete={async (p) => {
                              if (p.id !== undefined) {
                                await deletePlace(p.id);
                                setToastMessage(`Removed "${p.name}"`);
                              }
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                </Stack>
              ) : null;

              const stopsBlock = hasStops ? (
                <Box>
                  {hasLogistics && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={700}
                      sx={{ display: 'block', px: 0.5, mb: 1, letterSpacing: '0.07em', fontSize: '0.7rem' }}
                    >
                      PLACES &amp; ACTIVITIES
                    </Typography>
                  )}
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns:
                        !hasLogistics && dayStops.length > 1
                          ? { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }
                          : '1fr',
                      gap: 1.5,
                    }}
                  >
                    {dayStops.map((place, index) => (
                      <ItineraryStopCard
                        key={place.id}
                        place={place}
                        linkedExpense={
                          place.id !== undefined ? expenseByPlaceId.get(place.id) : undefined
                        }
                        index={index}
                        totalDays={totalDays}
                        tripStartDate={trip.startDate}
                        isDragging={draggedPlaceId === place.id}
                        isDropTarget={dropTargetPlaceId === place.id}
                        onDragStart={() => {
                          if (place.id !== undefined) setDraggedPlaceId(place.id);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (place.id !== undefined && place.id !== draggedPlaceId) {
                            setDropTargetPlaceId(place.id);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDropOnCard(place);
                        }}
                        onDragEnd={() => {
                          setDraggedPlaceId(null);
                          setDropTargetPlaceId(null);
                        }}
                        onEdit={handleOpenEdit}
                        onChangeStatus={handleChangeStatus}
                        onMoveToDay={handleMoveToDay}
                        onDelete={async (p) => {
                          if (p.id !== undefined) {
                            await deletePlace(p.id);
                            setToastMessage(`Removed "${p.name}"`);
                          }
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              ) : null;

              return (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns:
                      hasLogistics && hasStops
                        ? { xs: '1fr', md: '5fr 7fr' }
                        : '1fr',
                    gap: 2.25,
                    alignItems: 'start',
                  }}
                >
                  {logisticsBlock}
                  {stopsBlock}
                </Box>
              );
            })()
          )}

          <Tooltip title="Add Place" placement="left">
            <Fab
              aria-label="Add Place"
              onClick={handleOpenAdd}
              sx={{
                position: 'fixed',
                bottom: { xs: 'calc(92px + env(safe-area-inset-bottom))', md: 28 },
                right: { xs: 20, md: 32 },
                zIndex: theme.zIndex.speedDial,
                width: 56,
                height: 56,
                minHeight: 56,
                borderRadius: '50%',
                transition: 'transform 0.18s ease, box-shadow 0.2s ease, background 0.2s ease',
                '&:hover': { transform: 'scale(1.06)' },
                '&:active': { transform: 'scale(0.94)' },
              }}
            >
              <AddIcon sx={{ fontSize: 26 }} />
            </Fab>
          </Tooltip>
        </>
      )}

      {section === 'checklist' && <TripChecklistSection tripId={numericTripId} />}

      {section === 'notes' && (
        <TripNotesDocsSection
          trip={trip}
          onUpdateTrip={updateTrip}
          onNotify={(msg) => setToastMessage(msg)}
        />
      )}

      <PlaceFormDialog
        open={dialogOpen}
        tripId={numericTripId}
        tripStartDate={trip.startDate}
        tripCurrency={trip.currency}
        tripExchangeRates={trip.exchangeRates}
        totalDays={totalDays}
        defaultDay={activeDay}
        nextOrder={dayPlaces.length}
        initialPlace={editingPlace}
        initialExpense={
          editingPlace?.id !== undefined
            ? expenseByPlaceId.get(editingPlace.id)
            : undefined
        }
        destinationHint={trip.destination}
        onClose={() => setDialogOpen(false)}
        onSave={handleSavePlace}
      />

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        sx={{ bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 28 } }}
      />
    </Box>
  );
};
