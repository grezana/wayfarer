import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Cloud,
  Compass,
  Eye,
  History,
  Map as MapIcon,
  MapPin,
  Plus,
  Share2,
  Trash2,
} from 'lucide-react';
import {
  useChecklist,
  useExpenses,
  usePlaces,
  useTrip,
  useTripComments,
  useTrips,
  type Expense,
  type NewPlace,
  type Place,
  type PlaceStatus,
} from '../../db';
import { useAuth } from '../../firebase/AuthContext';
import {
  clearActiveEditingEntity,
  setActiveEditingEntity,
  useCommentReadVersion,
} from '../../firebase/syncStatusStore';
import { useMemberProfiles } from '../../firebase/useMemberProfiles';
import { useTripPresence } from '../../firebase/useTripPresence';
import {
  EL01Button,
  EL02Chip,
  EL04Segmented,
  EL05Card,
  EL08Fab,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
} from '../../components/glass';
import { MemberAvatarStack } from '../../components/collab/MemberAvatarStack';
import { ShareTripDialog } from '../../components/collab/ShareTripDialog';
import {
  TripActivityCard,
  TripActivitySheet,
} from '../../components/collab/TripActivityFeed';
import {
  CommentThreadSheet,
  getThreadCommentStats,
  type CommentTargetContext,
} from '../../components/collab/CommentThreadSheet';
import { formatLastEditedBy } from '../../components/collab/collabFormatters';
import { useCurrencyPreference } from '../../theme/CurrencyPreferenceContext';
import { getEffectiveExchangeRatesForTarget } from '../expenses/expenseCategories';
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

function formatHeroMeta(
  destination: string,
  startDate: string,
  endDate: string
): { destinationText: string; dateText: string } {
  const destinationText = (destination ?? '').replace(/\s*\([^)]*\)/g, '').trim();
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

  const dateText = datePart.replace(/\s*\([^)]*\)/g, '').trim();
  return { destinationText, dateText };
}

const THEME_TOKEN_MAP: Record<string, string> = {
  'teal-lagoon': 'var(--thm-1)',
  'sunset-coral': 'var(--thm-2)',
  'alpine-fjord': 'var(--thm-3)',
  'bamboo-grove': 'var(--thm-4)',
  'amber-dunes': 'var(--thm-5)',
  'twilight-plum': 'var(--thm-6)',
};

function resolveHeroTheme(cover?: string): {
  themeVar: string;
  customGradient: string | null;
  imageUrl: string | null;
} {
  if (cover && THEME_TOKEN_MAP[cover]) {
    return { themeVar: THEME_TOKEN_MAP[cover], customGradient: null, imageUrl: null };
  }
  if (cover && cover.startsWith('linear-gradient')) {
    return { themeVar: 'var(--thm-1)', customGradient: cover, imageUrl: null };
  }
  if (cover) {
    return { themeVar: 'var(--thm-3)', customGradient: null, imageUrl: cover };
  }
  return { themeVar: 'var(--thm-1)', customGradient: null, imageUrl: null };
}

type TripSection = 'itinerary' | 'checklist' | 'notes';

/**
 * SCR-02 Trip Detail (includes SCR-02B Packing & SCR-02C Notes & Docs).
 * Uses tripmate-theme.css classes/tokens and EL-01..16 components.
 */
