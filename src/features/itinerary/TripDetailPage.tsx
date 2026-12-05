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
  IconButton,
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
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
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
} from '../../db';
import {
  formatDateRange,
  getTripDurationDays,
  resolveCoverStyle,
} from '../trips/tripCovers';
import {
  getDateForTripDay,
  getISODateForTripDay,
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
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, flex: 1 }}>
      {/* Hero Trip Header Card */}
      <Card sx={{ overflow: 'hidden', borderRadius: '26px' }}>
        <Box
          sx={{
            background: resolveCoverStyle(trip.cover),
            p: { xs: 2, sm: 2.5 },
            color: '#FFFFFF',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.75 }}>
            <IconButton
              size="small"
              onClick={() => navigate('/trips')}
              aria-label="Back to trips"
              sx={{
                width: 40,
                height: 40,
                minWidth: 40,
                minHeight: 40,
                borderRadius: '50%',
                bgcolor: 'rgba(0, 0, 0, 0.30)',
                color: '#FFFFFF',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.48)' },
              }}
            >
              <ArrowBackIosNewRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>

            <Button
              size="small"
              startIcon={<MapOutlinedIcon sx={{ fontSize: 17 }} />}
              onClick={() => navigate(`/map?tripId=${trip.id}`)}
              sx={{
                height: 38,
                borderRadius: 999,
                bgcolor: 'rgba(0, 0, 0, 0.30)',
                color: '#FFFFFF',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                px: 1.85,
                fontWeight: 600,
                fontSize: '0.8rem',
                '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.48)' },
              }}
            >
              View Map
            </Button>
          </Box>

          <Typography
            variant="h5"
            fontWeight={800}
            sx={{
              lineHeight: 1.18,
              fontSize: { xs: '1.4rem', sm: '1.65rem' },
              letterSpacing: '-0.025em',
              textShadow: '0 2px 8px rgba(0,0,0,0.25)',
            }}
          >
            {trip.name}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              opacity: 0.92,
              mt: 0.45,
              fontSize: '0.84rem',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {trip.destination} · {formatDateRange(trip.startDate, trip.endDate)}
          </Typography>
        </Box>
      </Card>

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
          background: theme.glass.pillTrackBg,
          backdropFilter: theme.glass.backdrop,
          WebkitBackdropFilter: theme.glass.backdrop,
          p: 0.55,
          borderRadius: 999,
          border: theme.glass.border,
          boxShadow: theme.glass.shadow,
          '& .MuiToggleButton-root': {
            border: 'none',
            borderRadius: '999px !important',
            py: 0.9,
            px: 1,
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '0.84rem',
            color: 'text.primary',
            whiteSpace: 'nowrap',
            transition: 'background-color 0.16s ease, color 0.16s ease',
            '&.Mui-selected': {
              bgcolor: theme.glass.pillActiveBg,
              color: theme.glass.pillActiveColor,
              fontWeight: 700,
              boxShadow: isLight
                ? 'inset 0 1px 0 rgba(255, 255, 255, 0.7)'
                : 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
              '&:hover': {
                bgcolor: theme.glass.pillActiveBg,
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
          {/* Unboxed Horizontal Day Selector matching ColorOS 17 */}
          <Tabs
            value={activeDay}
            onChange={(_, val: number) => setSelectedDay(val)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            TabIndicatorProps={{ style: { display: 'none' } }}
            sx={{
              minHeight: 54,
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
                borderRadius: '14px',
                border: '1.5px solid transparent',
                color: 'text.primary',
                transition: 'all 0.16s ease',
                '&.Mui-selected': {
                  borderColor: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, isLight ? 0.08 : 0.14),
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
                              bgcolor: isSelected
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
