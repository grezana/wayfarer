import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck';
import { useChecklist } from '../../db';

interface TripChecklistSectionProps {
  tripId: number;
}

const STARTER_PACKING_ITEMS: string[] = [
  'Passport & travel insurance PDF',
  'Universal travel adapter & charger',
  'Power bank & charging cables',
  'Local currency / travel card',
  'Daily medications & basic first-aid',
  'Comfortable walking shoes',
];

export const TripChecklistSection: React.FC<TripChecklistSectionProps> = ({ tripId }) => {
  const theme = useTheme();
  const {
    items,
    addChecklistItem,
    updateChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
  } = useChecklist(tripId);

  const [text, setText] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');

  const completedCount = items.filter((i) => i.completed).length;
  const progress = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || adding) return;

    setAdding(true);
    try {
      await addChecklistItem({
        tripId,
        text: trimmed,
        completed: false,
        order: items.length,
      });
      setText('');
    } finally {
      setAdding(false);
    }
  };

  const handleAddStarterPack = async () => {
    const existingTexts = new Set(items.map((i) => i.text.toLowerCase()));
    let nextOrder = items.length;
    for (const starterText of STARTER_PACKING_ITEMS) {
      if (!existingTexts.has(starterText.toLowerCase())) {
        await addChecklistItem({
          tripId,
          text: starterText,
          completed: false,
          order: nextOrder++,
        });
      }
    }
  };

  const startEditing = (id: number, currentText: string) => {
    setEditingId(id);
    setEditingText(currentText);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingText('');
  };

  const saveEditing = async () => {
    if (editingId === null) return;
    const trimmed = editingText.trim();
    if (!trimmed) return;
    await updateChecklistItem(editingId, { text: trimmed });
    setEditingId(null);
    setEditingText('');
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 7fr)' },
        gap: 2,
        alignItems: 'start',
      }}
    >
      <Card>
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              Packing Checklist
            </Typography>
            <Chip
              size="small"
              color={progress === 100 && items.length > 0 ? 'success' : 'primary'}
              label={`${completedCount} / ${items.length} packed`}
              sx={{ fontWeight: 600 }}
            />
          </Box>

          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 8,
              borderRadius: 999,
              bgcolor: alpha(theme.palette.primary.main, 0.12),
              '& .MuiLinearProgress-bar': { borderRadius: 999 },
            }}
          />

          <Box component="form" onSubmit={handleAdd} sx={{ mt: 1.75 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                size="small"
                placeholder="Add packing item..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                fullWidth
              />
              <Button
                type="submit"
                variant="contained"
                startIcon={<AddIcon />}
                disabled={!text.trim() || adding}
                sx={{ flexShrink: 0, height: 40, px: 2 }}
              >
                Add
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {items.length === 0 ? (
        <Card
          sx={{
            borderStyle: 'dashed',
            borderWidth: 1.5,
            borderColor: 'divider',
            bgcolor: alpha(theme.palette.primary.main, 0.03),
          }}
        >
          <CardContent sx={{ p: 3, textAlign: 'center' }}>
            <PlaylistAddCheckIcon sx={{ fontSize: 34, color: 'primary.main', mb: 0.5 }} />
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Empty packing list
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Add your own items or load a starter travel essentials list.
            </Typography>
            <Button variant="outlined" onClick={handleAddStarterPack}>
              Load Travel Essentials
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
            {items.map((item) => {
              const isEditing = item.id !== undefined && editingId === item.id;

              return (
                <Box
                  key={item.id}
                  onClick={() => {
                    if (!isEditing && item.id !== undefined) {
                      toggleChecklistItem(item.id);
                    }
                  }}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.25,
                    py: 0.45,
                    minHeight: 42,
                    cursor: isEditing ? 'default' : 'pointer',
                    '&:hover': { bgcolor: isEditing ? 'transparent' : 'action.hover' },
                  }}
                >
                  <Checkbox
                    size="small"
                    checked={item.completed}
                    disabled={isEditing}
                    onChange={() => item.id !== undefined && toggleChecklistItem(item.id)}
                    onClick={(e) => e.stopPropagation()}
                    color="primary"
                    sx={{ p: 0.5 }}
                  />

                  {isEditing ? (
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flex: 1, minWidth: 0 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <TextField
                        size="small"
                        fullWidth
                        autoFocus
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            saveEditing();
                          } else if (e.key === 'Escape') {
                            cancelEditing();
                          }
                        }}
                        sx={{
                          '& .MuiInputBase-input': {
                            py: 0.55,
                            fontSize: '0.875rem',
                          },
                        }}
                      />
                      <IconButton
                        size="small"
                        color="primary"
                        aria-label="Save item"
                        disabled={!editingText.trim()}
                        onClick={saveEditing}
                      >
                        <CheckIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label="Cancel edit"
                        onClick={cancelEditing}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ) : (
                    <>
                      <Typography
                        variant="body2"
                        fontWeight={500}
                        sx={{
                          flex: 1,
                          minWidth: 0,
                          wordBreak: 'break-word',
                          textDecoration: item.completed ? 'line-through' : 'none',
                          color: item.completed ? 'text.secondary' : 'text.primary',
                        }}
                      >
                        {item.text}
                      </Typography>

                      <IconButton
                        size="small"
                        aria-label="Edit item"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.id !== undefined) {
                            startEditing(item.id, item.text);
                          }
                        }}
                        sx={{ color: 'text.secondary', p: 0.6 }}
                      >
                        <EditOutlinedIcon sx={{ fontSize: 18 }} />
                      </IconButton>

                      <IconButton
                        size="small"
                        aria-label="Delete item"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.id !== undefined) {
                            deleteChecklistItem(item.id);
                          }
                        }}
                        sx={{ color: 'text.secondary', p: 0.6 }}
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </>
                  )}
                </Box>
              );
            })}
          </Stack>
        </Card>
      )}
    </Box>
  );
};
