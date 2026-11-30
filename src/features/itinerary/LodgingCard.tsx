import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import HotelIcon from '@mui/icons-material/Hotel';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import type { Expense, Place } from '../../db';
import { formatCurrency } from '../trips/tripCovers';
import {
  computeNights,
  formatShortDisplayDate,
  formatTime12h,
  getDateForTripDay,
} from './placeCategories';

interface LodgingCardProps {
  place: Place;
  linkedExpense?: Expense;
  totalDays: number;
  tripStartDate: string;
  onEdit: (place: Place) => void;
  onMoveToDay: (place: Place, targetDay: number) => void;
  onDelete: (place: Place) => void;
}

export const LodgingCard: React.FC<LodgingCardProps> = ({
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

  const lodging = place.lodgingDetails;
  const hotelName = lodging?.hotelName || place.name;
  const checkInDate = lodging?.checkInDate;
  const checkInTime = formatTime12h(lodging?.checkInTime || place.time);
  const checkOutDate = lodging?.checkOutDate;
  const checkOutTime = formatTime12h(lodging?.checkOutTime);
  const nights = computeNights(checkInDate, checkOutDate);

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );

  return (
    <Card sx={{ borderRadius: '20px', border: `1px solid ${theme.palette.divider}` }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '12px',
                bgcolor: alpha('#5B4B8A', 0.16),
                color: theme.palette.mode === 'dark' ? '#C7B8F5' : '#5B4B8A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <HotelIcon fontSize="small" />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={700} noWrap sx={{ lineHeight: 1.25 }}>
                {hotelName}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.35, flexWrap: 'wrap' }}>
                {nights !== null && (
                  <Chip
                    size="small"
                    label={`${nights} ${nights === 1 ? 'night' : 'nights'}`}
                    sx={{
                      height: 22,
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      bgcolor: alpha('#5B4B8A', 0.14),
                      color: theme.palette.mode === 'dark' ? '#D6CAFA' : '#5B4B8A',
                    }}
                  />
                )}
                {linkedExpense && linkedExpense.amount > 0 && (
                  <Chip
                    size="small"
                    icon={<PaymentsOutlinedIcon sx={{ fontSize: 14 }} />}
                    label={formatCurrency(linkedExpense.amount, linkedExpense.currency)}
                    variant="outlined"
                    sx={{
                      height: 22,
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      color: 'primary.main',
                      borderColor: 'primary.main',
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>

          <IconButton
            size="small"
            aria-label="Lodging options"
            onClick={(e) => {
              e.stopPropagation();
              setAnchorEl(e.currentTarget);
            }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>

        {(checkInDate || checkOutDate || checkInTime || checkOutTime) && (
          <Box
            sx={{
              mt: 1.5,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 1,
            }}
          >
            <Box
              sx={{
                p: 1.5,
                borderRadius: '14px',
                bgcolor: 'background.default',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', mb: 0.25 }}>
                <LoginIcon sx={{ fontSize: 14 }} />
                <Typography variant="caption" fontWeight={700}>
                  CHECK-IN
                </Typography>
              </Box>
              <Typography variant="body2" fontWeight={700} noWrap>
                {checkInDate ? formatShortDisplayDate(checkInDate) : 'Not set'}
              </Typography>
              {checkInTime && (
                <Typography variant="caption" color="text.secondary" display="block">
                  {checkInTime}
                </Typography>
              )}
            </Box>

            <Box
              sx={{
                p: 1.5,
                borderRadius: '14px',
                bgcolor: 'background.default',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', mb: 0.25 }}>
                <LogoutIcon sx={{ fontSize: 14 }} />
                <Typography variant="caption" fontWeight={700}>
                  CHECK-OUT
                </Typography>
              </Box>
              <Typography variant="body2" fontWeight={700} noWrap>
                {checkOutDate ? formatShortDisplayDate(checkOutDate) : 'Not set'}
              </Typography>
              {checkOutTime && (
                <Typography variant="caption" color="text.secondary" display="block">
                  {checkOutTime}
                </Typography>
              )}
            </Box>
          </Box>
        )}

        {place.notes && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 1.25,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {place.notes}
          </Typography>
        )}
      </CardContent>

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
          <ListItemText>Edit lodging</ListItemText>
        </MenuItem>

        <Divider />
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={700}
          sx={{ px: 2, py: 0.5, display: 'block' }}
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
          <ListItemText>Remove lodging</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  );
};
