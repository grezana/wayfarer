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
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import type { Expense, Place } from '../../db';
import { ExpenseBadge } from './ExpenseBadge';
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
  const isLight = theme.palette.mode === 'light';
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

  const violetTone = isLight ? '#5B4B8A' : '#BFAFFF';

  return (
    <Card sx={{ borderRadius: '24px' }}>
      <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '14px',
                bgcolor: alpha(theme.palette.primary.main, isLight ? 0.12 : 0.18),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.24)}`,
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <HotelOutlinedIcon fontSize="small" />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                fontWeight={700}
                noWrap
                sx={{ lineHeight: 1.25, fontSize: '1.02rem' }}
              >
                {hotelName}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5, flexWrap: 'wrap' }}>
                {nights !== null && (
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`${nights} ${nights === 1 ? 'night' : 'nights'}`}
                    sx={{
                      height: 24,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      borderColor: alpha(violetTone, 0.55),
                      bgcolor: alpha(violetTone, isLight ? 0.06 : 0.14),
                      color: violetTone,
                    }}
                  />
                )}
                <ExpenseBadge expense={linkedExpense} />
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
              mt: 1.75,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 1.25,
            }}
          >
            <Box
              sx={{
                p: 1.5,
                borderRadius: '16px',
                background: theme.glass.wellBg,
                border: theme.glass.subtleBorder,
                boxShadow: theme.glass.subtleShadow,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', mb: 0.4 }}>
                <LoginIcon sx={{ fontSize: 13 }} />
                <Typography
                  variant="caption"
                  fontWeight={700}
                  sx={{ fontSize: '0.67rem', letterSpacing: '0.06em' }}
                >
                  CHECK-IN
                </Typography>
              </Box>
              <Typography
                variant="body2"
                fontWeight={700}
                noWrap
                sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.92rem' }}
              >
                {checkInDate ? formatShortDisplayDate(checkInDate) : 'Not set'}
              </Typography>
              {checkInTime && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ fontVariantNumeric: 'tabular-nums', mt: 0.15 }}
                >
                  {checkInTime}
                </Typography>
              )}
            </Box>

            <Box
              sx={{
                p: 1.5,
                borderRadius: '16px',
                background: theme.glass.wellBg,
                border: theme.glass.subtleBorder,
                boxShadow: theme.glass.subtleShadow,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', mb: 0.4 }}>
                <LogoutIcon sx={{ fontSize: 13 }} />
                <Typography
                  variant="caption"
                  fontWeight={700}
                  sx={{ fontSize: '0.67rem', letterSpacing: '0.06em' }}
                >
                  CHECK-OUT
                </Typography>
              </Box>
              <Typography
                variant="body2"
                fontWeight={700}
                noWrap
                sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.92rem' }}
              >
                {checkOutDate ? formatShortDisplayDate(checkOutDate) : 'Not set'}
              </Typography>
              {checkOutTime && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ fontVariantNumeric: 'tabular-nums', mt: 0.15 }}
                >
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
              mt: 1.5,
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
            sx: { borderRadius: '18px', minWidth: 190, maxHeight: 320 },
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
          <ListItemText>Remove lodging</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  );
};
