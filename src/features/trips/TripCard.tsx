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

const COVER_AMBIENT_MAP: Record<string, { primary: string; secondary: string }> = {
  'teal-lagoon': { primary: '#009E9A', secondary: '#0A3B52' },
  'sunset-coral': { primary: '#C9302C', secondary: '#142B44' },
  'alpine-fjord': { primary: '#0284C7', secondary: '#1C2E52' },
  'bamboo-grove': { primary: '#2E8B4E', secondary: '#103438' },
  'amber-dunes': { primary: '#C96E08', secondary: '#2E1E36' },
  'twilight-plum': { primary: '#7C5CE0', secondary: '#142648' },
};

function resolveAmbientPalette(cover?: string): {
  primary: string;
  secondary: string;
  imageUrl: string | null;
} {
  if (cover && COVER_AMBIENT_MAP[cover]) {
    return { ...COVER_AMBIENT_MAP[cover], imageUrl: null };
  }
  if (cover && !cover.startsWith('linear-gradient')) {
    return { primary: '#0284C7', secondary: '#1C2E52', imageUrl: cover };
  }
  return { ...COVER_AMBIENT_MAP['teal-lagoon'], imageUrl: null };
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
  const ambient = resolveAmbientPalette(trip.cover);
  const accentGlowColor = theme.palette.primary.main;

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
        borderRadius: '28px',
        display: 'flex',
        flexDirection: 'column',
        background: isLight
          ? [
              `radial-gradient(88% 92% at 16% 12%, ${alpha(ambient.primary, 0.28)} 0%, ${alpha(ambient.primary, 0.08)} 48%, transparent 78%)`,
              `radial-gradient(80% 85% at 90% 24%, ${alpha(ambient.secondary, 0.14)} 0%, transparent 72%)`,
              'linear-gradient(155deg, rgba(255, 255, 255, 0.86) 0%, rgba(245, 249, 255, 0.72) 100%)',
            ].join(', ')
          : [
              `radial-gradient(88% 95% at 16% 14%, ${alpha(ambient.primary, 0.54)} 0%, ${alpha(ambient.primary, 0.16)} 46%, transparent 78%)`,
              `radial-gradient(82% 88% at 92% 24%, ${alpha(ambient.secondary, 0.56)} 0%, transparent 74%)`,
              'linear-gradient(155deg, rgba(20, 26, 38, 0.80) 0%, rgba(10, 15, 24, 0.90) 100%)',
            ].join(', '),
        backdropFilter: 'blur(30px) saturate(190%)',
        WebkitBackdropFilter: 'blur(30px) saturate(190%)',
        border: isLight
          ? '1px solid rgba(255, 255, 255, 0.92)'
          : '1px solid rgba(255, 255, 255, 0.24)',
        boxShadow: isLight
          ? `0 16px 38px rgba(15, 23, 42, 0.09), inset 0 1.5px 0 rgba(255, 255, 255, 0.96), inset 0 -1px 0 rgba(15, 23, 42, 0.05)`
          : `0 18px 42px rgba(0, 0, 0, 0.55), inset 0 1.5px 0 rgba(255, 255, 255, 0.42), inset 0 -1px 0 rgba(255, 255, 255, 0.16)`,
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          padding: '1px',
          background: isLight
            ? 'linear-gradient(145deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.8) 100%)'
            : 'linear-gradient(145deg, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.34) 100%)',
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          pointerEvents: 'none',
          zIndex: 2,
        },
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: isLight
            ? `0 20px 44px rgba(15, 23, 42, 0.13), inset 0 1.5px 0 rgba(255, 255, 255, 0.98)`
            : `0 22px 48px rgba(0, 0, 0, 0.65), inset 0 1.5px 0 rgba(255, 255, 255, 0.52), inset 0 -1px 0 rgba(255, 255, 255, 0.20)`,
        },
        '&:active': {
          transform: 'scale(0.988)',
        },
      }}
    >
      {ambient.imageUrl && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url("${ambient.imageUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: isLight ? 0.22 : 0.34,
            maskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0.08) 100%)',
            WebkitMaskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0.08) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      <CardActionArea
        onClick={() => onSelect(trip)}
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          height: '100%',
        }}
      >
        <CardContent
          sx={{
            p: { xs: 2.25, sm: 2.5 },
            '&:last-child': { pb: { xs: 2.25, sm: 2.5 } },
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          {/* Top badge row (leaves space on right for floating 3-dots glass orb) */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 6 }}>
            <Chip
              size="small"
              label={`${days} ${days === 1 ? 'day' : 'days'}`}
              sx={{
                height: 28,
                px: 0.4,
                background: `linear-gradient(180deg, ${alpha(
                  ambient.primary,
                  isLight ? 0.88 : 0.72
                )} 0%, ${alpha(ambient.primary, isLight ? 0.72 : 0.48)} 100%)`,
                color: '#FFFFFF',
                backdropFilter: 'blur(16px) saturate(180%)',
                WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                border: '1px solid rgba(255, 255, 255, 0.38)',
                boxShadow: `0 4px 16px ${alpha(ambient.primary, 0.45)}, inset 0 1.5px 0 rgba(255, 255, 255, 0.55)`,
                fontWeight: 700,
                fontSize: '0.77rem',
              }}
            />
          </Box>

          {/* Title & Destination smoothly flowing inside the unified gradient */}
          <Box sx={{ mt: 2.5, mb: 1.75 }}>
            <Typography
              variant="h6"
              noWrap
              sx={{
                color: isLight ? 'text.primary' : '#FFFFFF',
                fontWeight: 800,
                fontSize: '1.26rem',
                letterSpacing: '-0.02em',
                lineHeight: 1.25,
                textShadow: isLight ? 'none' : '0 2px 12px rgba(0,0,0,0.38)',
              }}
            >
              {trip.name}
            </Typography>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.9,
                mt: 1.15,
                color: isLight ? 'text.secondary' : 'rgba(255, 255, 255, 0.82)',
              }}
            >
              <PlaceOutlinedIcon
                sx={{
                  fontSize: 18,
                  color: accentGlowColor,
                  flexShrink: 0,
                  filter: `drop-shadow(0 0 6px ${alpha(accentGlowColor, 0.6)})`,
                }}
              />
              <Typography variant="body2" fontWeight={500} noWrap sx={{ fontSize: '0.9rem' }}>
                {trip.destination}
              </Typography>
            </Box>
          </Box>

          {/* Subtle gradient hairline + Date & Glowing Budget Pill */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              pt: 1.5,
              borderTop: `1px solid ${
                isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.12)'
              }`,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.6,
                color: isLight ? 'text.secondary' : 'rgba(255, 255, 255, 0.74)',
                flex: '1 1 auto',
                minWidth: 0,
              }}
            >
              <CalendarTodayOutlinedIcon sx={{ fontSize: 14, flexShrink: 0 }} />
              <Typography
                variant="caption"
                fontWeight={500}
                noWrap
                sx={{
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1.3,
                  fontSize: { xs: '0.74rem', sm: '0.78rem' },
                }}
              >
                {formatFromToDate(trip.startDate, trip.endDate)}
              </Typography>
            </Box>

            <Chip
              size="small"
              variant="outlined"
              label={formatCurrency(trip.budget, trip.currency)}
              sx={{
                height: 27,
                px: 0.25,
                flexShrink: 0,
                fontWeight: 700,
                fontSize: '0.74rem',
                fontVariantNumeric: 'tabular-nums',
                color: isLight ? 'primary.main' : '#F3EEFF',
                borderColor: alpha(accentGlowColor, isLight ? 0.55 : 0.72),
                background: isLight
                  ? `linear-gradient(180deg, ${alpha(accentGlowColor, 0.12)} 0%, ${alpha(accentGlowColor, 0.05)} 100%)`
                  : `linear-gradient(180deg, ${alpha(accentGlowColor, 0.22)} 0%, ${alpha(accentGlowColor, 0.10)} 100%)`,
                boxShadow: isLight
                  ? `0 0 14px ${alpha(accentGlowColor, 0.16)}, inset 0 1px 0 rgba(255, 255, 255, 0.85)`
                  : `0 0 18px ${alpha(accentGlowColor, 0.38)}, inset 0 1px 0 rgba(255, 255, 255, 0.42)`,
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
          top: 16,
          right: 16,
          zIndex: 3,
          width: 40,
          height: 40,
          minWidth: 40,
          minHeight: 40,
          borderRadius: '50%',
          background: isLight
            ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.48) 100%)'
            : 'linear-gradient(145deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.06) 100%)',
          color: isLight ? 'text.primary' : '#FFFFFF',
          backdropFilter: 'blur(20px) saturate(185%)',
          WebkitBackdropFilter: 'blur(20px) saturate(185%)',
          border: isLight
            ? '1px solid rgba(255, 255, 255, 0.92)'
            : '1px solid rgba(255, 255, 255, 0.28)',
          boxShadow: isLight
            ? 'inset 0 1.5px 0 rgba(255, 255, 255, 0.96), 0 4px 14px rgba(15, 23, 42, 0.08)'
            : 'inset 0 1.5px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.14), 0 6px 18px rgba(0, 0, 0, 0.28)',
          '&:hover': {
            background: isLight
              ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.68) 100%)'
              : 'linear-gradient(145deg, rgba(255, 255, 255, 0.30) 0%, rgba(255, 255, 255, 0.12) 100%)',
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
