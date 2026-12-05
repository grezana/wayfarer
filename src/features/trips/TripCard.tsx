import React, { useState } from 'react';
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import type { Trip } from '../../db';
import {
  formatCurrency,
  getTripDurationDays,
  resolveCoverStyle,
} from './tripCovers';

function formatFromToDate(startDate: string, endDate: string): string {
  const cleanStart = startDate?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
  const cleanEnd = endDate?.replace(/\s*\([^)]*\)/g, '').trim() ?? '';
  if (!cleanStart || !cleanEnd) return '';

  const start = new Date(`${cleanStart}T00:00:00`);
  const end = new Date(`${cleanEnd}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${cleanStart} – ${cleanEnd}`.replace(/\s*\([^)]*\)/g, '').trim();
  }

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

  return `${startStr} – ${endStr}`.replace(/\s*\([^)]*\)/g, '').trim();
}

interface TripCardProps {
  trip: Trip;
  onSelect: (trip: Trip) => void;
  onEdit: (trip: Trip) => void;
  onDelete: (trip: Trip) => void;
}

export const TripCard: React.FC<TripCardProps> = ({
  trip,
  onSelect,
  onEdit,
  onDelete,
}) => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const days = getTripDurationDays(trip.startDate, trip.endDate);

  const handleOpenMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  return (
    <Card
      sx={{
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        borderRadius: '26px',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': {
          transform: 'translateY(-2px)',
        },
        '&:active': {
          transform: 'scale(0.988)',
        },
      }}
    >
      <CardActionArea
        onClick={() => onSelect(trip)}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
          height: '100%',
        }}
      >
        <Box
          sx={{
            height: 118,
            background: resolveCoverStyle(trip.cover),
            position: 'relative',
            px: 2.25,
            py: 1.75,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Chip
              size="small"
              label={`${days} ${days === 1 ? 'day' : 'days'}`}
              sx={{
                height: 26,
                bgcolor: 'rgba(0, 0, 0, 0.34)',
                color: '#FFFFFF',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                fontWeight: 700,
                fontSize: '0.75rem',
              }}
            />
          </Box>

          <Box sx={{ pr: 4 }}>
            <Typography
              variant="h6"
              noWrap
              sx={{
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: '1.18rem',
                letterSpacing: '-0.02em',
                textShadow: '0 2px 8px rgba(0,0,0,0.28)',
              }}
            >
              {trip.name}
            </Typography>
          </Box>
        </Box>

        <CardContent
          sx={{
            p: 2.25,
            pt: 1.85,
            '&:last-child': { pb: 2.25 },
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.85,
              color: 'text.secondary',
            }}
          >
            <PlaceOutlinedIcon sx={{ fontSize: 17, color: 'primary.main', flexShrink: 0 }} />
            <Typography variant="body2" fontWeight={500} noWrap>
              {trip.destination}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.25,
              mt: 1.5,
              pt: 1.25,
              borderTop: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                color: 'text.secondary',
                minWidth: 0,
              }}
            >
              <CalendarTodayOutlinedIcon sx={{ fontSize: 14, flexShrink: 0 }} />
              <Typography
                variant="caption"
                fontWeight={500}
                sx={{ fontVariantNumeric: 'tabular-nums', lineHeight: 1.3 }}
              >
                {formatFromToDate(trip.startDate, trip.endDate)}
              </Typography>
            </Box>

            <Chip
              size="small"
              variant="outlined"
              label={`Budget ${formatCurrency(trip.budget, trip.currency)}`}
              sx={{
                height: 26,
                flexShrink: 0,
                fontWeight: 700,
                fontSize: '0.73rem',
                fontVariantNumeric: 'tabular-nums',
                color: 'primary.main',
                borderColor: alpha(theme.palette.primary.main, isLight ? 0.52 : 0.65),
                bgcolor: alpha(theme.palette.primary.main, isLight ? 0.06 : 0.14),
              }}
            />
          </Box>
        </CardContent>
      </CardActionArea>

      <IconButton
        aria-label="Trip options"
        size="small"
        onClick={handleOpenMenu}
        sx={{
          position: 'absolute',
          top: 12,
          right: 12,
          width: 38,
          height: 38,
          minWidth: 38,
          minHeight: 38,
          borderRadius: '50%',
          bgcolor: 'rgba(0, 0, 0, 0.34)',
          color: '#FFFFFF',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          '&:hover': {
            bgcolor: 'rgba(0, 0, 0, 0.52)',
          },
        }}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleCloseMenu}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: '18px',
              minWidth: 164,
              mt: 0.5,
            },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            handleCloseMenu();
            onEdit(trip);
          }}
        >
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit trip</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleCloseMenu();
            onDelete(trip);
          }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon sx={{ color: 'error.main' }}>
            <DeleteOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  );
};
