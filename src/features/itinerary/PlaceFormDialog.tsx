import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, PlaneLanding, PlaneTakeoff } from 'lucide-react';
import type {
  Expense,
  FlightDetails,
  LodgingDetails,
  NewPlace,
  Place,
  PlaceCategory,
  PlaceStatus,
  TransitDetails,
} from '../../db';
import { formatCurrency } from '../trips/tripCovers';
import { GlassCurrencyField } from '../../components/GlassCurrencyField';
import {
  EL01Button,
  EL03Input,
  EL04Segmented,
  EL14IconTile,
  EL15GlassDialog,
  GlassSelect,
} from '../../components/glass';
import {
  convertToTripCurrency,
  getExpenseCategoryMeta,
} from '../expenses/expenseCategories';
import {
  PLACE_CATEGORIES,
  PLACE_STATUS_OPTIONS,
  getCategoryLucideIcon,
  getCategoryMeta,
  getDateForTripDay,
  getISODateForTripDay,
  getPlaceStatusLucideIcon,
  mapPlaceCategoryToExpenseCategory,
  supportsPlaceStatus,
} from './placeCategories';
import {
  PlaceSearchAutocomplete,
  type ResolvedPlaceSelection,
} from './PlaceSearchAutocomplete';

export interface PlaceExpenseInput {
  amount: number;
  currency: string;
}

interface PlaceFormDialogProps {
  open: boolean;
  tripId: number;
  tripStartDate: string;
  tripCurrency: string;
  tripExchangeRates?: Record<string, number>;
  totalDays: number;
  defaultDay: number;
  nextOrder: number;
  initialPlace?: Place | null;
  initialExpense?: Expense | null;
  destinationHint?: string;
  onClose: () => void;
  onSave: (
    data: NewPlace,
    existingId?: number,
    expenseInput?: PlaceExpenseInput | null
  ) => Promise<void>;
}

const FLIGHT_LEG_OPTIONS: Array<{
  value: 'departure' | 'arrival' | 'connecting';
  label: string;
  icon: React.ReactNode;
}> = [
  {
    value: 'departure',
    label: 'Departure',
    icon: <PlaneTakeoff size={14} strokeWidth={2} />,
  },
  {
    value: 'arrival',
    label: 'Arrival',
    icon: <PlaneLanding size={14} strokeWidth={2} />,
  },
  {
    value: 'connecting',
    label: 'Connecting',
    icon: <ArrowLeftRight size={14} strokeWidth={2} />,
  },
];

