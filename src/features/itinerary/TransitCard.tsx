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
import DirectionsTransitIcon from '@mui/icons-material/DirectionsTransit';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import type { Expense, Place } from '../../db';
import { ExpenseBadge } from './ExpenseBadge';
import { formatTime12h, getDateForTripDay } from './placeCategories';

interface TransitCardProps {
  place: Place;
  linkedExpense?: Expense;
  totalDays: number;
  tripStartDate: string;
  onEdit: (place: Place) => void;
  onMoveToDay: (place: Place, targetDay: number) => void;
  onDelete: (place: Place) => void;
}

export const TransitCard: React.FC<TransitCardProps> = ({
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

  const transit = place.transitDetails;
  const from = transit?.from || place.name;
  const to = transit?.to || '';
  const mode = transit?.mode;

  const dayOptions = [0, ...Array.from({ length: totalDays }, (_, i) => i + 1)].filter(
    (d) => d !== place.day
  );

  return (
    <Card sx={{ borderRadius: '24px' }}>
      <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.35, minWidth: 0, flex: 1 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: '14px',
                bgcolor: alpha('#0077B6', theme.palette.mode === 'light' ? 0.12 : 0.2),
                border: `1px solid ${alpha('#0077B6', 0.24)}`,
                color: theme.palette.mode === 'dark' ? '#7CCBFF' : '#006493',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <DirectionsTransitIcon fontSize="small" />
            </Box>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap', mb: 0.5 }}>
                {mode && (
                  <Chip
                    size="small"
                    variant="outlined"
                    label={mode}
                    sx={{
                      height: 24,
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      borderColor: alpha('#0077B6', 0.45),
                      bgcolor: alpha('#0077B6', 0.1),
                      color: theme.palette.mode === 'dark' ? '#9FD9FF' : '#006493',
                    }}
                  />
                )}
                {place.time && (
                  <Chip
                    size="small"
                    icon={<AccessTimeIcon sx={{ fontSize: 13 }} />}
                    label={formatTime12h(place.time)}
                    variant="outlined"
                    sx={{ height: 24, fontSize: '0.72rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
                  />
                )}
                <ExpenseBadge expense={linkedExpense} />
              </Box>

              {to ? (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    flexWrap: 'wrap',
                  }}
                >
                  <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.25 }}>
                    {from}
                  </Typography>
                  <ArrowForwardIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                  <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.25 }}>
                    {to}
                  </Typography>
                </Box>
              ) : (
                <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.25 }}>
                  {place.name}
                </Typography>
              )}

              {place.notes && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mt: 0.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {place.notes}
                </Typography>
              )}
            </Box>
          </Box>

          <IconButton
            size="small"
            aria-label="Transit options"
            onClick={(e) => {
              e.stopPropagation();
              setAnchorEl(e.currentTarget);
            }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>
      </CardContent>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            sx: { borderRadius: '20px', minWidth: 196, maxHeight: 340 },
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
          <ListItemText>Edit transit</ListItemText>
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
          <ListItemText>Remove transit</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  );
};
