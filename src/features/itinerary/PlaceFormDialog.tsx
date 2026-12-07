import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  SwipeableDrawer,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import FlightLandIcon from '@mui/icons-material/FlightLand';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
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
import { CurrencyField } from '../../components/CurrencyField';
import {
  convertToTripCurrency,
  getExpenseCategoryMeta,
} from '../expenses/expenseCategories';
import {
  PLACE_CATEGORIES,
  PLACE_STATUS_OPTIONS,
  getDateForTripDay,
  getISODateForTripDay,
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
  const theme = useTheme();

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

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      onOpen={() => {}}
      disableSwipeToOpen
      PaperProps={{
        sx: {
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          maxWidth: 'sm',
          mx: 'auto',
          maxHeight: '92dvh',
          display: 'flex',
          flexDirection: 'column',
          px: 2.5,
          pt: 1.25,
          pb: 'calc(24px + env(safe-area-inset-bottom))',
        },
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          flex: 1,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 4,
            borderRadius: 999,
            bgcolor: 'text.disabled',
            mx: 'auto',
            mb: 1.75,
            opacity: 0.45,
            flexShrink: 0,
          }}
        />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
            flexShrink: 0,
          }}
        >
          <Typography variant="h6" component="h2" fontWeight={700}>
            {initialPlace ? 'Edit Stop' : 'Add Place to Itinerary'}
          </Typography>
          <IconButton size="small" onClick={onClose} aria-label="Close">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Box
          sx={{
            overflowY: 'auto',
            flex: 1,
            minHeight: 0,
            pt: 0.75,
            pb: 0.5,
          }}
        >
          <Stack spacing={2.25}>
            {/* Category Selector */}
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
                sx={{ display: 'block', mb: 1 }}
              >
                CATEGORY
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {PLACE_CATEGORIES.map((cat) => {
                  const selected = category === cat.value;
                  return (
                    <Chip
                      key={cat.value}
                      icon={cat.icon}
                      label={cat.label}
                      onClick={() => setCategory(cat.value)}
                      variant={selected ? 'filled' : 'outlined'}
                      sx={{
                        fontWeight: 600,
                        bgcolor: selected ? cat.color : 'transparent',
                        color: selected ? '#FFFFFF' : 'text.primary',
                        borderColor: selected ? cat.color : 'divider',
                        '& .MuiChip-icon': {
                          color: selected ? '#FFFFFF' : cat.color,
                        },
                        '&:hover': {
                          bgcolor: selected ? cat.color : undefined,
                        },
                      }}
                    />
                  );
                })}
              </Box>
            </Box>

            {/* Category-Specific Fields */}
            {category === 'flights' && (
              <>
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={600}
                    sx={{ display: 'block', mb: 0.75 }}
                  >
                    FLIGHT LEG
                  </Typography>
                  <ToggleButtonGroup
                    value={flightDirection}
                    exclusive
                    fullWidth
                    size="small"
                    onChange={(_, val: 'departure' | 'arrival' | 'connecting' | null) => {
                      if (val) setFlightDirection(val);
                    }}
                    sx={{
                      background: theme.glass.pillTrackBg,
                      backdropFilter: theme.glass.menuBackdrop,
                      WebkitBackdropFilter: theme.glass.menuBackdrop,
                      p: 0.45,
                      borderRadius: 999,
                      border: theme.glass.border,
                      boxShadow: theme.glass.subtleShadow,
                      '& .MuiToggleButton-root': {
                        border: '1px solid transparent',
                        borderRadius: '999px !important',
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '0.78rem',
                        gap: 0.5,
                        py: 0.65,
                        '&.Mui-selected': {
                          background: theme.glass.pillActiveBg,
                          color: theme.glass.pillActiveColor,
                          fontWeight: 700,
                          borderColor: alpha(theme.palette.primary.main, 0.28),
                          boxShadow: theme.glass.pillActiveShadow,
                          '&:hover': { background: theme.glass.pillActiveBg },
                        },
                      },
                    }}
                  >
                    <ToggleButton value="departure">
                      <FlightTakeoffIcon sx={{ fontSize: 16 }} />
                      Departure
                    </ToggleButton>
                    <ToggleButton value="arrival">
                      <FlightLandIcon sx={{ fontSize: 16 }} />
                      Arrival
                    </ToggleButton>
                    <ToggleButton value="connecting">
                      <SwapHorizIcon sx={{ fontSize: 16 }} />
                      Connecting
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    label="Airline"
                    placeholder="e.g., Emirates, SQ"
                    value={airline}
                    onChange={(e) => setAirline(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    label="Flight Number"
                    placeholder="e.g., EK 801"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    required
                    sx={{ minWidth: { sm: 150 } }}
                  />
                </Stack>

                <Stack direction="row" spacing={1.5}>
                  <TextField
                    label="From"
                    placeholder="e.g., DXB or SIN"
                    value={flightFrom}
                    onChange={(e) => setFlightFrom(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    label="To"
                    placeholder="e.g., JED or DAD"
                    value={flightTo}
                    onChange={(e) => setFlightTo(e.target.value)}
                    required
                    fullWidth
                  />
                </Stack>

                <Stack direction="row" spacing={1.5}>
                  <TextField
                    label="Departure Time"
                    type="time"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    label="Arrival Time"
                    type="time"
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Stack>

                <TextField
                  select
                  label="Itinerary Day"
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                  fullWidth
                >
                  <MenuItem value={0}>Saved Ideas (Unscheduled)</MenuItem>
                  {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => (
                    <MenuItem key={d} value={d}>
                      Day {d} · {getDateForTripDay(tripStartDate, d)}
                    </MenuItem>
                  ))}
                </TextField>

                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={600}
                    sx={{ display: 'block', mb: 1 }}
                  >
                    OPTIONAL FLIGHT DETAILS
                  </Typography>
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={1.5}>
                      <TextField
                        label="PNR Number"
                        placeholder="e.g., 6XYZ9A"
                        value={pnr}
                        onChange={(e) => setPnr(e.target.value)}
                        fullWidth
                      />
                      <TextField
                        label="Booking Code"
                        placeholder="e.g., Business / Ref"
                        value={bookingCode}
                        onChange={(e) => setBookingCode(e.target.value)}
                        fullWidth
                      />
                    </Stack>
                    <Stack direction="row" spacing={1.5}>
                      <TextField
                        label="Terminal"
                        placeholder="e.g., T3"
                        value={terminal}
                        onChange={(e) => setTerminal(e.target.value)}
                        fullWidth
                      />
                      <TextField
                        label="Gate"
                        placeholder="e.g., B12"
                        value={gate}
                        onChange={(e) => setGate(e.target.value)}
                        fullWidth
                      />
                    </Stack>
                  </Stack>
                </Box>
              </>
            )}

            {category === 'lodging' && (
              <>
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

                <TextField
                  select
                  label="Itinerary Day"
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                  fullWidth
                >
                  <MenuItem value={0}>Saved Ideas (Unscheduled)</MenuItem>
                  {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => (
                    <MenuItem key={d} value={d}>
                      Day {d} · {getDateForTripDay(tripStartDate, d)}
                    </MenuItem>
                  ))}
                </TextField>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    label="Check-in Date"
                    type="date"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    label="Check-in Time"
                    type="time"
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    sx={{ minWidth: { sm: 145 } }}
                    InputLabelProps={{ shrink: true }}
                  />
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    label="Check-out Date"
                    type="date"
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    label="Check-out Time"
                    type="time"
                    value={checkOutTime}
                    onChange={(e) => setCheckOutTime(e.target.value)}
                    sx={{ minWidth: { sm: 145 } }}
                    InputLabelProps={{ shrink: true }}
                  />
                </Stack>
              </>
            )}

            {category === 'transit' && (
              <>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    label="From"
                    placeholder="e.g., Da Nang Airport"
                    value={transitFrom}
                    onChange={(e) => setTransitFrom(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    label="To"
                    placeholder="e.g., Hoi An Old Town"
                    value={transitTo}
                    onChange={(e) => setTransitTo(e.target.value)}
                    required
                    fullWidth
                  />
                </Stack>

                <TextField
                  label="Transit Type / Line (Optional)"
                  placeholder="e.g., Grab Car, Shinkansen, Metro, Ferry"
                  value={transitMode}
                  onChange={(e) => setTransitMode(e.target.value)}
                  fullWidth
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    select
                    label="Day"
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                    fullWidth
                  >
                    <MenuItem value={0}>Saved Ideas (Unscheduled)</MenuItem>
                    {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => (
                      <MenuItem key={d} value={d}>
                        Day {d} · {getDateForTripDay(tripStartDate, d)}
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    label="Time (Optional)"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    sx={{ minWidth: { sm: 145 } }}
                    InputLabelProps={{ shrink: true }}
                  />
                </Stack>
              </>
            )}

            {category !== 'flights' && category !== 'lodging' && category !== 'transit' && (
              <>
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

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    select
                    label="Day"
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                    fullWidth
                  >
                    <MenuItem value={0}>Saved Ideas (Unscheduled)</MenuItem>
                    {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => (
                      <MenuItem key={d} value={d}>
                        Day {d} · {getDateForTripDay(tripStartDate, d)}
                      </MenuItem>
                    ))}
                  </TextField>

                  <TextField
                    label="Time (Optional)"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    sx={{ minWidth: { sm: 145 } }}
                    InputLabelProps={{ shrink: true }}
                  />
                </Stack>

                {supportsPlaceStatus(category) && (
                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={600}
                      sx={{ display: 'block', mb: 0.75 }}
                    >
                      STATUS
                    </Typography>
                    <ToggleButtonGroup
                      value={status}
                      exclusive
                      fullWidth
                      size="small"
                      onChange={(_, val: PlaceStatus | null) => {
                        if (val) setStatus(val);
                      }}
                      aria-label="Place status"
                      sx={{
                        background: theme.glass.pillTrackBg,
                        backdropFilter: theme.glass.menuBackdrop,
                        WebkitBackdropFilter: theme.glass.menuBackdrop,
                        p: 0.45,
                        borderRadius: 999,
                        border: theme.glass.border,
                        boxShadow: theme.glass.subtleShadow,
                        '& .MuiToggleButton-root': {
                          border: '1px solid transparent',
                          borderRadius: '999px !important',
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '0.78rem',
                          gap: 0.55,
                          py: 0.65,
                          '& svg': { fontSize: 16 },
                        },
                      }}
                    >
                      {PLACE_STATUS_OPTIONS.map((opt) => {
                        const isSelected = status === opt.value;
                        return (
                          <ToggleButton
                            key={opt.value}
                            value={opt.value}
                            sx={{
                              color: isSelected ? `${opt.color} !important` : 'text.primary',
                              background: isSelected
                                ? `linear-gradient(180deg, ${alpha(opt.color, theme.palette.mode === 'light' ? 0.2 : 0.3)} 0%, ${alpha(opt.color, theme.palette.mode === 'light' ? 0.12 : 0.18)} 100%) !important`
                                : 'transparent',
                              borderColor: isSelected ? `${alpha(opt.color, 0.34)} !important` : 'transparent',
                              boxShadow: isSelected ? theme.glass.subtleShadow : 'none',
                              fontWeight: isSelected ? '700 !important' : 600,
                              '&:hover': {
                                background: isSelected
                                  ? `${alpha(opt.color, theme.palette.mode === 'light' ? 0.24 : 0.34)} !important`
                                  : undefined,
                              },
                            }}
                          >
                            {opt.icon}
                            {opt.label}
                          </ToggleButton>
                        );
                      })}
                    </ToggleButtonGroup>
                  </Box>
                )}
              </>
            )}

            {/* Expense Section */}
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
                sx={{ display: 'block', mb: 1 }}
              >
                {expenseRequired ? 'EXPENSE *' : 'EXPENSE (OPTIONAL)'}
              </Typography>
              <Stack direction="row" spacing={1.25}>
                <CurrencyField
                  value={expenseCurrency}
                  onChange={setExpenseCurrency}
                  extraCodes={Object.keys(tripExchangeRates ?? {})}
                  sx={{ width: { xs: 120, sm: 136 }, flexShrink: 0 }}
                />

                <TextField
                  label="Cost / Expense"
                  type="number"
                  placeholder="0.00"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  required={expenseRequired}
                  fullWidth
                  error={!expenseValid && trimmedExpense !== ''}
                  inputProps={{ min: 0, step: 'any', inputMode: 'decimal' }}
                  InputProps={{
                    endAdornment: isForeignExpense && parsedExpense > 0 && (
                      <InputAdornment position="end">
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          {hasConfiguredRate
                            ? `≈ ${formatCurrency(convertedExpense, tripCurrency)}`
                            : '1:1 (Set rate)'}
                        </Typography>
                      </InputAdornment>
                    ),
                  }}
                />
              </Stack>
              {parsedExpense > 0 && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mt: 0.75, px: 0.5 }}
                >
                  Syncs to Budget under <strong>{mergedExpenseMeta.label}</strong> expenses.
                </Typography>
              )}
            </Box>

            {/* Notes Field (always kept, Latitude & Longitude removed) */}
            <TextField
              label={
                category === 'flights' || category === 'transit'
                  ? 'Notes'
                  : 'Notes & Address'
              }
              placeholder={
                category === 'flights'
                  ? 'Baggage allowance, seat number, lounge access...'
                  : category === 'lodging'
                    ? 'Booking confirmation, room type, early check-in request...'
                    : category === 'transit'
                      ? 'Platform number, ticket reference, pickup point...'
                      : 'Booking confirmation, opening hours, must-try dishes...'
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              fullWidth
              multiline
              minRows={2}
              maxRows={4}
            />
          </Stack>
        </Box>

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={!isFormValid || submitting || resolvingPlace}
          sx={{ mt: 2, py: 1.4, flexShrink: 0 }}
        >
          {initialPlace ? 'Save Stop' : 'Add Stop'}
        </Button>
      </form>
    </SwipeableDrawer>
  );
};