export const TripDetailPage: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const numericTripId = tripId ? Number(tripId) : undefined;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const {
    trip,
    role,
    canEdit,
    canViewBudget,
    isLoading: tripLoading,
  } = useTrip(numericTripId);
  const { updateTrip } = useTrips();
  const { user, signingIn, syncing, signInWithGoogle, shareTrip } = useAuth();
  const { defaultCurrency } = useCurrencyPreference();
  const {
    places,
    isLoading: placesLoading,
    addPlace,
    updatePlace,
    deletePlace,
    restorePlace,
    reorderPlaces,
  } = usePlaces(numericTripId);
  const {
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
  } = useExpenses(numericTripId);
  const { items: checklistItems } = useChecklist(numericTripId);
  const tripComments = useTripComments(numericTripId);
  const commentReadVersion = useCommentReadVersion();

  const [section, setSection] = useState<TripSection>('itinerary');
  const [selectedDay, setSelectedDay] = useState<number>(1);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const rawDayParam = searchParams.get('day');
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
    } else if (tabParam === 'itinerary' || rawDayParam) {
      setSection('itinerary');
    }

    const dayParam = Number(rawDayParam);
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
  const [deletedPlaceSnapshot, setDeletedPlaceSnapshot] = useState<{
    place: Place;
    linkedExpense?: Expense;
  } | null>(null);
  const [shareSignInOpen, setShareSignInOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [activitySheetOpen, setActivitySheetOpen] = useState(false);
  const [activeCommentTarget, setActiveCommentTarget] =
    useState<CommentTargetContext | null>(null);

  const memberUids = useMemo(() => {
    const uids = new Set<string>();
    if (trip?.cloudId) {
      Object.keys(trip.members ?? {}).forEach((uid) => uids.add(uid));
      if (trip.ownerId) uids.add(trip.ownerId);
    }
    places.forEach((p) => {
      if (p.updatedBy) uids.add(p.updatedBy);
    });
    return Array.from(uids);
  }, [trip?.cloudId, trip?.members, trip?.ownerId, places]);
  const memberProfiles = useMemberProfiles(memberUids);
  const { activeUids } = useTripPresence(trip);

  useEffect(() => {
    if (!dialogOpen || !editingPlace?.cloudId) return;
    const key = `stop:${editingPlace.cloudId}`;
    setActiveEditingEntity(key);
    return () => {
      clearActiveEditingEntity(key);
    };
  }, [dialogOpen, editingPlace?.cloudId]);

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
    if (!canViewBudget) return map;
    expenses.forEach((exp) => {
      if (exp.placeId !== undefined) {
        map.set(exp.placeId, exp);
      }
    });
    return map;
  }, [expenses, canViewBudget]);

  const handleOpenAdd = () => {
    if (!canEdit) return;
    setEditingPlace(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (place: Place) => {
    if (!canEdit) return;
    setEditingPlace(place);
    setDialogOpen(true);
  };

  const handleShareClick = async () => {
    if (!trip?.id) return;
    if (trip.cloudId) {
      setShareDialogOpen(true);
      return;
    }
    if (!user) {
      setShareSignInOpen(true);
      return;
    }
    const cloudId = await shareTrip(trip.id);
    if (cloudId) {
      setToastMessage(`Shared "${trip.name}" to cloud`);
      setShareDialogOpen(true);
    }
  };

  const handleConfirmSignInAndShare = async () => {
    if (!trip?.id) return;
    const signedInUser = await signInWithGoogle();
    if (!signedInUser) return;
    setShareSignInOpen(false);
    const cloudId = await shareTrip(trip.id);
    if (cloudId) {
      setToastMessage(`Shared "${trip.name}" to cloud`);
      setShareDialogOpen(true);
    }
  };

  const handleSavePlace = async (
    data: NewPlace,
    existingId?: number,
    expenseInput?: PlaceExpenseInput | null
  ) => {
    if (!canEdit) return;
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
    if (!canEdit || place.id === undefined) return;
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
    if (!canEdit || place.id === undefined) return;
    await updatePlace(place.id, { status });
    setToastMessage(`Marked "${place.name}" as ${getPlaceStatusMeta(status).label}`);
  };

  const handleDeletePlace = async (place: Place) => {
    if (!canEdit || place.id === undefined) return;
    const snapshotPlace: Place = { ...place };
    const linked = expenseByPlaceId.get(place.id);
    const snapshotExpense = linked ? { ...linked } : undefined;
    setToastMessage(null);
    await deletePlace(place.id);
    setDeletedPlaceSnapshot({
      place: snapshotPlace,
      linkedExpense: snapshotExpense,
    });
  };

  const handleUndoDeletePlace = async () => {
    if (!canEdit || !deletedPlaceSnapshot) return;
    const snapshot = deletedPlaceSnapshot;
    setDeletedPlaceSnapshot(null);
    await restorePlace(snapshot.place, snapshot.linkedExpense);
    setToastMessage(`Restored "${snapshot.place.name}"`);
  };

  const openStopComments = (place: Place) => {
    if (!trip?.cloudId || !place.cloudId) return;
    const dayLabel =
      place.day === 0
        ? 'Saved Idea'
        : `Day ${place.day} · ${getDateForTripDay(trip.startDate, place.day)}`;
    setActiveCommentTarget({
      targetType: 'stop',
      targetId: place.cloudId,
      title: place.name,
      subtitle: dayLabel,
    });
  };

  const getStopCollabProps = (place: Place) => {
    if (!trip?.cloudId || !place.cloudId) return {};
    void commentReadVersion;
    const stats = getThreadCommentStats(
      tripComments,
      trip.cloudId,
      'stop',
      place.cloudId,
      user?.uid
    );
    return {
      lastEditedLabel: formatLastEditedBy(place.updatedBy, user?.uid, memberProfiles),
      commentCount: stats.count,
      hasUnreadComments: stats.hasUnread,
      onOpenComments: openStopComments,
    };
  };

  const handleDropOnCard = async (targetPlace: Place) => {
    if (
      !canEdit ||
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

    if (fromIdx === -1 || toIdx === -1) {
      setDraggedPlaceId(null);
      setDropTargetPlaceId(null);
      return;
    }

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
    if (!canEdit || draggedPlaceId === null) return;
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
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--a)] border-t-transparent"
          role="status"
          aria-label="Loading trip"
        />
      </div>
    );
  }

  if (!trip || numericTripId === undefined) {
    return (
      <div className="pt-[calc(76px+env(safe-area-inset-top))] min-[700px]:pt-4">
        <EL05Card className="text-center flex flex-col items-center gap-3">
          <h2 className="section text-[var(--t)]">Trip not found</h2>
          <EL01Button variant="primary" onClick={() => navigate('/trips')}>
            Back to Trips
          </EL01Button>
        </EL05Card>
      </div>
    );
  }

  const hero = resolveHeroTheme(trip.cover);
  const heroMeta = formatHeroMeta(trip.destination, trip.startDate, trip.endDate);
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
              if (!canEdit) return;
              e.preventDefault();
              setDropTargetTabDay(dayNum);
            }}
            onDragLeave={() => setDropTargetTabDay(null)}
            onDrop={(e) => {
              if (!canEdit) return;
              e.preventDefault();
              void handleDropOnDayTab(dayNum);
            }}
            style={{
              borderRadius: 'var(--r-input)',
              ...(isSelected || isTabDropTarget
                ? {
                    background: 'var(--tint)',
                    borderColor: 'var(--a)',
                    boxShadow: 'var(--hi)',
                  }
                : undefined),
            }}
            className={[
              'glass flex flex-col items-center justify-center min-h-[54px] min-w-[90px] px-4 py-2 shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]',
            ].join(' ')}
          >
            <span className="flex items-center gap-1.5">
              <span
                className={[
                  'text-[13px] whitespace-nowrap',
                  isSelected ? 'font-bold text-[var(--a)]' : 'font-semibold text-[var(--t)]',
                ].join(' ')}
              >
                Day {dayNum}
              </span>
              {count > 0 && (
                <span
                  className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold tabular-nums"
                  style={{
                    backgroundColor: isSelected ? 'var(--a)' : 'var(--tint)',
                    color: isSelected ? 'var(--on-a)' : 'var(--a)',
                  }}
                >
                  {count}
                </span>
              )}
            </span>
            <span className="text-[11px] font-medium text-[var(--t2)] tabular-nums mt-0.5 whitespace-nowrap">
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
          if (!canEdit) return;
          e.preventDefault();
          setDropTargetTabDay(0);
        }}
        onDragLeave={() => setDropTargetTabDay(null)}
        onDrop={(e) => {
          if (!canEdit) return;
          e.preventDefault();
          void handleDropOnDayTab(0);
        }}
        style={{
          borderRadius: 'var(--r-input)',
          ...(activeDay === 0 || dropTargetTabDay === 0
            ? {
                background: 'var(--tint)',
                borderColor: 'var(--a)',
                boxShadow: 'var(--hi)',
              }
            : undefined),
        }}
        className="glass flex flex-col items-center justify-center min-h-[54px] min-w-[88px] px-4 py-2 shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
      >
        <span className="flex items-center gap-1.5">
          <span
            className={[
              'text-[13px] whitespace-nowrap',
              activeDay === 0 ? 'font-bold text-[var(--a)]' : 'font-semibold text-[var(--t)]',
            ].join(' ')}
          >
            Ideas
          </span>
          {ideasCount > 0 && (
            <span
              className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold tabular-nums"
              style={{
                backgroundColor: activeDay === 0 ? 'var(--a)' : 'var(--tint)',
                color: activeDay === 0 ? 'var(--on-a)' : 'var(--a)',
              }}
            >
              {ideasCount}
            </span>
          )}
        </span>
        <span className="text-[11px] font-medium text-[var(--t2)] mt-0.5 whitespace-nowrap">
          Unscheduled
        </span>
      </button>
    </div>
  );

  const itineraryContent = (
    <div className="flex flex-col gap-4">
      {dayChipsStrip}

      <div className="flex items-center justify-between px-1">
        <span className="label">
          {activeDay === 0
            ? 'SAVED IDEAS'
            : `DAY ${activeDay} · ${getDateForTripDay(trip.startDate, activeDay).toUpperCase()}`}
        </span>
        {!canEdit ? (
          <span className="text-[12px] font-medium text-[var(--t2)]">
            View only
          </span>
        ) : (
          dayStops.length > 1 && (
            <span className="text-[12px] font-medium text-[var(--t2)]">
              Drag stops to reorder
            </span>
          )
        )}
      </div>

      {dayPlaces.length === 0 ? (
        <EL05Card
          style={{ borderColor: 'var(--glass-b)' }}
          className="border-dashed border-2 text-center flex flex-col items-center gap-3"
        >
          <EL14IconTile>
            <Compass size={22} strokeWidth={2} />
          </EL14IconTile>
          <h3 className="section text-[var(--t)]">
            {activeDay === 0 ? 'No saved ideas yet' : `Nothing planned for Day ${activeDay}`}
          </h3>
          <p className="max-w-[290px] text-[13px] text-[var(--t2)]">
            {canEdit
              ? 'Add flights, lodging, transit, restaurants, or landmarks to build out your route.'
              : 'No stops have been scheduled for this day yet.'}
          </p>
          {canEdit && (
            <EL01Button
              variant="tinted"
              size="sm"
              startIcon={<Plus size={16} strokeWidth={2} />}
              onClick={handleOpenAdd}
            >
              Add Place
            </EL01Button>
          )}
        </EL05Card>
      ) : (
        <div className="flex flex-col gap-3.5 min-[700px]:gap-5">
          {dayFlights.length > 0 && (
            <section className="flex flex-col gap-2 min-[700px]:gap-2.5">
              <span className="label px-1">FLIGHTS</span>
              <div className="grid grid-cols-1 gap-2.5 min-[700px]:gap-3.5">
                {dayFlights.map((place) => (
                  <FlightCard
                    key={place.id}
                    place={place}
                    linkedExpense={
                      place.id !== undefined ? expenseByPlaceId.get(place.id) : undefined
                    }
                    totalDays={totalDays}
                    tripStartDate={trip.startDate}
                    readOnly={!canEdit}
                    onEdit={handleOpenEdit}
                    onMoveToDay={handleMoveToDay}
                    onDelete={(p) => void handleDeletePlace(p)}
                    {...getStopCollabProps(place)}
                  />
                ))}
              </div>
            </section>
          )}

          {dayLodging.length > 0 && (
            <section className="flex flex-col gap-2 min-[700px]:gap-2.5">
              <span className="label px-1">LODGING</span>
              <div className="grid grid-cols-1 gap-2.5 min-[700px]:gap-3.5">
                {dayLodging.map((place) => (
                  <LodgingCard
                    key={place.id}
                    place={place}
                    linkedExpense={
                      place.id !== undefined ? expenseByPlaceId.get(place.id) : undefined
                    }
                    totalDays={totalDays}
                    tripStartDate={trip.startDate}
                    readOnly={!canEdit}
                    onEdit={handleOpenEdit}
                    onMoveToDay={handleMoveToDay}
                    onDelete={(p) => void handleDeletePlace(p)}
                    {...getStopCollabProps(place)}
                  />
                ))}
              </div>
            </section>
          )}

          {dayTransit.length > 0 && (
            <section className="flex flex-col gap-2 min-[700px]:gap-2.5">
              <span className="label px-1">TRANSIT</span>
              <div className="grid grid-cols-1 gap-2.5 min-[700px]:gap-3.5">
                {dayTransit.map((place) => (
                  <TransitCard
                    key={place.id}
                    place={place}
                    linkedExpense={
                      place.id !== undefined ? expenseByPlaceId.get(place.id) : undefined
                    }
                    totalDays={totalDays}
                    tripStartDate={trip.startDate}
                    readOnly={!canEdit}
                    onEdit={handleOpenEdit}
                    onMoveToDay={handleMoveToDay}
                    onDelete={(p) => void handleDeletePlace(p)}
                    {...getStopCollabProps(place)}
                  />
                ))}
              </div>
            </section>
          )}

          {dayStops.length > 0 && (
            <section className="flex flex-col gap-2 min-[700px]:gap-2.5">
              {(dayFlights.length > 0 || dayLodging.length > 0 || dayTransit.length > 0) && (
                <span className="label px-1">PLACES &amp; ACTIVITIES</span>
              )}
              <div className="grid grid-cols-1 gap-2.5 min-[700px]:gap-3.5">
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
                    readOnly={!canEdit}
                    isDragging={draggedPlaceId === place.id}
                    isDropTarget={dropTargetPlaceId === place.id}
                    onDragStart={() => {
                      if (canEdit && place.id !== undefined) setDraggedPlaceId(place.id);
                    }}
                    onDragOver={(e) => {
                      if (!canEdit) return;
                      e.preventDefault();
                      if (place.id !== undefined && place.id !== draggedPlaceId) {
                        setDropTargetPlaceId(place.id);
                      }
                    }}
                    onDrop={(e) => {
                      if (!canEdit) return;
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
                    onDelete={(p) => void handleDeletePlace(p)}
                    {...getStopCollabProps(place)}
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
    <div className="relative flex flex-1 flex-col gap-5 pt-[calc(64px+env(safe-area-inset-top))] min-[700px]:pt-0">
      {/* Phone (< 700px): Upper trip cover gradient / image backdrop behind title header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 -left-5 -right-5 h-[280px] min-[700px]:hidden overflow-hidden"
      >
        {!hero.imageUrl && (
          <div
            className="absolute inset-0"
            style={{
              background: hero.customGradient
                ? hero.customGradient
                : `radial-gradient(125% 90% at 16% 0%, color-mix(in srgb, ${hero.themeVar} 38%, transparent) 0%, transparent 72%), linear-gradient(180deg, color-mix(in srgb, ${hero.themeVar} 36%, transparent) 0%, color-mix(in srgb, ${hero.themeVar} 16%, transparent) 50%, transparent 100%)`,
              ...(hero.customGradient
                ? {
                    maskImage:
                      'linear-gradient(180deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 100%)',
                    WebkitMaskImage:
                      'linear-gradient(180deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 100%)',
                  }
                : {}),
            }}
          />
        )}
        {hero.imageUrl && (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center opacity-50 dark:opacity-55"
              style={{
                backgroundImage: `url("${hero.imageUrl}")`,
                maskImage:
                  'linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.58) 52%, rgba(0,0,0,0) 100%)',
                WebkitMaskImage:
                  'linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.58) 52%, rgba(0,0,0,0) 100%)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, color-mix(in srgb, var(--bg) 22%, transparent) 0%, color-mix(in srgb, var(--bg) 62%, transparent) 66%, var(--bg) 100%)',
              }}
            />
          </>
        )}
      </div>

      {/* Phone (< 700px): Single column layout with segmented Itinerary / Packing / Notes & Docs */}
      <div className="relative z-10 flex flex-col gap-4 min-[700px]:hidden">
        <div
          className={
            trip.cloudId
              ? 'flex flex-wrap items-start justify-between gap-3'
              : 'flex items-start justify-between gap-3'
          }
        >
          <div className={trip.cloudId ? 'min-w-[min(100%,220px)] flex-1' : 'min-w-0'}>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="title text-[var(--t)] min-w-0 break-words">{trip.name}</h1>
              {trip.cloudId && (
                <>
                  <EL02Chip
                    tone="accent"
                    icon={<Cloud size={11} strokeWidth={2} />}
                    label="Shared"
                  />
                  {(role === 'viewer' || role === 'editor') && (
                    <EL02Chip
                      tone={role === 'editor' ? 'success' : 'neutral'}
                      icon={
                        role === 'viewer' ? (
                          <Eye size={11} strokeWidth={2.2} />
                        ) : undefined
                      }
                      label={role === 'editor' ? 'Editor' : 'View only'}
                    />
                  )}
                  <MemberAvatarStack
                    members={trip.members}
                    ownerId={trip.ownerId}
                    profiles={memberProfiles}
                    currentUid={user?.uid}
                    activeUids={activeUids}
                    maxVisible={4}
                    size={24}
                    onClick={() => navigate(`/trips/${trip.id}/members`)}
                    ariaLabel="Open trip members and roles"
                  />
                </>
              )}
            </div>
            {(heroMeta.destinationText || heroMeta.dateText) && (
              <div className="mt-1.5 flex flex-col gap-1 text-[13px] font-medium text-[var(--t2)]">
                {heroMeta.destinationText && (
                  <p className="flex items-center gap-1.5 min-w-0 leading-snug">
                    <MapPin
                      size={13.5}
                      strokeWidth={2.1}
                      className="shrink-0 text-[var(--a)]"
                      aria-hidden="true"
                    />
                    <span className="truncate">{heroMeta.destinationText}</span>
                  </p>
                )}
                {heroMeta.dateText && (
                  <p className="flex items-center gap-1.5 min-w-0 leading-snug tabular-nums">
                    <Calendar
                      size={13.5}
                      strokeWidth={2.1}
                      className="shrink-0 text-[var(--a)]"
                      aria-hidden="true"
                    />
                    <span className="truncate">{heroMeta.dateText}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap shrink-0 max-w-full">
            {trip.cloudId && (
              <EL01Button
                variant="glass"
                size="sm"
                aria-label="Activity feed"
                startIcon={<History size={14} strokeWidth={2} />}
                onClick={() => setActivitySheetOpen(true)}
                className="!h-[34px] !px-2.5 !gap-1.5 !text-[12.5px]"
                style={{
                  background: 'color-mix(in srgb, var(--glass) 56%, transparent)',
                  borderColor: 'color-mix(in srgb, var(--glass-b) 90%, transparent)',
                  backdropFilter: 'blur(20px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                  boxShadow: 'var(--hi), 0 4px 14px rgba(15, 23, 42, 0.08)',
                }}
              >
                Activity
              </EL01Button>
            )}

            <EL01Button
              variant={trip.cloudId ? 'tinted' : 'glass'}
              size="sm"
              loading={syncing}
              startIcon={
                trip.cloudId ? (
                  <Cloud size={14} strokeWidth={2} />
                ) : (
                  <Share2 size={14} strokeWidth={2} />
                )
              }
              onClick={() => void handleShareClick()}
              className="!h-[34px] !px-2.5 !gap-1.5 !text-[12.5px]"
              style={
                !trip.cloudId
                  ? {
                      background: 'color-mix(in srgb, var(--glass) 56%, transparent)',
                      borderColor: 'color-mix(in srgb, var(--glass-b) 90%, transparent)',
                      backdropFilter: 'blur(20px) saturate(180%)',
                      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                      boxShadow: 'var(--hi), 0 4px 14px rgba(15, 23, 42, 0.08)',
                    }
                  : undefined
              }
            >
              {trip.cloudId ? 'Shared' : 'Share'}
            </EL01Button>

            <EL01Button
              variant="glass"
              size="sm"
              startIcon={<MapIcon size={14} strokeWidth={2} />}
              onClick={() => navigate(`/map?tripId=${trip.id}`)}
              className="!h-[34px] !px-2.5 !gap-1.5 !text-[12.5px]"
              style={{
                background: 'color-mix(in srgb, var(--glass) 56%, transparent)',
                borderColor: 'color-mix(in srgb, var(--glass-b) 90%, transparent)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                boxShadow: 'var(--hi), 0 4px 14px rgba(15, 23, 42, 0.08)',
              }}
            >
              Map
            </EL01Button>
          </div>
        </div>

        <TripSummaryCard
          trip={trip}
          places={places}
          expenses={expenses}
          checklistItems={checklistItems}
          hideBudget={!canViewBudget}
          onNavigateBudget={() => navigate(`/budget?tripId=${trip.id}`)}
          onSwitchSection={handleStatSwitchSection}
        />

        <EL04Segmented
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

        {section === 'checklist' && (
          <TripChecklistSection tripId={numericTripId} readOnly={!canEdit} />
        )}

        {section === 'notes' && (
          <TripNotesDocsSection
            trip={trip}
            readOnly={!canEdit}
            onUpdateTrip={updateTrip}
            onNotify={(msg) => setToastMessage(msg)}
          />
        )}
      </div>

      {/* Tablet Portrait (700-899px): Full-width main + 2-col side pane below; Tablet Landscape (900-1100px) & Desktop (> 1100px): Two-pane workspace */}
      <div className="hidden min-[700px]:grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_310px] min-[1101px]:grid-cols-[minmax(0,1fr)_380px] gap-5 min-[1101px]:gap-[28px] items-start">
        {/* Main Pane: Hero Card with 4-up stat tiles + Day Chips + Timeline Cards */}
        <div className="min-w-0 flex flex-col gap-5">
          <EL05Card
            themeColor={hero.imageUrl ? undefined : hero.themeVar}
            className="relative overflow-hidden"
          >
            {/* Upper trip cover gradient / image wash */}
            {!hero.imageUrl && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[170px]"
                style={{
                  background: hero.customGradient
                    ? hero.customGradient
                    : `linear-gradient(180deg, color-mix(in srgb, ${hero.themeVar} 30%, transparent) 0%, color-mix(in srgb, ${hero.themeVar} 10%, transparent) 58%, transparent 100%)`,
                  ...(hero.customGradient
                    ? {
                        maskImage:
                          'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.16) 60%, rgba(0,0,0,0) 100%)',
                        WebkitMaskImage:
                          'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.16) 60%, rgba(0,0,0,0) 100%)',
                      }
                    : {}),
                }}
              />
            )}
            {hero.imageUrl && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[210px] bg-cover bg-center opacity-45 dark:opacity-50"
                  style={{
                    backgroundImage: `url("${hero.imageUrl}")`,
                    maskImage:
                      'linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.52) 55%, rgba(0,0,0,0) 100%)',
                    WebkitMaskImage:
                      'linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.52) 55%, rgba(0,0,0,0) 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[210px]"
                  style={{
                    background:
                      'linear-gradient(180deg, color-mix(in srgb, var(--bg) 20%, transparent) 0%, color-mix(in srgb, var(--bg) 55%, transparent) 68%, transparent 100%)',
                  }}
                />
              </>
            )}

            <div className="relative z-10 flex flex-col gap-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="title text-[var(--t)]">{trip.name}</h1>
                    {trip.cloudId && (
                      <>
                        <EL02Chip
                          tone="accent"
                          icon={<Cloud size={12} strokeWidth={2} />}
                          label="Shared"
                        />
                        {(role === 'viewer' || role === 'editor') && (
                          <EL02Chip
                            tone={role === 'editor' ? 'success' : 'neutral'}
                            icon={
                              role === 'viewer' ? (
                                <Eye size={12} strokeWidth={2.2} />
                              ) : undefined
                            }
                            label={role === 'editor' ? 'Editor' : 'View only'}
                          />
                        )}
                        <MemberAvatarStack
                          members={trip.members}
                          ownerId={trip.ownerId}
                          profiles={memberProfiles}
                          currentUid={user?.uid}
                          activeUids={activeUids}
                          maxVisible={4}
                          size={28}
                          onClick={() => navigate(`/trips/${trip.id}/members`)}
                          ariaLabel="Open trip members and roles"
                        />
                      </>
                    )}
                  </div>
                  {(heroMeta.destinationText || heroMeta.dateText) && (
                    <div className="mt-1.5 flex flex-col gap-1 text-[14px] font-medium text-[var(--t2)]">
                      {heroMeta.destinationText && (
                        <p className="flex items-center gap-1.5 min-w-0 leading-snug">
                          <MapPin
                            size={14}
                            strokeWidth={2.1}
                            className="shrink-0 text-[var(--a)]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{heroMeta.destinationText}</span>
                        </p>
                      )}
                      {heroMeta.dateText && (
                        <p className="flex items-center gap-1.5 min-w-0 leading-snug tabular-nums">
                          <Calendar
                            size={14}
                            strokeWidth={2.1}
                            className="shrink-0 text-[var(--a)]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{heroMeta.dateText}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <EL01Button
                    variant={trip.cloudId ? 'tinted' : 'glass'}
                    size="sm"
                    loading={syncing}
                    startIcon={
                      trip.cloudId ? (
                        <Cloud size={16} strokeWidth={2} />
                      ) : (
                        <Share2 size={16} strokeWidth={2} />
                      )
                    }
                    onClick={() => void handleShareClick()}
                  >
                    {trip.cloudId ? 'Shared' : 'Share'}
                  </EL01Button>
                  <EL01Button
                    variant="glass"
                    size="sm"
                    startIcon={<MapIcon size={16} strokeWidth={2} />}
                    onClick={() => navigate(`/map?tripId=${trip.id}`)}
                  >
                    View Map
                  </EL01Button>
                  {canEdit && (
                    <EL01Button
                      variant="primary"
                      size="sm"
                      startIcon={<Plus size={16} strokeWidth={2} />}
                      onClick={handleOpenAdd}
                    >
                      Add Place
                    </EL01Button>
                  )}
                </div>
              </div>

              <TripSummaryCard
                trip={trip}
                places={places}
                expenses={expenses}
                checklistItems={checklistItems}
                hideBudget={!canViewBudget}
                onNavigateBudget={() => navigate(`/budget?tripId=${trip.id}`)}
                onSwitchSection={handleStatSwitchSection}
              />
            </div>
          </EL05Card>

          {itineraryContent}
        </div>

        {/* Side Pane (2-col stacked below in tablet portrait / 310px side rail in tablet landscape / 380px desktop) */}
        <aside className="min-w-0 grid grid-cols-1 min-[700px]:grid-cols-2 min-[900px]:flex min-[900px]:flex-col gap-5 min-[900px]:sticky min-[900px]:top-[28px]">
          {trip.cloudId && (
            <div className="min-[700px]:col-span-2 min-[900px]:col-span-1">
              <TripActivityCard trip={trip} role={role} />
            </div>
          )}
          <div ref={sideChecklistRef}>
            <TripChecklistSection
              tripId={numericTripId}
              compact
              readOnly={!canEdit}
            />
          </div>
          <div ref={sideNotesRef}>
            <TripNotesDocsSection
              trip={trip}
              compact
              readOnly={!canEdit}
              onUpdateTrip={updateTrip}
              onNotify={(msg) => setToastMessage(msg)}
            />
          </div>
        </aside>
      </div>

      {/* Add Place FAB (EL-08: Phone Itinerary tab & Tablet/Desktop) */}
      {canEdit && (
        <div
          className={[
            'fixed bottom-[calc(108px+env(safe-area-inset-bottom))] right-[20px] min-[700px]:bottom-7 min-[700px]:right-[28px] z-30',
            section !== 'itinerary' ? 'hidden min-[700px]:block' : '',
          ].join(' ')}
        >
          <EL08Fab
            aria-label="Add Place"
            title="Add Place"
            icon={<Plus size={24} strokeWidth={2} />}
            onClick={handleOpenAdd}
          />
        </div>
      )}

      {canEdit && (
        <PlaceFormDialog
          open={dialogOpen}
          tripId={numericTripId}
          tripStartDate={trip.startDate}
          tripCurrency={defaultCurrency}
          tripExchangeRates={getEffectiveExchangeRatesForTarget(trip, defaultCurrency)}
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
      )}

      {/* Sign In to Share Trip Dialog (EL-15) */}
      <EL15GlassDialog
        open={shareSignInOpen}
        onClose={() => setShareSignInOpen(false)}
        title="Sign in to Share Trip"
        subtitle="Upload this local trip to Firestore so you can collaborate and sync across devices."
        footer={
          <>
            <EL01Button
              variant="glass"
              onClick={() => setShareSignInOpen(false)}
              disabled={signingIn || syncing}
            >
              Cancel
            </EL01Button>
            <EL01Button
              variant="primary"
              loading={signingIn || syncing}
              startIcon={<Share2 size={16} strokeWidth={2} />}
              onClick={() => void handleConfirmSignInAndShare()}
            >
              Sign in with Google
            </EL01Button>
          </>
        }
      >
        <p className="text-[14px] text-[var(--t2)] leading-relaxed py-2">
          <strong className="text-[var(--t)]">{trip.name}</strong> is currently stored only on
          this device. Sign in with Google to upload it to cloud sync.
        </p>
      </EL15GlassDialog>

      {/* COL-01 Share & Collaborators Dialog (EL-15) */}
      <ShareTripDialog
        open={shareDialogOpen}
        trip={trip}
        onClose={() => setShareDialogOpen(false)}
        onNotify={(msg) => setToastMessage(msg)}
      />

      {/* COL-04 Activity Feed Sheet (Phone) */}
      {trip.cloudId && (
        <TripActivitySheet
          open={activitySheetOpen}
          trip={trip}
          role={role}
          onClose={() => setActivitySheetOpen(false)}
        />
      )}

      {/* COL-05 Stop Comment Thread Sheet */}
      {trip.cloudId && (
        <CommentThreadSheet
          open={Boolean(activeCommentTarget)}
          trip={trip}
          target={activeCommentTarget}
          canEdit={canEdit}
          onClose={() => setActiveCommentTarget(null)}
          onNotify={(msg) => setToastMessage(msg)}
        />
      )}

      <EL16Toast
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
      />

      {/* Soft-Delete Stop Undo Toast (EL-16) */}
      <EL16Toast
        open={Boolean(deletedPlaceSnapshot)}
        onClose={() => setDeletedPlaceSnapshot(null)}
        autoHideDuration={5000}
        icon={<Trash2 size={18} strokeWidth={2} />}
        message={
          deletedPlaceSnapshot ? `Removed "${deletedPlaceSnapshot.place.name}"` : ''
        }
        action={
          <EL01Button
            variant="tinted"
            size="sm"
            onClick={() => void handleUndoDeletePlace()}
          >
            Undo
          </EL01Button>
        }
      />
    </div>
  );
};
