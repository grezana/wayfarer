import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import FlightIcon from '@mui/icons-material/Flight';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import FlightLandIcon from '@mui/icons-material/FlightLand';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CloseIcon from '@mui/icons-material/Close';
import type { Expense, Place } from '../../db';
import { formatCurrency } from '../trips/tripCovers';
import { ExpenseBadge } from './ExpenseBadge';
import {
  computeFlightDuration,
  formatShortDisplayDate,
  formatTime12h,
  getAirlineMonogram,
  getDateForTripDay,
  getISODateForTripDay,
} from './placeCategories';

interface FlightCardProps {
  place: Place;
  linkedExpense?: Expense;
  totalDays: number;
  tripStartDate: string;
  onEdit: (place: Place) => void;
  onMoveToDay: (place: Place, targetDay: number) => void;
  onDelete: (place: Place) => void;
}

const DIRECTION_LABEL: Record<string, string> = {
  departure: 'Departure Flight',
  arrival: 'Arrival Flight',
  connecting: 'Connecting Flight',
};

export const FlightCard: React.FC<FlightCardProps> = ({
  place,
  linkedExpense,
  totalDays,
  tripStartDate,
  onEdit,
  onMoveToDay,
  onDelete,
}) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const flight = place.flightDetails;
  const airline = flight?.airline || place.name;
  const flightNumber = flight?.flightNumber || '';
  const from = flight?.from || '---';
  const to = flight?.to || '---';
  const depTime = formatTime12h(flight?.departureTime || place.time);
  const arrTime = formatTime12h(flight?.arrivalTime);
  const duration = computeFlightDuration(
    flight?.departureTime || place.time,
    flight?.arrivalTime
  );
  const monogram = getAirlineMonogram(airline, flightNumber);

  const dateLabel =
    place.day === 0
      ? 'Saved Idea'
      : formatShortDisplayDate(getISODateForTripDay(tripStartDate, place.day));

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );

  const quickTags = [
    flight?.terminal ? `Terminal ${flight.terminal}` : null,
    flight?.gate ? `Gate ${flight.gate}` : null,
    flight?.pnr ? `PNR ${flight.pnr}` : null,
  ].filter(Boolean);

  return (
    <>
      <Card
        sx={{
          borderRadius: '24px',
        }}
      >
        <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
          {/* Top row: Airline badge + name + date chip + menu */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              mb: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  bgcolor: '#0277BD',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  letterSpacing: '0.02em',
                  flexShrink: 0,
                }}
              >
                {monogram}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ lineHeight: 1.2 }}>
                  {airline}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap display="block">
                  {flight?.direction ? DIRECTION_LABEL[flight.direction] : 'Flight'}
                  {flight?.bookingCode ? ` · ${flight.bookingCode}` : ''}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
              <Chip
                size="small"
                label={dateLabel}
                sx={{
                  height: 26,
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  background: theme.glass.wellBg,
                  border: theme.glass.subtleBorder,
                  boxShadow: theme.glass.subtleShadow,
                  color: 'text.secondary',
                }}
              />
              <IconButton
                size="small"
                aria-label="Flight options"
                onClick={(e) => {
                  e.stopPropagation();
                  setAnchorEl(e.currentTarget);
                }}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          {/* Middle route row: FROM -> flight track -> TO */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
              alignItems: 'center',
              gap: { xs: 1, sm: 1.5 },
              mb: 2,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h5"
                fontWeight={800}
                noWrap
                sx={{
                  fontSize: { xs: '1.25rem', sm: '1.5rem' },
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                }}
              >
                {from}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  mt: 0.5,
                  color: 'text.secondary',
                }}
              >
                <FlightTakeoffIcon sx={{ fontSize: 15 }} />
                <Typography variant="caption" fontWeight={600} noWrap>
                  {depTime || '--:--'}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                minWidth: { xs: 74, sm: 92 },
                px: 0.5,
              }}
            >
              <Typography variant="caption" fontWeight={700} color="text.secondary">
                {flightNumber || 'FLIGHT'}
              </Typography>
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  my: 0.35,
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    borderTop: '1.5px dashed',
                    borderColor: 'divider',
                  }}
                />
                <Box
                  sx={{
                    position: 'relative',
                    px: 0.75,
                    py: 0.25,
                    borderRadius: 999,
                    background: theme.glass.wellBg,
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: theme.glass.subtleBorder,
                    boxShadow: theme.glass.subtleShadow,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <FlightIcon
                    sx={{
                      fontSize: 18,
                      color: 'text.secondary',
                      transform: 'rotate(90deg)',
                    }}
                  />
                </Box>
              </Box>
              {duration && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, color: 'text.secondary' }}>
                  <AccessTimeIcon sx={{ fontSize: 13 }} />
                  <Typography variant="caption" fontWeight={600}>
                    {duration}
                  </Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ minWidth: 0, textAlign: 'right' }}>
              <Typography
                variant="h5"
                fontWeight={800}
                noWrap
                sx={{
                  fontSize: { xs: '1.25rem', sm: '1.5rem' },
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                }}
              >
                {to}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 0.5,
                  mt: 0.5,
                  color: 'text.secondary',
                }}
              >
                <FlightLandIcon sx={{ fontSize: 15 }} />
                <Typography variant="caption" fontWeight={600} noWrap>
                  {arrTime || '--:--'}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Dashed divider */}
          <Divider sx={{ borderStyle: 'dashed', mb: 1.75 }} />

          {/* Bottom row: Expense + metadata left, View details pill right */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.65, minWidth: 0 }}>
              <ExpenseBadge expense={linkedExpense} />
              <Typography variant="caption" color="text.secondary" noWrap display="block">
                {quickTags.length > 0
                  ? quickTags.join(' · ')
                  : flightNumber
                    ? `${airline} · ${flightNumber}`
                    : airline}
              </Typography>
            </Box>

            <Button
              variant="contained"
              size="small"
              onClick={() => setDetailsOpen(true)}
              sx={{
                borderRadius: 999,
                px: 2.25,
                py: 0.85,
                flexShrink: 0,
                bgcolor:
                  theme.palette.mode === 'light' ? '#161D1D' : theme.palette.primary.main,
                color:
                  theme.palette.mode === 'light' ? '#FFFFFF' : theme.palette.primary.contrastText,
                '&:hover': {
                  bgcolor:
                    theme.palette.mode === 'light'
                      ? '#2C3535'
                      : theme.palette.primary.dark,
                },
              }}
            >
              View details
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Overflow Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            sx: { borderRadius: '16px', minWidth: 190, maxHeight: 320 },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            onEdit(place);
          }}
        >
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit flight</ListItemText>
        </MenuItem>

        <Divider sx={{ my: 0.5 }} />
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={700}
          sx={{ px: 1.5, py: 0.4, display: 'block', letterSpacing: '0.06em' }}
        >
          MOVE TO DAY
        </Typography>

        {dayOptions.map((targetDay) => (
          <MenuItem
            key={targetDay}
            onClick={() => {
              setAnchorEl(null);
              onMoveToDay(place, targetDay);
            }}
          >
            <ListItemIcon>
              <DriveFileMoveIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary={targetDay === 0 ? 'Saved Ideas' : `Day ${targetDay}`}
              secondary={
                targetDay === 0
                  ? 'Unscheduled'
                  : getDateForTripDay(tripStartDate, targetDay)
              }
            />
          </MenuItem>
        ))}

        <Divider />
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            onDelete(place);
          }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon sx={{ color: 'error.main' }}>
            <DeleteOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Remove flight</ListItemText>
        </MenuItem>
      </Menu>

      {/* Flight Details Modal */}
      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: { borderRadius: '26px' },
        }}
      >
        <DialogTitle
          component="div"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                bgcolor: '#0277BD',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.8rem',
              }}
            >
              {monogram}
            </Box>
            <Box>
              <Typography variant="h6" component="h2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                {airline}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {flightNumber} · {dateLabel}
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => setDetailsOpen(false)} aria-label="Close">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <Box
              sx={{
                p: 1.75,
                borderRadius: '18px',
                background: theme.glass.wellBg,
                border: theme.glass.subtleBorder,
                boxShadow: theme.glass.subtleShadow,
                display: 'grid',
                gridTemplateColumns: '1fr auto 1fr',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  {from}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Departs {depTime || '--:--'}
                </Typography>
              </Box>

              <Box sx={{ textAlign: 'center', px: 1 }}>
                <FlightIcon
                  sx={{ color: 'primary.main', transform: 'rotate(90deg)', fontSize: 20 }}
                />
                {duration && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    {duration}
                  </Typography>
                )}
              </Box>

              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="h6" fontWeight={800}>
                  {to}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Arrives {arrTime || '--:--'}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 1.25,
              }}
            >
              {[
                {
                  label: 'EXPENSE',
                  value:
                    linkedExpense && linkedExpense.amount > 0
                      ? formatCurrency(linkedExpense.amount, linkedExpense.currency)
                      : 'Not set',
                },
                {
                  label: 'DIRECTION',
                  value: flight?.direction ? DIRECTION_LABEL[flight.direction] : 'Flight',
                },
                { label: 'PNR NUMBER', value: flight?.pnr || '—' },
                { label: 'BOOKING CODE', value: flight?.bookingCode || '—' },
                { label: 'TERMINAL', value: flight?.terminal || '—' },
                { label: 'GATE', value: flight?.gate || '—' },
              ].map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    p: 1.5,
                    borderRadius: '16px',
                    background: theme.glass.wellBg,
                    border: theme.glass.subtleBorder,
                    boxShadow: theme.glass.subtleShadow,
                  }}
                >
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={700}
                    display="block"
                  >
                    {item.label}
                  </Typography>
                  <Typography variant="body2" fontWeight={700} noWrap>
                    {item.value}
                  </Typography>
                </Box>
              ))}
            </Box>

            {place.notes && (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: '16px',
                  background: theme.glass.wellBg,
                  border: theme.glass.subtleBorder,
                  boxShadow: theme.glass.subtleShadow,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                  display="block"
                  gutterBottom
                >
                  NOTES
                </Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                  {place.notes}
                </Typography>
              </Box>
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            variant="outlined"
            onClick={() => {
              setDetailsOpen(false);
              onEdit(place);
            }}
          >
            Edit Flight
          </Button>
          <Button variant="contained" onClick={() => setDetailsOpen(false)}>
            Done
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
