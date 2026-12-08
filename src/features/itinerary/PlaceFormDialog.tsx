import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, ChevronDown, PlaneLanding, PlaneTakeoff } from 'lucide-react';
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
  GlassButton,
  GlassDialog,
  GlassInput,
  GlassSegmentedControl,
} from '../../components/glass';
import {
  convertToTripCurrency,
  getExpenseCategoryMeta,
} from '../expenses/expenseCategories';
import {
  PLACE_CATEGORIES,
  PLACE_STATUS_OPTIONS,
  getCategoryLucideIcon,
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
    expenseCurrency.trim().toUpperCase() || tripCurrency || 'SGD';
  const trimmedExpense = expenseAmount.trim();
  const parsedExpense = trimmedExpense === '' ? 0 : Number(trimmedExpense);
  const expenseRequired = category === 'flights';
  const expenseValid =
    expenseCurrency.trim().length > 0 &&
    (expenseRequired
      ? Number.isFinite(parsedExpense) && parsedExpense > 0
      : trimmedExpense === '' || (Number.isFinite(parsedExpense) && parsedExpense >= 0));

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

  const isLodgingValid =
    hotelName.trim().length > 0 &&
    checkInDate.trim().length > 0 &&
    checkOutDate.trim().length > 0 &&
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

  const renderDaySelect = (labelText = 'Day') => (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="place-day-select"
        className="tm-label text-[var(--tm-text-secondary)] px-1"
      >
        {labelText}
      </label>
      <div className="tm-glass-surface rounded-[18px] px-3.5 min-h-[48px] flex items-center relative">
        <select
          id="place-day-select"
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          className="w-full appearance-none bg-transparent text-[14px] font-semibold text-[var(--tm-text)] pr-7 outline-none cursor-pointer truncate"
        >
          <option value={0} className="bg-[var(--tm-surface)] text-[var(--tm-text)]">
            Saved Ideas (Unscheduled)
          </option>
          {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => (
            <option
              key={d}
              value={d}
              className="bg-[var(--tm-surface)] text-[var(--tm-text)]"
            >
              Day {d} · {getDateForTripDay(tripStartDate, d)}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          strokeWidth={2}
          className="pointer-events-none absolute right-3.5 text-[var(--tm-text-secondary)]"
        />
      </div>
    </div>
  );

  return (
    <GlassDialog
      open={open}
      onClose={onClose}
      maxWidth={510}
      title={initialPlace ? 'Edit Stop' : 'Add Place to Itinerary'}
      footer={
        <GlassButton
          variant="primary"
          type="submit"
          form={formId}
          fullWidth
          disabled={!isFormValid || resolvingPlace}
          loading={submitting}
        >
          {initialPlace ? 'Save Stop' : 'Add Stop'}
        </GlassButton>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4 py-1">
        {/* Category Selector */}
        <div className="flex flex-col gap-2">
          <span className="tm-label text-[var(--tm-text-secondary)] px-1">
            Category
          </span>
          <div className="flex flex-wrap gap-2">
            {PLACE_CATEGORIES.map((cat) => {
              const selected = category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  aria-pressed={selected}
                  style={
                    selected
                      ? {
                          backgroundColor: cat.color,
                          borderColor: cat.color,
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={[
                    'inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold border transition-all duration-150 cursor-pointer active:scale-[0.97]',
                    selected
                      ? 'shadow-sm'
                      : 'tm-glass-surface text-[var(--tm-text)] hover:bg-[var(--tm-glass-fill-hover)]',
                  ].join(' ')}
                >
                  <span style={{ color: selected ? '#FFFFFF' : cat.color }}>
                    {getCategoryLucideIcon(cat.value, 15)}
                  </span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category-Specific Fields */}
        {category === 'flights' && (
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <span className="tm-label text-[var(--tm-text-secondary)] px-1">
                Flight Leg
              </span>
              <GlassSegmentedControl
                options={FLIGHT_LEG_OPTIONS}
                value={flightDirection}
                onChange={setFlightDirection}
                fullWidth
                aria-label="Flight leg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_160px] gap-3">
              <GlassInput
                label="Airline"
                placeholder="e.g., Emirates, SQ"
                value={airline}
                onChange={(e) => setAirline(e.target.value)}
                required
              />
              <GlassInput
                label="Flight Number"
                placeholder="e.g., EK 801"
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <GlassInput
                label="From"
                placeholder="e.g., SIN"
                value={flightFrom}
                onChange={(e) => setFlightFrom(e.target.value)}
                required
              />
              <GlassInput
                label="To"
                placeholder="e.g., KIX"
                value={flightTo}
                onChange={(e) => setFlightTo(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <GlassInput
                label="Departure Time"
                type="time"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                required
              />
              <GlassInput
                label="Arrival Time"
                type="time"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                required
              />
            </div>

            {renderDaySelect('Itinerary Day')}

            <div className="flex flex-col gap-2">
              <span className="tm-label text-[var(--tm-text-secondary)] px-1">
                Optional Flight Details
              </span>
              <div className="grid grid-cols-2 gap-3">
                <GlassInput
                  label="PNR Number"
                  placeholder="e.g., 6XYZ9A"
                  value={pnr}
                  onChange={(e) => setPnr(e.target.value)}
                />
                <GlassInput
                  label="Booking Code"
                  placeholder="e.g., Business / Ref"
                  value={bookingCode}
                  onChange={(e) => setBookingCode(e.target.value)}
                />
                <GlassInput
                  label="Terminal"
                  placeholder="e.g., T3"
                  value={terminal}
                  onChange={(e) => setTerminal(e.target.value)}
                />
                <GlassInput
                  label="Gate"
                  placeholder="e.g., B12"
                  value={gate}
                  onChange={(e) => setGate(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {category === 'lodging' && (
          <div className="flex flex-col gap-3.5">
            <PlaceSearchAutocomplete
              open={open && category === 'lodging'}
              label="Hotel / Stay"
              placeholder="e.g., Hyatt Regency, Marriott, Airbnb..."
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

            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_148px] gap-3">
              <GlassInput
                label="Check-in Date"
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                required
              />
              <GlassInput
                label="Check-in Time"
                type="time"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_148px] gap-3">
              <GlassInput
                label="Check-out Date"
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                required
              />
              <GlassInput
                label="Check-out Time"
                type="time"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
              />
            </div>
          </div>
        )}

        {category === 'transit' && (
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <GlassInput
                label="From"
                placeholder="e.g., Da Nang Airport"
                value={transitFrom}
                onChange={(e) => setTransitFrom(e.target.value)}
                required
              />
              <GlassInput
                label="To"
                placeholder="e.g., Hoi An Old Town"
                value={transitTo}
                onChange={(e) => setTransitTo(e.target.value)}
                required
              />
            </div>

            <GlassInput
              label="Transit Type / Line (Optional)"
              placeholder="e.g., Grab Car, Shinkansen, Metro, Ferry"
              value={transitMode}
              onChange={(e) => setTransitMode(e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_148px] gap-3">
              {renderDaySelect('Day')}
              <GlassInput
                label="Time (Optional)"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
        )}

        {category !== 'flights' && category !== 'lodging' && category !== 'transit' && (
          <div className="flex flex-col gap-3.5">
            <PlaceSearchAutocomplete
              open={open}
              label="Search place (Google Maps)"
              placeholder="e.g., Fushimi Inari Taisha, Café, Museum..."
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

            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_148px] gap-3">
              {renderDaySelect('Day')}
              <GlassInput
                label="Time (Optional)"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>

            {supportsPlaceStatus(category) && (
              <div className="flex flex-col gap-1.5">
                <span className="tm-label text-[var(--tm-text-secondary)] px-1">
                  Status
                </span>
                <GlassSegmentedControl
                  options={PLACE_STATUS_OPTIONS.map((opt) => ({
                    value: opt.value,
                    label: opt.label,
                    icon: getPlaceStatusLucideIcon(opt.value, 14),
                  }))}
                  value={status}
                  onChange={setStatus}
                  fullWidth
                  aria-label="Place status"
                />
              </div>
            )}
          </div>
        )}

        {/* Expense Section */}
        <div className="flex flex-col gap-2">
          <span className="tm-label text-[var(--tm-text-secondary)] px-1">
            {expenseRequired ? 'Expense *' : 'Expense (Optional)'}
          </span>
          <div className="grid grid-cols-[118px_minmax(0,1fr)] gap-3 items-start">
            <GlassCurrencyField
              value={expenseCurrency}
              onChange={setExpenseCurrency}
              extraCodes={Object.keys(tripExchangeRates ?? {})}
            />
            <GlassInput
              label="Cost / Expense"
              type="number"
              placeholder="0.00"
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
              required={expenseRequired}
              min={0}
              step="any"
              inputMode="decimal"
              error={!expenseValid && trimmedExpense !== ''}
              helperText={
                !expenseValid && trimmedExpense !== ''
                  ? 'Enter a valid positive amount'
                  : undefined
              }
              trailingElement={
                isForeignExpense && parsedExpense > 0 ? (
                  <span className="text-[11px] font-semibold text-[var(--tm-text-secondary)] whitespace-nowrap tabular-nums">
                    {hasConfiguredRate
                      ? `≈ ${formatCurrency(convertedExpense, tripCurrency)}`
                      : '1:1 (Set rate)'}
                  </span>
                ) : undefined
              }
            />
          </div>

          {parsedExpense > 0 && (
            <p className="text-[12px] font-medium text-[var(--tm-text-secondary)] px-1">
              Syncs to Budget under{' '}
              <strong className="text-[var(--tm-text)]">{mergedExpenseMeta.label}</strong>{' '}
              expenses.
            </p>
          )}
        </div>

        {/* Notes & Address Field */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="place-notes-textarea"
            className="tm-label text-[var(--tm-text-secondary)] px-1"
          >
            {category === 'flights' || category === 'transit' ? 'Notes' : 'Notes & Address'}
          </label>
          <textarea
            id="place-notes-textarea"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              category === 'flights'
                ? 'Baggage allowance, seat number, lounge access...'
                : category === 'lodging'
                  ? 'Booking confirmation, room type, early check-in request...'
                  : category === 'transit'
                    ? 'Platform number, ticket reference, pickup point...'
                    : 'Booking confirmation, opening hours, must-try dishes...'
            }
            className="tm-glass-surface w-full rounded-[18px] px-4 py-3 text-[14px] font-medium text-[var(--tm-text)] placeholder:text-[var(--tm-text-secondary)]/70 outline-none focus:border-[var(--tm-accent)] resize-y min-h-[82px]"
          />
        </div>
      </form>
    </GlassDialog>
  );
};
