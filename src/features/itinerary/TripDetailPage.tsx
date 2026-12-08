import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Snackbar } from '@mui/material';
import { Compass, Map as MapIcon, Plus } from 'lucide-react';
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
  GlassButton,
  GlassCard,
  GlassFab,
  GlassSegmentedControl,
} from '../../components/glass';
import { getTripDurationDays } from '../trips/tripCovers';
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

const HERO_COVER_RGB: Record<string, { c1: string; c2: string }> = {
  'teal-lagoon': { c1: '0, 139, 139', c2: '14, 76, 117' },
  'sunset-coral': { c1: '180, 48, 42', c2: '223, 109, 45' },
  'alpine-fjord': { c1: '31, 95, 214', c2: '27, 58, 107' },
  'bamboo-grove': { c1: '30, 111, 62', c2: '22, 78, 84' },
  'amber-dunes': { c1: '166, 84, 0', c2: '106, 46, 56' },
  'twilight-plum': { c1: '93, 63, 163', c2: '41, 59, 122' },
};

function resolveHeroGradient(cover?: string): { gradient: string; imageUrl: string | null } {
  const palette = (cover && HERO_COVER_RGB[cover]) || HERO_COVER_RGB['teal-lagoon'];
  const isImage =
    Boolean(cover) &&
    !HERO_COVER_RGB[cover!] &&
    !cover!.startsWith('linear-gradient');

  const gradient = `radial-gradient(84% 80% at 14% 10%, rgba(${palette.c1}, 0.24) 0%, transparent 68%), radial-gradient(76% 72% at 92% 18%, rgba(${palette.c2}, 0.18) 0%, transparent 72%)`;

  return { gradient, imageUrl: isImage ? cover! : null };
}

type TripSection = 'itinerary' | 'checklist' | 'notes';

