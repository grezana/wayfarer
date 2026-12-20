import React, { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { navigateWithTransition } from '../../native/native';
import {
  Award,
  Calendar,
  Clock,
  Cloud,
  Compass,
  Eye,
  Footprints,
  History,
  Loader2,
  Map as MapIcon,
  MapPin,
  Plane,
  Plus,
  Share2,
  TrainFront,
  Trash2,
  WalletCards,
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
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import {
  EL01Button,
  EL02Chip,
  EL05Card,
  EL08Fab,
  EL14IconTile,
  EL15GlassDialog,
  EL16Toast,
  GroupedList,
} from '../../components/glass';
import { MemberAvatarStack } from '../../components/collab/MemberAvatarStack';
import { ShareTripDialog } from '../../components/collab/ShareTripDialog';
import { TripActivitySheet } from '../../components/collab/TripActivityFeed';
import { TripCollabSidePane } from '../../components/collab/TripCollabSidePane';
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
import { useTripDestinationMeta } from './destinationMeta';
import {
  estimateTravelLeg,
  hasValidCoordinates,
  type TravelLegMode,
} from './mapMarkers';
import { WeatherChip, renderWeatherIcon } from './WeatherChip';
import { TripWalletDialog } from './TripWalletDialog';
import { TripRecapDialog } from './TripRecapDialog';

function getTravelLegIcon(mode: TravelLegMode): React.ReactElement {
  if (mode === 'flight') {
    return <Plane size={12} strokeWidth={2} className="shrink-0" />;
  }
  if (mode === 'walk') {
    return <Footprints size={12} strokeWidth={2} className="shrink-0" />;
  }
  return <TrainFront size={12} strokeWidth={2} className="shrink-0" />;
}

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

const heroLuminanceCache = new Map<string, number>();

function sampleHeroLuminance(img: HTMLImageElement): number | null {
  try {
    const width = 32;
    const height = 24;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    const targetRatio = width / height;
    const imgRatio = iw / ih;
    let sx = 0;
    let sy = 0;
    let sw = iw;
    let sh = ih;
    if (imgRatio > targetRatio) {
      sw = ih * targetRatio;
      sx = (iw - sw) / 2;
    } else {
      sh = iw / targetRatio;
      sy = (ih - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
    // Sample lower-middle region where title/location/date/time sit
    const { data } = ctx.getImageData(0, 8, width, 12);
    let totalLum = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 20) continue;
      totalLum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      count += 1;
    }
    return count > 0 ? totalLum / count : null;
  } catch {
    return null;
  }
}

function useHeroImageTextTone(imageUrl: string | null): 'light' | 'dark' | null {
  const [luminance, setLuminance] = useState<number | null>(() =>
    imageUrl ? heroLuminanceCache.get(imageUrl) ?? null : null
  );

  useEffect(() => {
    if (!imageUrl) {
      setLuminance(null);
      return;
    }
    const cached = heroLuminanceCache.get(imageUrl);
    if (cached !== undefined) {
      setLuminance(cached);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (cancelled) return;
      const lum = sampleHeroLuminance(img);
      if (lum !== null) {
        heroLuminanceCache.set(imageUrl, lum);
        setLuminance(lum);
      }
    };
    img.onerror = () => {
      if (!cancelled) setLuminance(null);
    };
    img.src = imageUrl;
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  if (!imageUrl) return null;
  // Exceptionally bright snow/white sky images use dark ink; all others use crisp white ink
  return luminance !== null && luminance > 0.72 ? 'dark' : 'light';
}

function getFittedTripTitleStyle(name: string, isWide: boolean): React.CSSProperties {
  const len = (name ?? '').trim().length;
  let fontSize: string;
  if (isWide) {
    if (len <= 14) fontSize = 'clamp(26px, 2.6vw, 32px)';
    else if (len <= 28) fontSize = 'clamp(22px, 2.2vw, 27px)';
    else if (len <= 44) fontSize = 'clamp(19px, 1.85vw, 23px)';
    else fontSize = 'clamp(17px, 1.65vw, 20px)';
  } else {
    if (len <= 12) fontSize = 'clamp(24px, 6.8vw, 30px)';
    else if (len <= 24) fontSize = 'clamp(21px, 5.6vw, 26px)';
    else if (len <= 40) fontSize = 'clamp(18px, 4.6vw, 22px)';
    else fontSize = 'clamp(16px, 4.1vw, 19px)';
  }

  return {
    fontSize,
    lineHeight: 1.18,
    fontWeight: 800,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    overflowWrap: 'anywhere',
  };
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
  const { glassIntensity, glassOpacity, resolvedMode } = useThemePreference();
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
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const resolvedHeroUrl = resolveHeroTheme(trip?.cover).imageUrl;
  const heroTextTone = useHeroImageTextTone(resolvedHeroUrl);

  useEffect(() => {
    const scrollEl = document.getElementById('app-scroll');
    if (!scrollEl) return;

    let rafId: number | null = null;
    const syncHeroBlur = () => {
      rafId = null;
      const y = Math.max(0, scrollEl.scrollTop);
      const next = Math.round(Math.min(1, y / 160) * 100) / 100;
      setHeroScrollProgress((prev) => (prev === next ? prev : next));
    };

    syncHeroBlur();
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncHeroBlur);
    };
    scrollEl.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      scrollEl.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [numericTripId]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const rawDayParam = searchParams.get('day');
    if (tabParam === 'packing' || tabParam === 'checklist') {
      setSection('checklist');
    } else if (tabParam === 'notes') {
      setSection('notes');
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
  const [walletOpen, setWalletOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);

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

  const totalDays = useMemo(() => {
    if (!trip) return 1;
    return getTripDurationDays(trip.startDate, trip.endDate);
  }, [trip]);

  const activeDay = selectedDay > totalDays ? 1 : selectedDay;

  const {
    weatherByIsoDate,
    timeZoneInfo,
    isRefreshing: isWeatherRefreshing,
    isOffline: isWeatherOffline,
    refreshWeather,
  } = useTripDestinationMeta(trip, places);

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
  };

  const handleRefreshWeather = async () => {
    const ok = await refreshWeather();
    if (!ok) {
      setToastMessage(
        isWeatherOffline
          ? 'Connect to network to refresh weather'
          : 'Weather data currently unavailable'
      );
    }
  };

  if (tripLoading || placesLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-16">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent"
          role="status"
          aria-label="Loading trip"
        />
      </div>
    );
  }

  if (!trip || numericTripId === undefined) {
    return (
      <div className="pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+16px)] min-[700px]:pt-4">
        <EL05Card className="text-center flex flex-col items-center gap-3">
          <h2 className="label text-[var(--ct)]">Trip not found</h2>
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

  const blurFactor = Math.max(0, glassIntensity) / 100;
  const heroBtnBlurPx = Math.round(32 * blurFactor);
  const heroBtnSaturate =
    glassIntensity <= 0 ? 1 : Number((1 + 0.85 * Math.min(1.25, blurFactor)).toFixed(2));
  const heroBtnBackdrop =
    heroBtnBlurPx > 0 ? `blur(${heroBtnBlurPx}px) saturate(${heroBtnSaturate})` : 'none';
  const opacityFactor = Math.max(0, Math.min(1, glassOpacity / 100));

  const heroOverlayGlassStyle: React.CSSProperties = hero.imageUrl
    ? heroTextTone === 'dark'
      ? {
          backgroundColor: `rgba(255, 255, 255, ${(opacityFactor * 0.56).toFixed(3)})`,
          color: '#0F172A',
          border: '1px solid rgba(255, 255, 255, 0.54)',
          backdropFilter: heroBtnBackdrop,
          WebkitBackdropFilter: heroBtnBackdrop,
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.65), 0 4px 12px rgba(15, 23, 42, 0.08)',
        }
      : {
          backgroundColor: `rgba(18, 22, 32, ${(opacityFactor * 0.42).toFixed(3)})`,
          color: '#FFFFFF',
          border: '1px solid rgba(255, 255, 255, 0.24)',
          backdropFilter: heroBtnBackdrop,
          WebkitBackdropFilter: heroBtnBackdrop,
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 4px 12px rgba(0, 0, 0, 0.18)',
        }
    : resolvedMode === 'light'
      ? {
          backgroundColor: `rgba(255, 255, 255, ${(opacityFactor * 0.50).toFixed(3)})`,
          color: 'var(--ct)',
          border: '1px solid rgba(15, 23, 42, 0.08)',
          backdropFilter: heroBtnBackdrop,
          WebkitBackdropFilter: heroBtnBackdrop,
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 4px 12px -2px rgba(15, 23, 42, 0.08)',
        }
      : {
          backgroundColor: `rgba(38, 42, 54, ${(opacityFactor * 0.50).toFixed(3)})`,
          color: 'var(--ct)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          backdropFilter: heroBtnBackdrop,
          WebkitBackdropFilter: heroBtnBackdrop,
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.28)',
        };

  const heroSharedBtnStyle: React.CSSProperties =
    hero.imageUrl && heroTextTone !== 'dark'
      ? {
          backgroundColor: `color-mix(in srgb, var(--accent) ${Math.round(opacityFactor * 76)}%, transparent)`,
          color: 'var(--on-accent)',
          border: '1px solid rgba(255, 255, 255, 0.28)',
          backdropFilter: heroBtnBackdrop,
          WebkitBackdropFilter: heroBtnBackdrop,
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 4px 14px rgba(0, 0, 0, 0.16)',
        }
      : {
          backgroundColor: `color-mix(in srgb, var(--accent) ${Math.round(opacityFactor * 22)}%, transparent)`,
          color: 'var(--accent)',
          border: '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
          backdropFilter: heroBtnBackdrop,
          WebkitBackdropFilter: heroBtnBackdrop,
        };

  const heroQuickActionGlassStyle: React.CSSProperties =
    resolvedMode === 'light'
      ? {
          backgroundColor: `rgba(255, 255, 255, ${(opacityFactor * 0.48).toFixed(3)})`,
          color: 'var(--ct)',
          border: '1px solid rgba(15, 23, 42, 0.08)',
          backdropFilter: heroBtnBackdrop,
          WebkitBackdropFilter: heroBtnBackdrop,
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 4px 14px -2px rgba(15, 23, 42, 0.08)',
        }
      : {
          backgroundColor: `rgba(38, 42, 54, ${(opacityFactor * 0.50).toFixed(3)})`,
          color: 'var(--ct)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          backdropFilter: heroBtnBackdrop,
          WebkitBackdropFilter: heroBtnBackdrop,
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 14px -2px rgba(0, 0, 0, 0.28)',
        };

  const activeDayIsoDate =
    activeDay > 0 ? getISODateForTripDay(trip.startDate, activeDay) : '';
  const activeDayWeather = activeDayIsoDate
    ? weatherByIsoDate[activeDayIsoDate]
    : undefined;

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
        const dayIso = getISODateForTripDay(trip.startDate, dayNum);
        const dayWeather = dayIso ? weatherByIsoDate[dayIso] : undefined;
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
            className={[
              'flex flex-col items-center justify-center min-h-[54px] min-w-[94px] px-4 py-2 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]',
              isSelected
                ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                : 'glass g-sec text-[var(--ct)]',
              isTabDropTarget && !isSelected ? 'ring-2 ring-[var(--accent)]' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span className="flex items-center gap-1.5">
              <span className="text-[13px] font-bold whitespace-nowrap">
                Day {dayNum}
              </span>
              {count > 0 && (
                <span
                  className={[
                    'inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold tabular-nums',
                    isSelected
                      ? 'bg-[var(--on-accent)]/20 text-[var(--on-accent)]'
                      : 'bg-[var(--surface)] text-[var(--accent)]',
                  ].join(' ')}
                >
                  {count}
                </span>
              )}
            </span>
            <span
              className={[
                'caption font-medium tabular-nums mt-0.5 whitespace-nowrap inline-flex items-center gap-1',
                isSelected ? '!text-[var(--on-accent)] opacity-85' : '',
              ].join(' ')}
            >
              <span>{getDateForTripDay(trip.startDate, dayNum)}</span>
              {dayWeather && (
                <span className="inline-flex items-center gap-0.5 font-semibold">
                  <span>·</span>
                  {renderWeatherIcon(dayWeather.icon, 11)}
                  <span>{dayWeather.tempMaxC}°</span>
                </span>
              )}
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
        className={[
          'flex flex-col items-center justify-center min-h-[54px] min-w-[88px] px-4 py-2 rounded-[var(--r-field)] shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]',
          activeDay === 0
            ? 'bg-[var(--accent)] text-[var(--on-accent)]'
            : 'glass g-sec text-[var(--ct)]',
          dropTargetTabDay === 0 && activeDay !== 0 ? 'ring-2 ring-[var(--accent)]' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="flex items-center gap-1.5">
          <span className="text-[13px] font-bold whitespace-nowrap">
            Ideas
          </span>
          {ideasCount > 0 && (
            <span
              className={[
                'inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-bold tabular-nums',
                activeDay === 0
                  ? 'bg-[var(--on-accent)]/20 text-[var(--on-accent)]'
                  : 'bg-[var(--surface)] text-[var(--accent)]',
              ].join(' ')}
            >
              {ideasCount}
            </span>
          )}
        </span>
        <span
          className={[
            'caption font-medium mt-0.5 whitespace-nowrap',
            activeDay === 0 ? '!text-[var(--on-accent)] opacity-85' : '',
          ].join(' ')}
        >
          Unscheduled
        </span>
      </button>
    </div>
  );

  const itineraryContent = (
    <div className="flex flex-col gap-4">
      {dayChipsStrip}

      <div className="flex items-center justify-between gap-2 flex-wrap px-1">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span className="caption font-bold uppercase tracking-wide">
            {activeDay === 0
              ? 'SAVED IDEAS'
              : `DAY ${activeDay} · ${getDateForTripDay(trip.startDate, activeDay).toUpperCase()}`}
          </span>
          {activeDay > 0 && (
            <WeatherChip
              weather={activeDayWeather}
              dateISO={activeDayIsoDate}
              isOffline={isWeatherOffline}
              isRefreshing={isWeatherRefreshing}
              onRefresh={() => void handleRefreshWeather()}
            />
          )}
        </div>
        {!canEdit ? (
          <span className="caption font-medium">View only</span>
        ) : (
          dayStops.length > 1 && (
            <span className="caption font-medium">Drag stops to reorder</span>
          )
        )}
      </div>

      {dayPlaces.length === 0 ? (
        <EL05Card className="border-dashed border-2 border-[var(--divider)] text-center flex flex-col items-center gap-3">
          <EL14IconTile>
            <Compass size={22} strokeWidth={2} />
          </EL14IconTile>
          <h3 className="label text-[var(--ct)]">
            {activeDay === 0 ? 'No saved ideas yet' : `Nothing planned for Day ${activeDay}`}
          </h3>
          <p className="max-w-[290px] text-[13px] text-[var(--ct2)]">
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
              <span className="caption font-bold uppercase tracking-wide px-1">FLIGHTS</span>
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
              <span className="caption font-bold uppercase tracking-wide px-1">LODGING</span>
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
              <span className="caption font-bold uppercase tracking-wide px-1">TRANSIT</span>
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
                <span className="caption font-bold uppercase tracking-wide px-1">
                  PLACES &amp; ACTIVITIES
                </span>
              )}
              <GroupedList>
                {dayStops.map((place, index) => {
                  const nextPlace =
                    activeDay > 0 && index < dayStops.length - 1
                      ? dayStops[index + 1]
                      : null;
                  const travelLeg =
                    nextPlace &&
                    hasValidCoordinates(place) &&
                    hasValidCoordinates(nextPlace)
                      ? estimateTravelLeg(place, nextPlace)
                      : null;

                  return (
                    <React.Fragment key={place.id ?? `${place.name}-${index}`}>
                      <ItineraryStopCard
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

                      {travelLeg && (
                        <div
                          aria-label={`Travel leg to next stop: ${travelLeg.durationLabel}, ${travelLeg.distanceLabel}`}
                          className="flex items-center gap-[14px] px-4 py-1.5 bg-[var(--surface)]/45 shadow-[inset_0_1px_0_var(--divider),inset_0_-1px_0_var(--divider)] select-none"
                        >
                          <div
                            aria-hidden="true"
                            className={[
                              'flex items-center justify-center shrink-0',
                              canEdit ? 'pl-[17px]' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            <span className="w-[36px] flex justify-center">
                              <span className="w-[2px] h-4 rounded-full bg-[var(--accent)]/55" />
                            </span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ct2)] tabular-nums">
                            <span className="text-[var(--accent)]">
                              {getTravelLegIcon(travelLeg.mode)}
                            </span>
                            <span>
                              {travelLeg.durationLabel} · {travelLeg.distanceLabel}
                            </span>
                          </div>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </GroupedList>
            </section>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative flex flex-1 flex-col gap-5 pt-[calc(var(--h-topbar)+max(10px,env(safe-area-inset-top))+8px)] min-[700px]:pt-0">
      {/* Phone (< 700px): Full-color vibrant city cover bleeding from y = 0 behind status bar & blurring on scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 -left-[max(16px,env(safe-area-inset-left))] -right-[max(16px,env(safe-area-inset-right))] h-[calc(296px+env(safe-area-inset-top))] min-[700px]:hidden overflow-hidden"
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
              className="absolute inset-0 bg-cover bg-center will-change-transform"
              style={{
                backgroundImage: `url("${hero.imageUrl}")`,
                filter:
                  heroScrollProgress > 0.01
                    ? `blur(${(heroScrollProgress * 16).toFixed(2)}px) saturate(${(1 + heroScrollProgress * 0.22).toFixed(2)})`
                    : 'none',
                transform: `scale(${(1 + heroScrollProgress * 0.08).toFixed(3)})`,
                transformOrigin: 'center top',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  heroTextTone === 'dark'
                    ? 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.24) 40%, color-mix(in srgb, var(--bg) 76%, transparent) 78%, var(--bg) 100%)'
                    : 'linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.06) 28%, rgba(0,0,0,0.46) 64%, color-mix(in srgb, var(--bg) 82%, transparent) 88%, var(--bg) 100%)',
              }}
            />
          </>
        )}
      </div>

      {/* Phone (< 700px): Single column layout; section switches via highlighted top summary cards */}
      <div className="relative z-10 flex flex-col gap-4 min-[700px]:hidden">
        <div className="flex flex-col gap-2">
          {/* Fitted 1-2 line Trip Name */}
          <h1
            className="min-w-0 transition-colors duration-200"
            style={{
              ...getFittedTripTitleStyle(trip.name, false),
              ...(hero.imageUrl
                ? heroTextTone === 'dark'
                  ? { color: '#0F172A', textShadow: '0 1px 10px rgba(255,255,255,0.55)' }
                  : { color: '#FFFFFF', textShadow: '0 2px 12px rgba(0,0,0,0.52)' }
                : { color: 'var(--ct)' }),
            }}
          >
            {trip.name}
          </h1>

          {/* Uniform row for both shared & unshared: meta bottom-aligned on left, vertical Share/Map/Activity on right */}
          <div className="flex items-stretch justify-between gap-3">
            <div className="min-w-0 flex-1 flex flex-col gap-1.5">
              {trip.cloudId && (
                <div className="flex items-center gap-2 flex-wrap">
                  {(role === 'viewer' || role === 'editor') && (
                    <EL02Chip
                      tone={role === 'editor' ? 'accent' : 'neutral'}
                      className={
                        hero.imageUrl
                          ? heroTextTone === 'dark'
                            ? '!bg-white/78 !text-[#0F172A] !backdrop-blur-md'
                            : '!bg-black/42 !text-white !backdrop-blur-md !border !border-white/20'
                          : role === 'editor'
                            ? '!bg-[var(--tint)]'
                            : '!bg-[var(--field)]'
                      }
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
                    ringColor={
                      hero.imageUrl && heroTextTone !== 'dark'
                        ? 'rgba(255,255,255,0.88)'
                        : undefined
                    }
                    maxVisible={4}
                    size={24}
                    onClick={() =>
                      navigateWithTransition(
                        () => flushSync(() => navigate(`/trips/${trip.id}/members`)),
                        false
                      )
                    }
                    ariaLabel="Open trip members and roles"
                  />
                </div>
              )}

              {(heroMeta.destinationText || heroMeta.dateText || timeZoneInfo) && (
                <div
                  className="mt-auto pb-0.5 flex flex-col gap-1.5 text-[13px] font-semibold transition-colors duration-200"
                  style={
                    hero.imageUrl
                      ? heroTextTone === 'dark'
                        ? { color: 'rgba(15,23,42,0.88)', textShadow: '0 1px 8px rgba(255,255,255,0.5)' }
                        : { color: 'rgba(255,255,255,0.95)', textShadow: '0 1px 10px rgba(0,0,0,0.58)' }
                      : { color: 'var(--ct2)' }
                  }
                >
                  {heroMeta.destinationText && (
                    <p className="flex items-center gap-1.5 min-w-0 leading-snug">
                      <MapPin
                        size={14}
                        strokeWidth={2.2}
                        className="shrink-0"
                        style={{
                          color:
                            hero.imageUrl && heroTextTone !== 'dark'
                              ? 'color-mix(in srgb, var(--accent) 68%, #FFFFFF)'
                              : 'var(--accent)',
                        }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{heroMeta.destinationText}</span>
                    </p>
                  )}
                  {heroMeta.dateText && (
                    <p className="flex items-center gap-1.5 min-w-0 leading-snug tabular-nums">
                      <Calendar
                        size={14}
                        strokeWidth={2.2}
                        className="shrink-0"
                        style={{
                          color:
                            hero.imageUrl && heroTextTone !== 'dark'
                              ? 'color-mix(in srgb, var(--accent) 68%, #FFFFFF)'
                              : 'var(--accent)',
                        }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{heroMeta.dateText}</span>
                    </p>
                  )}
                  {timeZoneInfo && (
                    <p
                      className="flex items-center gap-1.5 min-w-0 leading-snug tabular-nums"
                      title={timeZoneInfo.ianaZone ?? undefined}
                    >
                      <Clock
                        size={14}
                        strokeWidth={2.2}
                        className="shrink-0"
                        style={{
                          color:
                            hero.imageUrl && heroTextTone !== 'dark'
                              ? 'color-mix(in srgb, var(--accent) 68%, #FFFFFF)'
                              : 'var(--accent)',
                        }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{timeZoneInfo.fullLabel}</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Vertical right-aligned action stack: Share, Map, Activity (uniform for shared & unshared) */}
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label={trip.cloudId ? 'Shared trip — manage sharing' : 'Share trip'}
                title={trip.cloudId ? 'Shared trip — manage sharing' : 'Share trip'}
                disabled={syncing}
                onClick={() => void handleShareClick()}
                style={trip.cloudId ? heroSharedBtnStyle : heroOverlayGlassStyle}
                className="touch-target-44 inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {syncing ? (
                  <Loader2 size={14} strokeWidth={2.2} className="animate-spin" />
                ) : trip.cloudId ? (
                  <Cloud size={15} strokeWidth={2.1} />
                ) : (
                  <Share2 size={14} strokeWidth={2.1} />
                )}
              </button>

              <button
                type="button"
                aria-label="Open trip map"
                title="Map"
                onClick={() => navigate(`/map?tripId=${trip.id}`)}
                style={heroOverlayGlassStyle}
                className="touch-target-44 inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer"
              >
                <MapIcon size={14} strokeWidth={2.1} />
              </button>

              <button
                type="button"
                aria-label="Activity and comments"
                title={
                  trip.cloudId
                    ? 'Activity and comments'
                    : 'Share trip to enable activity & comments'
                }
                onClick={() => {
                  if (trip.cloudId) {
                    setActivitySheetOpen(true);
                  } else {
                    setToastMessage('Share this trip to unlock live activity & comments.');
                  }
                }}
                style={heroOverlayGlassStyle}
                className={[
                  'touch-target-44 relative inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer',
                  trip.cloudId ? '' : 'opacity-80',
                ].join(' ')}
              >
                <History size={14} strokeWidth={2.1} />
                {trip.cloudId &&
                  getThreadCommentStats(
                    tripComments,
                    trip.cloudId,
                    'trip',
                    trip.cloudId,
                    user?.uid
                  ).hasUnread && (
                    <span
                      aria-label="Unread comments"
                      className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[var(--danger)] ring-2 ring-[var(--bg)]"
                    />
                  )}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <EL01Button
            variant="glass"
            size="sm"
            fullWidth
            startIcon={<WalletCards size={15} strokeWidth={2} />}
            onClick={() => setWalletOpen(true)}
            style={heroQuickActionGlassStyle}
          >
            Trip Wallet
          </EL01Button>
          <EL01Button
            variant="glass"
            size="sm"
            fullWidth
            startIcon={<Award size={15} strokeWidth={2} />}
            onClick={() => setRecapOpen(true)}
            style={heroQuickActionGlassStyle}
          >
            Trip Recap
          </EL01Button>
        </div>

        <TripSummaryCard
          trip={trip}
          places={places}
          expenses={expenses}
          checklistItems={checklistItems}
          hideBudget={!canViewBudget}
          activeSection={section}
          onNavigateBudget={() => navigate(`/budget?tripId=${trip.id}`)}
          onSwitchSection={handleStatSwitchSection}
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
            onOpenWallet={() => setWalletOpen(true)}
            onNotify={(msg) => setToastMessage(msg)}
          />
        )}
      </div>

      {/* Tablet Portrait (700-899px): Full-width main + 2-col side pane below; Tablet Landscape (900-1100px: 300px pane) & Desktop (> 1100px: 380px pane) */}
      <div className="hidden min-[700px]:grid grid-cols-1 min-[900px]:grid-cols-[minmax(0,1fr)_300px] min-[1101px]:grid-cols-[minmax(0,1fr)_380px] gap-5 min-[1101px]:gap-7 items-start">
        {/* Main Pane: Hero Card with highlighted 4-up stat tiles + Active Section */}
        <div className="min-w-0 flex flex-col gap-5">
          <EL05Card padding="none" className="relative overflow-hidden">
            {/* Upper full-color hero banner matching Trip Card */}
            <div className="relative p-5 overflow-hidden">
              {!hero.imageUrl && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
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
                    className="pointer-events-none absolute inset-0 bg-cover bg-center will-change-transform"
                    style={{
                      backgroundImage: `url("${hero.imageUrl}")`,
                      filter:
                        heroScrollProgress > 0.01
                          ? `blur(${(heroScrollProgress * 16).toFixed(2)}px) saturate(${(1 + heroScrollProgress * 0.22).toFixed(2)})`
                          : 'none',
                      transform: `scale(${(1 + heroScrollProgress * 0.08).toFixed(3)})`,
                      transformOrigin: 'center center',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        heroTextTone === 'dark'
                          ? 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.48) 58%, rgba(255,255,255,0.78) 100%)'
                          : 'linear-gradient(180deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.34) 48%, rgba(0,0,0,0.72) 100%)',
                    }}
                  />
                </>
              )}

              <div className="relative z-10 flex flex-col gap-3">
                {/* Fitted 1-2 line Trip Name */}
                <h1
                  className="min-w-0 transition-colors duration-200"
                  style={{
                    ...getFittedTripTitleStyle(trip.name, true),
                    ...(hero.imageUrl
                      ? heroTextTone === 'dark'
                        ? { color: '#0F172A', textShadow: '0 1px 10px rgba(255,255,255,0.55)' }
                        : { color: '#FFFFFF', textShadow: '0 2px 12px rgba(0,0,0,0.52)' }
                      : { color: 'var(--ct)' }),
                  }}
                >
                  {trip.name}
                </h1>

                {/* Uniform row for both shared & unshared: meta bottom-aligned on left, vertical Share/Map/Activity on right */}
                <div className="flex items-stretch justify-between gap-4">
                  <div className="min-w-0 flex-1 flex flex-col gap-2">
                    {trip.cloudId && (
                      <div className="flex items-center gap-2 flex-wrap">
                        {(role === 'viewer' || role === 'editor') && (
                          <EL02Chip
                            tone={role === 'editor' ? 'accent' : 'neutral'}
                            className={
                              hero.imageUrl
                                ? heroTextTone === 'dark'
                                  ? '!bg-white/78 !text-[#0F172A] !backdrop-blur-md'
                                  : '!bg-black/42 !text-white !backdrop-blur-md !border !border-white/20'
                                : role === 'editor'
                                  ? '!bg-[var(--tint)]'
                                  : '!bg-[var(--field)]'
                            }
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
                          ringColor={
                            hero.imageUrl && heroTextTone !== 'dark'
                              ? 'rgba(255,255,255,0.88)'
                              : undefined
                          }
                          maxVisible={4}
                          size={28}
                          onClick={() =>
                            navigateWithTransition(
                              () => flushSync(() => navigate(`/trips/${trip.id}/members`)),
                              false
                            )
                          }
                          ariaLabel="Open trip members and roles"
                        />
                      </div>
                    )}

                    {(heroMeta.destinationText || heroMeta.dateText || timeZoneInfo) && (
                      <div
                        className="mt-auto pb-1 flex flex-col gap-1.5 text-[14px] font-semibold transition-colors duration-200"
                        style={
                          hero.imageUrl
                            ? heroTextTone === 'dark'
                              ? { color: 'rgba(15,23,42,0.88)', textShadow: '0 1px 8px rgba(255,255,255,0.5)' }
                              : { color: 'rgba(255,255,255,0.95)', textShadow: '0 1px 10px rgba(0,0,0,0.58)' }
                            : { color: 'var(--ct2)' }
                        }
                      >
                        {heroMeta.destinationText && (
                          <p className="flex items-center gap-1.5 min-w-0 leading-snug">
                            <MapPin
                              size={14}
                              strokeWidth={2.2}
                              className="shrink-0"
                              style={{
                                color:
                                  hero.imageUrl && heroTextTone !== 'dark'
                                    ? 'color-mix(in srgb, var(--accent) 68%, #FFFFFF)'
                                    : 'var(--accent)',
                              }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{heroMeta.destinationText}</span>
                          </p>
                        )}
                        {heroMeta.dateText && (
                          <p className="flex items-center gap-1.5 min-w-0 leading-snug tabular-nums">
                            <Calendar
                              size={14}
                              strokeWidth={2.2}
                              className="shrink-0"
                              style={{
                                color:
                                  hero.imageUrl && heroTextTone !== 'dark'
                                    ? 'color-mix(in srgb, var(--accent) 68%, #FFFFFF)'
                                    : 'var(--accent)',
                              }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{heroMeta.dateText}</span>
                          </p>
                        )}
                        {timeZoneInfo && (
                          <p
                            className="flex items-center gap-1.5 min-w-0 leading-snug tabular-nums"
                            title={timeZoneInfo.ianaZone ?? undefined}
                          >
                            <Clock
                              size={14}
                              strokeWidth={2.2}
                              className="shrink-0"
                              style={{
                                color:
                                  hero.imageUrl && heroTextTone !== 'dark'
                                    ? 'color-mix(in srgb, var(--accent) 68%, #FFFFFF)'
                                    : 'var(--accent)',
                              }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{timeZoneInfo.fullLabel}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Vertical right-aligned action stack: Share, Map, Activity */}
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={trip.cloudId ? 'Shared trip — manage sharing' : 'Share trip'}
                      title={trip.cloudId ? 'Shared trip — manage sharing' : 'Share trip'}
                      disabled={syncing}
                      onClick={() => void handleShareClick()}
                      style={trip.cloudId ? heroSharedBtnStyle : heroOverlayGlassStyle}
                      className="touch-target-44 inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-50"
                    >
                      {syncing ? (
                        <Loader2 size={15} strokeWidth={2.2} className="animate-spin" />
                      ) : trip.cloudId ? (
                        <Cloud size={16} strokeWidth={2.1} />
                      ) : (
                        <Share2 size={15} strokeWidth={2.1} />
                      )}
                    </button>

                    <button
                      type="button"
                      aria-label="Open trip map"
                      title="View Map"
                      onClick={() => navigate(`/map?tripId=${trip.id}`)}
                      style={heroOverlayGlassStyle}
                      className="touch-target-44 inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer"
                    >
                      <MapIcon size={15} strokeWidth={2.1} />
                    </button>

                    <button
                      type="button"
                      aria-label="Activity and comments"
                      title={
                        trip.cloudId
                          ? 'Activity and comments'
                          : 'Share trip to enable activity & comments'
                      }
                      onClick={() => {
                        if (trip.cloudId) {
                          setActivitySheetOpen(true);
                        } else {
                          setToastMessage('Share this trip to unlock live activity & comments.');
                        }
                      }}
                      style={heroOverlayGlassStyle}
                      className={[
                        'touch-target-44 relative inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 transition-transform duration-150 active:scale-95 cursor-pointer',
                        trip.cloudId ? '' : 'opacity-80',
                      ].join(' ')}
                    >
                      <History size={15} strokeWidth={2.1} />
                      {trip.cloudId &&
                        getThreadCommentStats(
                          tripComments,
                          trip.cloudId,
                          'trip',
                          trip.cloudId,
                          user?.uid
                        ).hasUnread && (
                          <span
                            aria-label="Unread comments"
                            className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[var(--danger)] ring-2 ring-[var(--elevated)]"
                          />
                        )}
                    </button>
                  </div>
                </div>

                {/* Secondary quick actions */}
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <EL01Button
                    variant="glass"
                    size="sm"
                    startIcon={<WalletCards size={16} strokeWidth={2} />}
                    onClick={() => setWalletOpen(true)}
                    style={heroOverlayGlassStyle}
                  >
                    Wallet
                  </EL01Button>
                  <EL01Button
                    variant="glass"
                    size="sm"
                    startIcon={<Award size={16} strokeWidth={2} />}
                    onClick={() => setRecapOpen(true)}
                    style={heroOverlayGlassStyle}
                  >
                    Recap
                  </EL01Button>
                  {canEdit && (
                    <EL01Button
                      variant="tinted"
                      size="sm"
                      startIcon={<Plus size={16} strokeWidth={2} />}
                      onClick={handleOpenAdd}
                      className={
                        hero.imageUrl && heroTextTone !== 'dark'
                          ? '!bg-[var(--accent)] !text-[var(--on-accent)] !shadow-sm'
                          : undefined
                      }
                    >
                      Add Place
                    </EL01Button>
                  )}
                </div>
              </div>
            </div>

            {/* Clean frosted summary footer matching Trip Card split */}
            <div
              className="p-4 border-t border-[var(--divider)]"
              style={{ background: 'var(--elevated)' }}
            >
              <TripSummaryCard
                trip={trip}
                places={places}
                expenses={expenses}
                checklistItems={checklistItems}
                hideBudget={!canViewBudget}
                activeSection={section}
                onNavigateBudget={() => navigate(`/budget?tripId=${trip.id}`)}
                onSwitchSection={handleStatSwitchSection}
              />
            </div>
          </EL05Card>

          {section === 'itinerary' && itineraryContent}

          {section === 'checklist' && (
            <TripChecklistSection tripId={numericTripId} readOnly={!canEdit} />
          )}

          {section === 'notes' && (
            <TripNotesDocsSection
              trip={trip}
              readOnly={!canEdit}
              onUpdateTrip={updateTrip}
              onOpenWallet={() => setWalletOpen(true)}
              onNotify={(msg) => setToastMessage(msg)}
            />
          )}
        </div>

        {/* Side Pane (300px tablet landscape / 380px desktop) */}
        <aside className="min-w-0 grid grid-cols-1 min-[700px]:grid-cols-2 min-[900px]:flex min-[900px]:flex-col gap-5 min-[900px]:sticky min-[900px]:top-2">
          <div className="min-[700px]:col-span-2 min-[900px]:col-span-1">
            <TripCollabSidePane
              trip={trip}
              role={role}
              canEdit={canEdit}
              profiles={memberProfiles}
              activeUids={activeUids}
              syncing={syncing}
              onShare={() => void handleShareClick()}
              onManageMembers={() =>
                navigateWithTransition(
                  () => flushSync(() => navigate(`/trips/${trip.id}/members`)),
                  false
                )
              }
              onNotify={(msg) => setToastMessage(msg)}
            />
          </div>

          {section !== 'checklist' && (
            <div>
              <TripChecklistSection
                tripId={numericTripId}
                compact
                readOnly={!canEdit}
              />
            </div>
          )}

          {section !== 'notes' && (
            <div>
              <TripNotesDocsSection
                trip={trip}
                compact
                readOnly={!canEdit}
                onUpdateTrip={updateTrip}
                onOpenWallet={() => setWalletOpen(true)}
                onNotify={(msg) => setToastMessage(msg)}
              />
            </div>
          )}
        </aside>
      </div>

      {/* Add Place FAB (EL-08: Phone Itinerary tab & Tablet/Desktop) */}
      {canEdit && (
        <div
          className={[
            'fixed bottom-[calc(88px+env(safe-area-inset-bottom))] right-[max(16px,env(safe-area-inset-right))] min-[700px]:bottom-[max(28px,env(safe-area-inset-bottom))] min-[700px]:right-[max(28px,env(safe-area-inset-right))] z-30',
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
        <p className="text-[14px] text-[var(--ct2)] leading-relaxed py-2">
          <strong className="text-[var(--ct)]">{trip.name}</strong> is currently stored only on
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

      {/* COL-04 Activity & Comments Sheet (Phone) */}
      {trip.cloudId && (
        <TripActivitySheet
          open={activitySheetOpen}
          trip={trip}
          role={role}
          canEdit={canEdit}
          onClose={() => setActivitySheetOpen(false)}
          onNotify={(msg) => setToastMessage(msg)}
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

      {/* PART 15 Offline Trip Wallet + Trip Recap */}
      <TripWalletDialog
        open={walletOpen}
        trip={trip}
        places={places}
        canEdit={canEdit}
        onClose={() => setWalletOpen(false)}
        onOpenNotesDocs={() => setSection('notes')}
        onNotify={(msg) => setToastMessage(msg)}
      />

      <TripRecapDialog
        open={recapOpen}
        trip={trip}
        places={places}
        expenses={expenses}
        checklistItems={checklistItems}
        hideBudget={!canViewBudget}
        timeZoneLabel={timeZoneInfo?.compactLabel}
        onClose={() => setRecapOpen(false)}
        onNotify={(msg) => setToastMessage(msg)}
      />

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