export const PlaceFormDialog: React.FC<PlaceFormDialogProps> = ({
  open,
  tripId,
  tripStartDate,
  tripCurrency,
  tripExchangeRates,
  totalDays,
  defaultDay,
  nextOrder,
  initialPlace,
  initialExpense,
  destinationHint,
  onClose,
  onSave,
}) => {
  const [category, setCategory] = useState<PlaceCategory>('sightseeing');
  const [status, setStatus] = useState<PlaceStatus>('plan');
  const [day, setDay] = useState<number>(defaultDay);
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');

  // Standard place search & coordinates
  const [searchQuery, setSearchQuery] = useState('');
  const [resolvingPlace, setResolvingPlace] = useState(false);
  const [name, setName] = useState('');
  const [lat, setLat] = useState<number>(0);
  const [lng, setLng] = useState<number>(0);

  // Flight fields
  const [flightDirection, setFlightDirection] =
    useState<'departure' | 'arrival' | 'connecting'>('departure');
  const [airline, setAirline] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [flightFrom, setFlightFrom] = useState('');
  const [flightTo, setFlightTo] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [pnr, setPnr] = useState('');
  const [bookingCode, setBookingCode] = useState('');
  const [terminal, setTerminal] = useState('');
  const [gate, setGate] = useState('');

  // Lodging fields
  const [hotelName, setHotelName] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkInTime, setCheckInTime] = useState('15:00');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [checkOutTime, setCheckOutTime] = useState('11:00');

  // Transit fields
  const [transitFrom, setTransitFrom] = useState('');
  const [transitTo, setTransitTo] = useState('');
  const [transitMode, setTransitMode] = useState('');

  // Expense fields
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCurrency, setExpenseCurrency] = useState(tripCurrency);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setResolvingPlace(false);

    if (initialPlace) {
      setCategory(initialPlace.category);
      setStatus(initialPlace.status ?? 'plan');
      setDay(initialPlace.day);
      setTime(initialPlace.time ?? '');
      setNotes(initialPlace.notes ?? '');
      setName(initialPlace.name);
      setSearchQuery(initialPlace.name);
      setLat(initialPlace.lat);
      setLng(initialPlace.lng);

      // Flight prefill
      const f = initialPlace.flightDetails;
      setFlightDirection(f?.direction ?? 'departure');
      setAirline(f?.airline ?? '');
      setFlightNumber(f?.flightNumber ?? '');
      setFlightFrom(f?.from ?? '');
      setFlightTo(f?.to ?? '');
      setDepartureTime(f?.departureTime ?? initialPlace.time ?? '');
      setArrivalTime(f?.arrivalTime ?? '');
      setPnr(f?.pnr ?? '');
      setBookingCode(f?.bookingCode ?? '');
      setTerminal(f?.terminal ?? '');
      setGate(f?.gate ?? '');

      // Lodging prefill
      const l = initialPlace.lodgingDetails;
      setHotelName(l?.hotelName ?? (initialPlace.category === 'lodging' ? initialPlace.name : ''));
      setSearchQuery(
        initialPlace.category === 'lodging'
          ? l?.hotelName ?? initialPlace.name
          : initialPlace.name
      );
      setCheckInDate(
        l?.checkInDate ?? getISODateForTripDay(tripStartDate, initialPlace.day)
      );
      setCheckInTime(l?.checkInTime ?? initialPlace.time ?? '15:00');
      setCheckOutDate(
        l?.checkOutDate ??
          getISODateForTripDay(
            tripStartDate,
            Math.min(totalDays, Math.max(1, initialPlace.day) + 1)
          )
      );
      setCheckOutTime(l?.checkOutTime ?? '11:00');

      // Transit prefill
      const t = initialPlace.transitDetails;
      setTransitFrom(t?.from ?? '');
      setTransitTo(t?.to ?? '');
      setTransitMode(t?.mode ?? '');

      if (initialExpense && initialExpense.amount > 0) {
        setExpenseAmount(String(initialExpense.amount));
        setExpenseCurrency(initialExpense.currency);
      } else {
        setExpenseAmount('');
        setExpenseCurrency(tripCurrency);
      }
    } else {
      setCategory('sightseeing');
      setStatus('plan');
      setDay(defaultDay);
      setTime('');
      setNotes('');
      setName('');
      setSearchQuery('');
      setLat(0);
      setLng(0);

      setFlightDirection('departure');
      setAirline('');
      setFlightNumber('');
      setFlightFrom('');
      setFlightTo('');
      setDepartureTime('');
      setArrivalTime('');
      setPnr('');
      setBookingCode('');
      setTerminal('');
      setGate('');

      setHotelName('');
      setCheckInDate(getISODateForTripDay(tripStartDate, defaultDay));
      setCheckInTime('15:00');
      setCheckOutDate(
        getISODateForTripDay(
          tripStartDate,
          Math.min(totalDays, Math.max(1, defaultDay) + 1)
        )
      );
      setCheckOutTime('11:00');

      setTransitFrom('');
      setTransitTo('');
      setTransitMode('');

      setExpenseAmount('');
      setExpenseCurrency(tripCurrency);
    }
  }, [open, initialPlace, initialExpense, defaultDay, tripCurrency, tripStartDate, totalDays]);

  const normalizedExpenseCurrency =
    expenseCurrency.trim().toUpperCase() || tripCurrency;
  const trimmedExpense = expenseAmount.trim();
  const parsedExpense = trimmedExpense === '' ? 0 : Number(trimmedExpense);
  const expenseRequired = category === 'flights';
  const expenseValid =
    expenseCurrency.trim().length > 0 &&
    (expenseRequired
      ? Number.isFinite(parsedExpense) && parsedExpense > 0 && parsedExpense <= 1_000_000_000
      : trimmedExpense === '' ||
        (Number.isFinite(parsedExpense) && parsedExpense >= 0 && parsedExpense <= 1_000_000_000));

  const isForeignExpense = normalizedExpenseCurrency !== tripCurrency;
  const hasConfiguredRate = Boolean(tripExchangeRates?.[normalizedExpenseCurrency]);
  const convertedExpense =
    parsedExpense > 0
      ? convertToTripCurrency(parsedExpense, normalizedExpenseCurrency, {
          currency: tripCurrency,
          exchangeRates: tripExchangeRates,
        })
      : 0;

  const mergedExpenseMeta = getExpenseCategoryMeta(
    mapPlaceCategoryToExpenseCategory(category)
  );

  const isFlightValid =
    airline.trim().length > 0 &&
    flightNumber.trim().length > 0 &&
    flightFrom.trim().length > 0 &&
    flightTo.trim().length > 0 &&
    departureTime.trim().length > 0 &&
    arrivalTime.trim().length > 0 &&
    expenseValid;

  const lodgingDatesInvalid = Boolean(
    checkInDate && checkOutDate && checkOutDate < checkInDate
  );

  const isLodgingValid =
    hotelName.trim().length > 0 &&
    checkInDate.trim().length > 0 &&
    checkOutDate.trim().length > 0 &&
    !lodgingDatesInvalid &&
    expenseValid;

  const isTransitValid =
    transitFrom.trim().length > 0 &&
    transitTo.trim().length > 0 &&
    expenseValid;

  const isDefaultValid = name.trim().length > 0 && expenseValid;

  const isFormValid =
    category === 'flights'
      ? isFlightValid
      : category === 'lodging'
        ? isLodgingValid
        : category === 'transit'
          ? isTransitValid
          : isDefaultValid;

  const handleSelectCategory = (nextCategory: PlaceCategory) => {
    if (nextCategory === category) return;
    if (nextCategory === 'lodging') {
      const nextHotel = hotelName || name;
      if (!hotelName && name) setHotelName(name);
      setSearchQuery(nextHotel);
    } else if (nextCategory !== 'flights' && nextCategory !== 'transit') {
      const nextName = name || hotelName;
      if (!name && hotelName) setName(hotelName);
      setSearchQuery(nextName);
    }
    setCategory(nextCategory);
  };

  const handleSelectGooglePlace = (selection: ResolvedPlaceSelection) => {
    if (category === 'lodging') {
      setHotelName(selection.name);
    } else {
      setName(selection.name);
    }
    setSearchQuery(selection.name);
    setLat(selection.lat);
    setLng(selection.lng);
    if (!notes && selection.address && selection.address !== selection.name) {
      setNotes(selection.address);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || submitting) return;

    setSubmitting(true);
    try {
      const expensePayload: PlaceExpenseInput | null =
        parsedExpense > 0
          ? { amount: parsedExpense, currency: normalizedExpenseCurrency }
          : null;

      let resolvedName = name.trim();
      let resolvedTime = time.trim() || undefined;
      let flightDetails: FlightDetails | undefined;
      let lodgingDetails: LodgingDetails | undefined;
      let transitDetails: TransitDetails | undefined;
      let resolvedLat = lat;
      let resolvedLng = lng;

      if (category === 'flights') {
        const cleanAirline = airline.trim();
        const cleanFlightNo = flightNumber.trim().toUpperCase();
        const cleanFrom = flightFrom.trim();
        const cleanTo = flightTo.trim();
        resolvedName = `${cleanAirline} ${cleanFlightNo} (${cleanFrom} → ${cleanTo})`;
        resolvedTime = departureTime.trim() || undefined;
        resolvedLat = 0;
        resolvedLng = 0;
        flightDetails = {
          airline: cleanAirline,
          flightNumber: cleanFlightNo,
          from: cleanFrom,
          to: cleanTo,
          departureTime: departureTime.trim(),
          arrivalTime: arrivalTime.trim(),
          direction: flightDirection,
          pnr: pnr.trim() || undefined,
          bookingCode: bookingCode.trim() || undefined,
          terminal: terminal.trim() || undefined,
          gate: gate.trim() || undefined,
        };
      } else if (category === 'lodging') {
        resolvedName = hotelName.trim();
        resolvedTime = checkInTime.trim() || undefined;
        lodgingDetails = {
          hotelName: hotelName.trim(),
          checkInDate: checkInDate.trim(),
          checkInTime: checkInTime.trim(),
          checkOutDate: checkOutDate.trim(),
          checkOutTime: checkOutTime.trim(),
        };
      } else if (category === 'transit') {
        const cleanFrom = transitFrom.trim();
        const cleanTo = transitTo.trim();
        resolvedName = `${cleanFrom} → ${cleanTo}`;
        resolvedLat = 0;
        resolvedLng = 0;
        transitDetails = {
          from: cleanFrom,
          to: cleanTo,
          mode: transitMode.trim() || undefined,
        };
      }

      await onSave(
        {
          tripId,
          day,
          order: initialPlace && initialPlace.day === day ? initialPlace.order : nextOrder,
          name: resolvedName,
          lat: resolvedLat,
          lng: resolvedLng,
          time: resolvedTime,
          category,
          status: supportsPlaceStatus(category) ? status : undefined,
          notes: notes.trim() || undefined,
          flightDetails,
          lodgingDetails,
          transitDetails,
        },
        initialPlace?.id,
        expensePayload
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const formId = 'place-form-dialog';
  const activeCatMeta = getCategoryMeta(category);

  const renderDaySelect = (ariaLabelText = 'Day') => (
    <GlassSelect
      variant="field"
      compact
      id="place-day-select"
      ariaLabel={ariaLabelText}
      value={String(day)}
      onChange={(nextVal) => setDay(Number(nextVal))}
      options={[
        { value: '0', label: 'Saved Ideas (Unscheduled)' },
        ...Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => ({
          value: String(d),
          label: `Day ${d} · ${getDateForTripDay(tripStartDate, d)}`,
        })),
      ]}
      menuMaxWidth={280}
    />
  );

  return (
    <EL15GlassDialog
      open={open}
      onClose={onClose}
      compact
      maxWidth={500}
      headerIcon={
        <EL14IconTile bgColor={activeCatMeta.color} fgColor="#FFFFFF">
          {getCategoryLucideIcon(category, 17)}
        </EL14IconTile>
      }
      title={initialPlace ? 'Edit Stop' : 'Add Place to Itinerary'}
      subtitle={
        initialPlace
          ? `${activeCatMeta.label} · Day ${initialPlace.day === 0 ? 'Ideas' : initialPlace.day}`
          : `${activeCatMeta.label} · ${tripCurrency}`
      }
      footer={
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <EL01Button variant="glass" fullWidth onClick={onClose}>
            Cancel
          </EL01Button>
          <EL01Button
            variant="primary"
            type="submit"
            form={formId}
            fullWidth
            disabled={!isFormValid || resolvingPlace}
            loading={submitting}
          >
            {initialPlace ? 'Save Stop' : 'Add Stop'}
          </EL01Button>
        </div>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-2.5 py-0.5">
        {/* Category Selector */}
        <div className="flex flex-col gap-1.5">
          <span className="caption font-bold uppercase tracking-wide px-1">Category</span>
          <div className="flex flex-wrap gap-1.5">
            {PLACE_CATEGORIES.map((cat) => {
              const selected = category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => handleSelectCategory(cat.value)}
                  aria-pressed={selected}
                  style={
                    selected
                      ? {
                          backgroundColor: cat.color,
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={[
                    'chip gap-1.5 transition-transform duration-150 cursor-pointer active:scale-[0.97]',
                    selected
                      ? 'border border-solid border-transparent'
                      : 'border border-solid border-[var(--field-border)] bg-[var(--field)] text-[var(--ct)] hover:bg-[var(--variant)]',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span
                    className="inline-flex items-center shrink-0"
                    style={{ color: selected ? '#FFFFFF' : cat.color }}
                  >
                    {getCategoryLucideIcon(cat.value, 13)}
                  </span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category-Specific Fields */}
        {category === 'flights' && (
          <div className="flex flex-col gap-2.5">
            <EL04Segmented
              compact
              options={FLIGHT_LEG_OPTIONS}
              value={flightDirection}
              onChange={setFlightDirection}
              fullWidth
              ariaLabel="Flight leg"
            />

            <div className="grid grid-cols-[minmax(0,1fr)_126px] gap-2.5">
              <EL03Input
                compact
                aria-label="Airline"
                placeholder="Airline *"
                value={airline}
                onChange={(e) => setAirline(e.target.value)}
                required
              />
              <EL03Input
                compact
                aria-label="Flight Number"
                placeholder="Flight # *"
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <EL03Input
                compact
                aria-label="From airport"
                placeholder="From (e.g. SIN) *"
                value={flightFrom}
                onChange={(e) => setFlightFrom(e.target.value)}
                required
              />
              <EL03Input
                compact
                aria-label="To airport"
                placeholder="To (e.g. KIX) *"
                value={flightTo}
                onChange={(e) => setFlightTo(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <EL03Input
                compact
                label="Departure *"
                aria-label="Departure Time"
                type="time"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                required
              />
              <EL03Input
                compact
                label="Arrival *"
                aria-label="Arrival Time"
                type="time"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                required
              />
            </div>

            {renderDaySelect('Itinerary Day')}

            <div className="flex flex-col gap-1.5">
              <span className="caption font-bold uppercase tracking-wide px-1">
                Boarding &amp; Booking (Optional)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <EL03Input
                  compact
                  aria-label="PNR Number"
                  placeholder="PNR (e.g., 6XYZ9A)"
                  value={pnr}
                  onChange={(e) => setPnr(e.target.value)}
                />
                <EL03Input
                  compact
                  aria-label="Booking Code"
                  placeholder="Booking / Cabin"
                  value={bookingCode}
                  onChange={(e) => setBookingCode(e.target.value)}
                />
                <EL03Input
                  compact
                  aria-label="Terminal"
                  placeholder="Terminal (e.g., T3)"
                  value={terminal}
                  onChange={(e) => setTerminal(e.target.value)}
                />
                <EL03Input
                  compact
                  aria-label="Gate"
                  placeholder="Gate (e.g., B12)"
                  value={gate}
                  onChange={(e) => setGate(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {category === 'lodging' && (
          <div className="flex flex-col gap-2.5">
            <PlaceSearchAutocomplete
              open={open && category === 'lodging'}
              compact
              ariaLabel="Hotel or Stay"
              placeholder="Hotel / Stay (Google Maps) *"
              value={searchQuery}
              initialName={initialPlace?.lodgingDetails?.hotelName ?? initialPlace?.name}
              destinationHint={destinationHint}
              onInputChange={(nextValue) => {
                setSearchQuery(nextValue);
                setHotelName(nextValue);
              }}
              onSelectPlace={handleSelectGooglePlace}
              onResolvingChange={setResolvingPlace}
            />

            {renderDaySelect('Itinerary Day')}

            <div className="grid grid-cols-[minmax(0,1fr)_118px] gap-2.5 items-end">
              <EL03Input
                compact
                label="Check-in *"
                aria-label="Check-in Date"
                type="date"
                value={checkInDate}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  setCheckInDate(nextIn);
                  if (checkOutDate && nextIn && checkOutDate < nextIn) {
                    setCheckOutDate(nextIn);
                  }
                }}
                required
              />
              <EL03Input
                compact
                label="Time"
                aria-label="Check-in Time"
                type="time"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_118px] gap-2.5 items-end">
              <EL03Input
                compact
                label="Check-out *"
                aria-label="Check-out Date"
                type="date"
                min={checkInDate || undefined}
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                error={lodgingDatesInvalid}
                helperText={
                  lodgingDatesInvalid
                    ? 'Check-out date must be on or after check-in date'
                    : undefined
                }
                required
              />
              <EL03Input
                compact
                label="Time"
                aria-label="Check-out Time"
                type="time"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
              />
            </div>
          </div>
        )}

        {category === 'transit' && (
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <EL03Input
                compact
                aria-label="From"
                placeholder="From *"
                value={transitFrom}
                onChange={(e) => setTransitFrom(e.target.value)}
                required
              />
              <EL03Input
                compact
                aria-label="To"
                placeholder="To *"
                value={transitTo}
                onChange={(e) => setTransitTo(e.target.value)}
                required
              />
            </div>

            <EL03Input
              compact
              aria-label="Transit Type or Line"
              placeholder="Transit Type / Line (e.g. Shinkansen, Grab)"
              value={transitMode}
              onChange={(e) => setTransitMode(e.target.value)}
            />

            <div className="grid grid-cols-[minmax(0,1fr)_118px] gap-2.5">
              {renderDaySelect('Day')}
              <EL03Input
                compact
                aria-label="Time (Optional)"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
        )}

        {category !== 'flights' && category !== 'lodging' && category !== 'transit' && (
          <div className="flex flex-col gap-2.5">
            <PlaceSearchAutocomplete
              open={open}
              compact
              ariaLabel="Search place (Google Maps)"
              placeholder="Search place (Google Maps) *"
              value={searchQuery}
              initialName={initialPlace?.name}
              destinationHint={destinationHint}
              onInputChange={(nextValue) => {
                setSearchQuery(nextValue);
                setName(nextValue);
              }}
              onSelectPlace={handleSelectGooglePlace}
              onResolvingChange={setResolvingPlace}
            />

            <div className="grid grid-cols-[minmax(0,1fr)_118px] gap-2.5">
              {renderDaySelect('Day')}
              <EL03Input
                compact
                aria-label="Time (Optional)"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>

            {supportsPlaceStatus(category) && (
              <EL04Segmented
                compact
                options={PLACE_STATUS_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.label,
                  icon: getPlaceStatusLucideIcon(opt.value, 13),
                }))}
                value={status}
                onChange={setStatus}
                fullWidth
                ariaLabel="Place status"
              />
            )}
          </div>
        )}

        {/* Expense Section */}
        <div className="flex flex-col gap-1">
          <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2.5 items-start">
            <GlassCurrencyField
              compact
              label=""
              value={expenseCurrency}
              onChange={setExpenseCurrency}
              extraCodes={Object.keys(tripExchangeRates ?? {})}
            />
            <EL03Input
              compact
              aria-label="Cost or Expense"
              type="number"
              placeholder={
                expenseRequired
                  ? `Cost / Expense (${tripCurrency}) *`
                  : `Cost / Expense (${tripCurrency})`
              }
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
              required={expenseRequired}
              min={0}
              max={1000000000}
              step="any"
              inputMode="decimal"
              error={!expenseValid && trimmedExpense !== ''}
              helperText={
                !expenseValid && trimmedExpense !== ''
                  ? parsedExpense > 1_000_000_000
                    ? 'Amount is too large'
                    : 'Enter a valid positive amount'
                  : undefined
              }
              trailingElement={
                isForeignExpense && parsedExpense > 0 ? (
                  <span className="caption font-semibold whitespace-nowrap tabular-nums">
                    {hasConfiguredRate
                      ? `≈ ${formatCurrency(convertedExpense, tripCurrency)}`
                      : '1:1'}
                  </span>
                ) : undefined
              }
            />
          </div>

          {parsedExpense > 0 && (
            <p className="caption font-medium px-1">
              Syncs to Budget under{' '}
              <strong className="text-[var(--ct)]">{mergedExpenseMeta.label}</strong>.
            </p>
          )}
        </div>

        {/* Compact Notes & Address Field */}
        <textarea
          id="place-notes-textarea"
          aria-label={category === 'flights' || category === 'transit' ? 'Notes' : 'Notes & Address'}
          rows={1}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            category === 'flights'
              ? 'Notes (baggage, seat, lounge...)'
              : category === 'lodging'
                ? 'Notes & confirmation...'
                : category === 'transit'
                  ? 'Notes (platform, ticket ref...)'
                  : 'Notes & address (optional)'
          }
          className="field !h-auto w-full !py-3 placeholder:text-[var(--ct2)] resize-y min-h-[var(--h-input)]"
        />
      </form>
    </EL15GlassDialog>
  );
};