export const TripDetailPage: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const numericTripId = tripId ? Number(tripId) : undefined;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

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

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'packing' || tabParam === 'checklist') {
      setSection('checklist');
      if (window.innerWidth >= 700 && sideChecklistRef.current) {
        sideChecklistRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } else if (tabParam === 'notes') {
      setSection('notes');
      if (window.innerWidth >= 700 && sideNotesRef.current) {
        sideNotesRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } else if (tabParam === 'itinerary') {
      setSection('itinerary');
    }

    const dayParam = Number(searchParams.get('day'));
    if (Number.isInteger(dayParam) && dayParam >= 1) {
      setSelectedDay(dayParam);
    }
  }, [searchParams]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState<Place | null>(null);

  const [draggedPlaceId, setDraggedPlaceId] = useState<number | null>(null);
  const [dropTargetPlaceId, setDropTargetPlaceId] = useState<number | null>(null);
  const [dropTargetTabDay, setDropTargetTabDay] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sideChecklistRef = useRef<HTMLDivElement | null>(null);
  const sideNotesRef = useRef<HTMLDivElement | null>(null);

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

  const handleStatSwitchSection = (target: TripSection) => {
    setSection(target);
    if (typeof window !== 'undefined' && window.innerWidth >= 700) {
      if (target === 'checklist') {
        sideChecklistRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else if (target === 'notes') {
        sideNotesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  };

  if (tripLoading || placesLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--tm-accent)] border-t-transparent"
          role="status"
          aria-label="Loading trip"
        />
      </div>
    );
  }

  if (!trip || numericTripId === undefined) {
    return (
      <div className="pt-[calc(76px+env(safe-area-inset-top))] min-[700px]:pt-4">
        <GlassCard className="text-center flex flex-col items-center gap-3 p-8">
          <h2 className="text-[20px] font-bold text-[var(--tm-text)]">Trip not found</h2>
          <GlassButton variant="primary" onClick={() => navigate('/trips')}>
            Back to Trips
          </GlassButton>
        </GlassCard>
      </div>
    );
  }

  const hero = resolveHeroGradient(trip.cover);
  const ideasCount = places.filter((p) => p.day === 0).length;

  const dayChipsStrip = (
    <div
      role="tablist"
      aria-label="Trip days"
      className="flex items-center gap-2 overflow-x-auto py-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
        const count = places.filter((p) => p.day === dayNum).length;
        const isTabDropTarget = dropTargetTabDay === dayNum;
        const isSelected = activeDay === dayNum;
        return (
          <button
            key={dayNum}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => setSelectedDay(dayNum)}
            onDragOver={(e) => {
              e.preventDefault();
              setDropTargetTabDay(dayNum);
            }}
            onDragLeave={() => setDropTargetTabDay(null)}
            onDrop={(e) => {
              e.preventDefault();
              void handleDropOnDayTab(dayNum);
            }}
            style={
              isSelected || isTabDropTarget
                ? {
                    backgroundColor: 'var(--tm-accent-tint)',
                    borderColor: 'var(--tm-accent)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 6px 16px rgba(10, 15, 30, 0.08)',
                  }
                : {
                    background: 'var(--tm-glass-fill)',
                    borderColor: 'var(--tm-glass-border)',
                    backdropFilter: 'var(--tm-glass-blur)',
                    WebkitBackdropFilter: 'var(--tm-glass-blur)',
                    boxShadow: 'var(--tm-glass-highlight)',
                  }
            }
            className="flex flex-col items-center justify-center min-h-[54px] min-w-[90px] px-4 py-2 rounded-[20px] border shrink-0 cursor-pointer transition-all duration-150 active:scale-[0.97]"
          >
            <span className="flex items-center gap-1.5">
              <span
                className={[
                  'text-[13px] whitespace-nowrap',
                  isSelected
                    ? 'font-bold text-[var(--tm-accent)]'
                    : 'font-semibold text-[var(--tm-text)]',
                ].join(' ')}
              >
                Day {dayNum}
              </span>
              {count > 0 && (
                <span
                  className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold tabular-nums"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--tm-accent)'
                      : 'var(--tm-glass-fill-hover)',
                    color: isSelected
                      ? 'var(--tm-on-accent)'
                      : 'var(--tm-text-secondary)',
                  }}
                >
                  {count}
                </span>
              )}
            </span>
            <span className="text-[11px] font-medium text-[var(--tm-text-secondary)] tabular-nums mt-0.5 whitespace-nowrap">
              {getDateForTripDay(trip.startDate, dayNum)}
            </span>
          </button>
        );
      })}

      <button
        type="button"
        role="tab"
        aria-selected={activeDay === 0}
        onClick={() => setSelectedDay(0)}
        onDragOver={(e) => {
          e.preventDefault();
          setDropTargetTabDay(0);
        }}
        onDragLeave={() => setDropTargetTabDay(null)}
        onDrop={(e) => {
          e.preventDefault();
          void handleDropOnDayTab(0);
        }}
        style={
          activeDay === 0 || dropTargetTabDay === 0
            ? {
                backgroundColor: 'var(--tm-accent-tint)',
                borderColor: 'var(--tm-accent)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
              }
            : {
                background: 'var(--tm-glass-fill)',
                borderColor: 'var(--tm-glass-border)',
                backdropFilter: 'var(--tm-glass-blur)',
                WebkitBackdropFilter: 'var(--tm-glass-blur)',
                boxShadow: 'var(--tm-glass-highlight)',
              }
        }
        className="flex flex-col items-center justify-center min-h-[54px] min-w-[88px] px-4 py-2 rounded-[20px] border shrink-0 cursor-pointer transition-all duration-150 active:scale-[0.97]"
      >
        <span className="flex items-center gap-1.5">
          <span
            className={[
              'text-[13px] whitespace-nowrap',
              activeDay === 0
                ? 'font-bold text-[var(--tm-accent)]'
                : 'font-semibold text-[var(--tm-text)]',
            ].join(' ')}
          >
            Ideas
          </span>
          {ideasCount > 0 && (
            <span
              className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold tabular-nums"
              style={{
                backgroundColor:
                  activeDay === 0 ? 'var(--tm-accent)' : 'var(--tm-glass-fill-hover)',
                color:
                  activeDay === 0 ? 'var(--tm-on-accent)' : 'var(--tm-text-secondary)',
              }}
            >
              {ideasCount}
            </span>
          )}
        </span>
        <span className="text-[11px] font-medium text-[var(--tm-text-secondary)] mt-0.5 whitespace-nowrap">
          Unscheduled
        </span>
      </button>
    </div>
  );

  const itineraryContent = (
    <div className="flex flex-col gap-4">
      {dayChipsStrip}

      <div className="flex items-center justify-between px-1">
        <span className="tm-label text-[var(--tm-text-secondary)]">
          {activeDay === 0
            ? 'SAVED IDEAS'
            : `DAY ${activeDay} · ${getDateForTripDay(trip.startDate, activeDay).toUpperCase()}`}
        </span>
        {dayStops.length > 1 && (
          <span className="text-[12px] font-medium text-[var(--tm-text-secondary)]">
            Drag stops to reorder
          </span>
        )}
      </div>

      {dayPlaces.length === 0 ? (
        <GlassCard className="border-dashed border-2 border-[var(--tm-accent-tint-border)] p-8 text-center flex flex-col items-center gap-3">
          <span
            className="w-12 h-12 rounded-[16px] inline-flex items-center justify-center"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
            }}
          >
            <Compass size={24} strokeWidth={2} />
          </span>
          <h3 className="text-[17px] font-bold text-[var(--tm-text)]">
            {activeDay === 0 ? 'No saved ideas yet' : `Nothing planned for Day ${activeDay}`}
          </h3>
          <p className="max-w-[290px] text-[13px] font-medium text-[var(--tm-text-secondary)]">
            Add flights, lodging, transit, restaurants, or landmarks to build out your route.
          </p>
          <GlassButton
            variant="tinted"
            size="sm"
            startIcon={<Plus size={16} strokeWidth={2} />}
            onClick={handleOpenAdd}
          >
            Add Place
          </GlassButton>
        </GlassCard>
      ) : (
        <div className="flex flex-col gap-5">
          {dayFlights.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <span className="tm-label px-1 text-[var(--tm-text-secondary)]">
                FLIGHTS
              </span>
              <div className="grid grid-cols-1 gap-3.5">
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
              </div>
            </section>
          )}

          {dayLodging.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <span className="tm-label px-1 text-[var(--tm-text-secondary)]">
                LODGING
              </span>
              <div className="grid grid-cols-1 gap-3.5">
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
              </div>
            </section>
          )}

          {dayTransit.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <span className="tm-label px-1 text-[var(--tm-text-secondary)]">
                TRANSIT
              </span>
              <div className="grid grid-cols-1 gap-3.5">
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
              </div>
            </section>
          )}

          {dayStops.length > 0 && (
            <section className="flex flex-col gap-2.5">
              {(dayFlights.length > 0 || dayLodging.length > 0 || dayTransit.length > 0) && (
                <span className="tm-label px-1 text-[var(--tm-text-secondary)]">
                  PLACES &amp; ACTIVITIES
                </span>
              )}
              <div className="grid grid-cols-1 gap-3.5">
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
                      void handleDropOnCard(place);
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
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-1 flex-col gap-5 pt-[calc(64px+env(safe-area-inset-top))] min-[700px]:pt-1">
      {/* Phone (< 700px): Single column layout with segmented Itinerary / Packing / Notes & Docs */}
      <div className="flex flex-col gap-4 min-[700px]:hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1
              className="text-[26px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[var(--tm-text)]"
              style={{ fontFamily: 'var(--tm-font-heading)' }}
            >
              {trip.name}
            </h1>
            <p className="mt-1 text-[13px] font-medium text-[var(--tm-text-secondary)] tabular-nums">
              {formatHeroSubtitle(trip.destination, trip.startDate, trip.endDate)}
            </p>
          </div>

          <GlassButton
            variant="glass"
            size="sm"
            startIcon={<MapIcon size={16} strokeWidth={2} />}
            onClick={() => navigate(`/map?tripId=${trip.id}`)}
          >
            View Map
          </GlassButton>
        </div>

        <TripSummaryCard
          trip={trip}
          places={places}
          expenses={expenses}
          checklistItems={checklistItems}
          onNavigateBudget={() => navigate(`/budget?tripId=${trip.id}`)}
          onSwitchSection={handleStatSwitchSection}
        />

        <GlassSegmentedControl
          ariaLabel="Trip sections"
          value={section}
          onChange={setSection}
          options={[
            { value: 'itinerary', label: 'Itinerary' },
            { value: 'checklist', label: 'Packing' },
            { value: 'notes', label: 'Notes & Docs' },
          ]}
        />

        {section === 'itinerary' && itineraryContent}

        {section === 'checklist' && <TripChecklistSection tripId={numericTripId} />}

        {section === 'notes' && (
          <TripNotesDocsSection
            trip={trip}
            onUpdateTrip={updateTrip}
            onNotify={(msg) => setToastMessage(msg)}
          />
        )}
      </div>

      {/* Tablet (700-1100px) & Desktop (> 1100px): Two-pane layout */}
      <div className="hidden min-[700px]:grid min-[700px]:grid-cols-[minmax(0,1fr)_310px] min-[1101px]:grid-cols-[minmax(0,1fr)_380px] gap-5 min-[1101px]:gap-7 items-start">
        {/* Main Pane: Hero Card with 4-up stat tiles + Day Chips + Timeline Cards */}
        <div className="min-w-0 flex flex-col gap-5">
          <GlassCard
            padding="lg"
            className="relative overflow-hidden"
            style={{ backgroundImage: hero.gradient }}
          >
            {hero.imageUrl && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
                style={{ backgroundImage: `url("${hero.imageUrl}")` }}
              />
            )}

            <div className="relative z-10 flex flex-col gap-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <h1
                    className="text-[28px] min-[1101px]:text-[32px] font-extrabold leading-[1.15] tracking-[-0.03em] text-[var(--tm-text)]"
                    style={{ fontFamily: 'var(--tm-font-heading)' }}
                  >
                    {trip.name}
                  </h1>
                  <p className="mt-1.5 text-[14px] font-medium text-[var(--tm-text-secondary)] tabular-nums">
                    {formatHeroSubtitle(trip.destination, trip.startDate, trip.endDate)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <GlassButton
                    variant="glass"
                    size="sm"
                    startIcon={<MapIcon size={16} strokeWidth={2} />}
                    onClick={() => navigate(`/map?tripId=${trip.id}`)}
                  >
                    View Map
                  </GlassButton>
                  <GlassButton
                    variant="primary"
                    size="sm"
                    startIcon={<Plus size={16} strokeWidth={2} />}
                    onClick={handleOpenAdd}
                  >
                    Add Place
                  </GlassButton>
                </div>
              </div>

              <TripSummaryCard
                trip={trip}
                places={places}
                expenses={expenses}
                checklistItems={checklistItems}
                onNavigateBudget={() => navigate(`/budget?tripId=${trip.id}`)}
                onSwitchSection={handleStatSwitchSection}
              />
            </div>
          </GlassCard>

          {itineraryContent}
        </div>

        {/* Side Pane (310px tablet / 380px desktop): Packing & Notes & Docs */}
        <aside className="min-w-0 flex flex-col gap-5 min-[700px]:sticky min-[700px]:top-20">
          <div ref={sideChecklistRef}>
            <TripChecklistSection tripId={numericTripId} compact />
          </div>
          <div ref={sideNotesRef}>
            <TripNotesDocsSection
              trip={trip}
              compact
              onUpdateTrip={updateTrip}
              onNotify={(msg) => setToastMessage(msg)}
            />
          </div>
        </aside>
      </div>

      {/* Add Place FAB (shown on Phone Itinerary tab & Tablet/Desktop) */}
      <div
        className={[
          'fixed bottom-[calc(108px+env(safe-area-inset-bottom))] right-[20px] min-[700px]:bottom-7 min-[700px]:right-8 z-30',
          section !== 'itinerary' ? 'hidden min-[700px]:block' : '',
        ].join(' ')}
      >
        <GlassFab
          aria-label="Add Place"
          title="Add Place"
          icon={<Plus size={24} strokeWidth={2} />}
          onClick={handleOpenAdd}
        />
      </div>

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
        sx={{ bottom: { xs: 'calc(108px + env(safe-area-inset-bottom))', md: 28 } }}
      />
    </div>
  );
};
