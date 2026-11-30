import React, { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import PlaceIcon from '@mui/icons-material/Place';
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
  TransitDetails,
} from '../../db';
import { CURRENCIES, formatCurrency } from '../trips/tripCovers';
import {
  convertToTripCurrency,
  getExpenseCategoryMeta,
} from '../expenses/expenseCategories';
import {
  PLACE_CATEGORIES,
  getDateForTripDay,
  getISODateForTripDay,
  mapPlaceCategoryToExpenseCategory,
} from './placeCategories';

interface NominatimResult {
  place_id: number;
  display_name: string;
  name?: string;
  lat: string;
  lon: string;
  type?: string;
}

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
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [category, setCategory] = useState<PlaceCategory>('sightseeing');
  const [day, setDay] = useState<number>(defaultDay);
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');

  // Standard place search & silent coordinates
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);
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
    setSearchResults([]);

    if (initialPlace) {
      setCategory(initialPlace.category);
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

  const supportsOsmAutocomplete =
    category !== 'flights' && category !== 'transit';

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (
      !open ||
      !supportsOsmAutocomplete ||
      trimmed.length < 3 ||
      trimmed === initialPlace?.name ||
      trimmed === initialPlace?.lodgingDetails?.hotelName
    ) {
      setSearchResults([]);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const queryWithContext =
          destinationHint && !trimmed.toLowerCase().includes(destinationHint.toLowerCase())
            ? `${trimmed}, ${destinationHint}`
            : trimmed;

        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          queryWithContext
        )}&limit=6&addressdetails=1`;

        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
          },
        });
        if (!res.ok) throw new Error('Search failed');
        const data: NominatimResult[] = await res.json();
        setSearchResults(data);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchResults([]);
        }
      } finally {
        setSearching(false);
      }
    }, 420);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    searchQuery,
    open,
    supportsOsmAutocomplete,
    destinationHint,
    initialPlace?.name,
    initialPlace?.lodgingDetails?.hotelName,
  ]);

  const trimmedExpense = expenseAmount.trim();
  const parsedExpense = trimmedExpense === '' ? 0 : Number(trimmedExpense);
  const expenseRequired = category === 'flights';
  const expenseValid = expenseRequired
    ? Number.isFinite(parsedExpense) && parsedExpense > 0
    : trimmedExpense === '' || (Number.isFinite(parsedExpense) && parsedExpense >= 0);

  const isForeignExpense = expenseCurrency !== tripCurrency;
  const hasConfiguredRate = Boolean(tripExchangeRates?.[expenseCurrency]);
  const convertedExpense =
    parsedExpense > 0
      ? convertToTripCurrency(parsedExpense, expenseCurrency, {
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

  const handleSelectNominatim = (option: string | NominatimResult | null) => {
    if (!option) return;
    if (typeof option === 'string') {
      if (category === 'lodging') {
        setHotelName(option);
      } else {
        setName(option);
      }
      return;
    }
    const shortName = option.name?.trim() || option.display_name.split(',')[0].trim();
    if (category === 'lodging') {
      setHotelName(shortName);
    } else {
      setName(shortName);
    }
    setLat(Number(option.lat) || 0);
    setLng(Number(option.lon) || 0);
    if (!notes && option.display_name !== shortName) {
      setNotes(option.display_name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || submitting) return;

    setSubmitting(true);
    try {
      const expensePayload: PlaceExpenseInput | null =
        parsedExpense > 0
          ? { amount: parsedExpense, currency: expenseCurrency }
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
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={isMobile}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 4,
          bgcolor: 'background.default',
        },
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', height: '100%' }}
      >
        <DialogTitle
          component="div"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pt: isMobile ? 'calc(16px + env(safe-area-inset-top))' : 2.5,
            pb: 1.5,
          }}
        >
          <Typography variant="h6" component="h2" fontWeight={700}>
            {initialPlace ? 'Edit Stop' : 'Add Place to Itinerary'}
          </Typography>
          <IconButton onClick={onClose} edge="end" aria-label="Close">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 1 }}>
          <Stack spacing={2.25} sx={{ mt: 0.5 }}>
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
                      bgcolor: 'background.paper',
                      p: 0.4,
                      borderRadius: 999,
                      border: 1,
                      borderColor: 'divider',
                      '& .MuiToggleButton-root': {
                        border: 'none',
                        borderRadius: '999px !important',
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '0.78rem',
                        gap: 0.5,
                        py: 0.65,
                        '&.Mui-selected': {
                          bgcolor: 'primary.main',
                          color: 'primary.contrastText',
                          '&:hover': { bgcolor: 'primary.main' },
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

                <Stack direction="row" spacing={1.5}>
                  <TextField
                    label="Airline"
                    placeholder="e.g., Emirates, SQ"
                    value={airline}
                    onChange={(e) => setAirline(e.target.value)}
                    required
                    fullWidth
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                  <TextField
                    label="Flight Number"
                    placeholder="e.g., EK 801"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    required
                    sx={{ minWidth: 145 }}
                    InputProps={{ sx: { borderRadius: 3 } }}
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
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                  <TextField
                    label="To"
                    placeholder="e.g., JED or DAD"
                    value={flightTo}
                    onChange={(e) => setFlightTo(e.target.value)}
                    required
                    fullWidth
                    InputProps={{ sx: { borderRadius: 3 } }}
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
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                  <TextField
                    label="Arrival Time"
                    type="time"
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                </Stack>

                <TextField
                  select
                  label="Itinerary Day"
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                  fullWidth
                  InputProps={{ sx: { borderRadius: 3 } }}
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
                        InputProps={{ sx: { borderRadius: 3 } }}
                      />
                      <TextField
                        label="Booking Code"
                        placeholder="e.g., Business / Ref"
                        value={bookingCode}
                        onChange={(e) => setBookingCode(e.target.value)}
                        fullWidth
                        InputProps={{ sx: { borderRadius: 3 } }}
                      />
                    </Stack>
                    <Stack direction="row" spacing={1.5}>
                      <TextField
                        label="Terminal"
                        placeholder="e.g., T3"
                        value={terminal}
                        onChange={(e) => setTerminal(e.target.value)}
                        fullWidth
                        InputProps={{ sx: { borderRadius: 3 } }}
                      />
                      <TextField
                        label="Gate"
                        placeholder="e.g., B12"
                        value={gate}
                        onChange={(e) => setGate(e.target.value)}
                        fullWidth
                        InputProps={{ sx: { borderRadius: 3 } }}
                      />
                    </Stack>
                  </Stack>
                </Box>
              </>
            )}

            {category === 'lodging' && (
              <>
                <Autocomplete
                  freeSolo
                  options={searchResults}
                  loading={searching}
                  filterOptions={(x) => x}
                  getOptionLabel={(opt) =>
                    typeof opt === 'string' ? opt : opt.display_name
                  }
                  inputValue={searchQuery}
                  onInputChange={(_, newValue) => {
                    setSearchQuery(newValue);
                    setHotelName(newValue);
                  }}
                  onChange={(_, value) => handleSelectNominatim(value)}
                  renderOption={(props, option) => {
                    const { key, ...rest } = props;
                    return (
                      <Box
                        component="li"
                        key={option.place_id}
                        {...rest}
                        sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, py: 1 }}
                      >
                        <PlaceIcon
                          sx={{ color: 'primary.main', fontSize: 20, mt: 0.3, flexShrink: 0 }}
                        />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {option.name || option.display_name.split(',')[0]}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {option.display_name}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Hotel / Stay"
                      placeholder="e.g., Hyatt Regency, Marriott, Airbnb..."
                      required
                      InputProps={{
                        ...params.InputProps,
                        sx: { borderRadius: 3 },
                        startAdornment: (
                          <SearchIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
                        ),
                        endAdornment: (
                          <>
                            {searching ? <CircularProgress color="primary" size={18} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />

                <TextField
                  select
                  label="Itinerary Day"
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                  fullWidth
                  InputProps={{ sx: { borderRadius: 3 } }}
                >
                  <MenuItem value={0}>Saved Ideas (Unscheduled)</MenuItem>
                  {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => (
                    <MenuItem key={d} value={d}>
                      Day {d} · {getDateForTripDay(tripStartDate, d)}
                    </MenuItem>
                  ))}
                </TextField>

                <Stack direction="row" spacing={1.5}>
                  <TextField
                    label="Check-in Date"
                    type="date"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                  <TextField
                    label="Check-in Time"
                    type="time"
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    sx={{ minWidth: 145 }}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                </Stack>

                <Stack direction="row" spacing={1.5}>
                  <TextField
                    label="Check-out Date"
                    type="date"
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                  <TextField
                    label="Check-out Time"
                    type="time"
                    value={checkOutTime}
                    onChange={(e) => setCheckOutTime(e.target.value)}
                    sx={{ minWidth: 145 }}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                </Stack>
              </>
            )}

            {category === 'transit' && (
              <>
                <Stack direction="row" spacing={1.5}>
                  <TextField
                    label="From"
                    placeholder="e.g., Da Nang Airport"
                    value={transitFrom}
                    onChange={(e) => setTransitFrom(e.target.value)}
                    required
                    fullWidth
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                  <TextField
                    label="To"
                    placeholder="e.g., Hoi An Old Town"
                    value={transitTo}
                    onChange={(e) => setTransitTo(e.target.value)}
                    required
                    fullWidth
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                </Stack>

                <TextField
                  label="Transit Type / Line (Optional)"
                  placeholder="e.g., Grab Car, Shinkansen, Metro, Ferry"
                  value={transitMode}
                  onChange={(e) => setTransitMode(e.target.value)}
                  fullWidth
                  InputProps={{ sx: { borderRadius: 3 } }}
                />

                <Stack direction="row" spacing={1.5}>
                  <TextField
                    select
                    label="Day"
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                    fullWidth
                    InputProps={{ sx: { borderRadius: 3 } }}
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
                    sx={{ minWidth: 145 }}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                </Stack>
              </>
            )}

            {category !== 'flights' && category !== 'lodging' && category !== 'transit' && (
              <>
                <Autocomplete
                  freeSolo
                  options={searchResults}
                  loading={searching}
                  filterOptions={(x) => x}
                  getOptionLabel={(opt) =>
                    typeof opt === 'string' ? opt : opt.display_name
                  }
                  inputValue={searchQuery}
                  onInputChange={(_, newValue) => {
                    setSearchQuery(newValue);
                    setName(newValue);
                  }}
                  onChange={(_, value) => handleSelectNominatim(value)}
                  renderOption={(props, option) => {
                    const { key, ...rest } = props;
                    return (
                      <Box
                        component="li"
                        key={option.place_id}
                        {...rest}
                        sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, py: 1 }}
                      >
                        <PlaceIcon
                          sx={{ color: 'primary.main', fontSize: 20, mt: 0.3, flexShrink: 0 }}
                        />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {option.name || option.display_name.split(',')[0]}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {option.display_name}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Search place (OpenStreetMap)"
                      placeholder="e.g., Fushimi Inari Taisha, Café, Museum..."
                      required
                      InputProps={{
                        ...params.InputProps,
                        sx: { borderRadius: 3 },
                        startAdornment: (
                          <SearchIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
                        ),
                        endAdornment: (
                          <>
                            {searching ? <CircularProgress color="primary" size={18} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />

                <Stack direction="row" spacing={1.5}>
                  <TextField
                    select
                    label="Day"
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                    fullWidth
                    InputProps={{ sx: { borderRadius: 3 } }}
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
                    sx={{ minWidth: 145 }}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{ sx: { borderRadius: 3 } }}
                  />
                </Stack>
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
                <TextField
                  select
                  label="Currency"
                  value={expenseCurrency}
                  onChange={(e) => setExpenseCurrency(e.target.value)}
                  sx={{ minWidth: 110 }}
                  InputProps={{ sx: { borderRadius: 3 } }}
                >
                  {CURRENCIES.map((c) => (
                    <MenuItem key={c.code} value={c.code}>
                      {c.code}
                    </MenuItem>
                  ))}
                </TextField>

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
                    sx: { borderRadius: 3 },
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
              InputProps={{ sx: { borderRadius: 3 } }}
            />
          </Stack>
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            pt: 1.5,
            pb: isMobile ? 'calc(16px + env(safe-area-inset-bottom))' : 2.5,
            gap: 1,
          }}
        >
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={!isFormValid || submitting}>
            {initialPlace ? 'Save Stop' : 'Add Stop'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
