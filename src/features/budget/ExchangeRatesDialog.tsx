import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Popover,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded';
import type { Trip } from '../../db';
import { formatCurrency } from '../trips/tripCovers';
import { DEFAULT_SGD_RATES } from '../expenses/expenseCategories';
import { CurrencyField } from '../../components/CurrencyField';

interface ExchangeRatesDialogProps {
  open: boolean;
  trip: Trip;
  usedCurrencies: string[];
  onClose: () => void;
  onSaveRates: (rates: Record<string, number>) => Promise<void>;
}

interface RateRow {
  id: string;
  code: string;
  rate: string;
}

export const ExchangeRatesDialog: React.FC<ExchangeRatesDialogProps> = ({
  open,
  trip,
  usedCurrencies,
  onClose,
  onSaveRates,
}) => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';

  const [rows, setRows] = useState<RateRow[]>([]);
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [newCurrency, setNewCurrency] = useState('');
  const [newRate, setNewRate] = useState('');
  const [saving, setSaving] = useState(false);

  const [codePopoverAnchor, setCodePopoverAnchor] = useState<HTMLElement | null>(null);
  const [editingCodeRowId, setEditingCodeRowId] = useState<string | null>(null);

  const nextRowId = useRef(1);
  const baseCurrency = (trip.currency || 'SGD').toUpperCase();

  useEffect(() => {
    if (!open) return;
    const seen = new Set<string>();
    const initialRows: RateRow[] = [];

    Object.entries(trip.exchangeRates ?? {}).forEach(([rawCode, val]) => {
      const code = rawCode.trim().toUpperCase();
      if (code && code !== baseCurrency && !seen.has(code)) {
        seen.add(code);
        initialRows.push({
          id: `row-${nextRowId.current++}`,
          code,
          rate: String(val),
        });
      }
    });

    usedCurrencies.forEach((rawCode) => {
      const code = rawCode.trim().toUpperCase();
      if (code && code !== baseCurrency && !seen.has(code)) {
        seen.add(code);
        initialRows.push({
          id: `row-${nextRowId.current++}`,
          code,
          rate:
            baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
              ? String(DEFAULT_SGD_RATES[code])
              : '',
        });
      }
    });

    setRows(initialRows);
    setAddPanelOpen(initialRows.length === 0);
    setNewCurrency('');
    setNewRate('');
    setCodePopoverAnchor(null);
    setEditingCodeRowId(null);
  }, [open, trip, usedCurrencies, baseCurrency]);

  const existingCodes = rows
    .map((r) => r.code.trim().toUpperCase())
    .filter(Boolean);

  const handleNewCurrencyChange = (nextCode: string) => {
    setNewCurrency(nextCode);
    const upper = nextCode.trim().toUpperCase();
    if (baseCurrency === 'SGD' && DEFAULT_SGD_RATES[upper] && !newRate) {
      setNewRate(String(DEFAULT_SGD_RATES[upper]));
    }
  };

  const handleAddCurrency = () => {
    const code = newCurrency.trim().toUpperCase();
    if (!code || code === baseCurrency) return;
    if (rows.some((r) => r.code.trim().toUpperCase() === code)) return;

    const fallbackRate =
      newRate.trim() ||
      (baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
        ? String(DEFAULT_SGD_RATES[code])
        : '');

    setRows((prev) => [
      ...prev,
      {
        id: `row-${nextRowId.current++}`,
        code,
        rate: fallbackRate,
      },
    ]);
    setNewCurrency('');
    setNewRate('');
    setAddPanelOpen(false);
  };

  const handleAutoFillSgdDefaults = () => {
    setRows((prev) => {
      if (prev.length === 0) {
        return ['JPY', 'USD', 'MYR'].map((code) => ({
          id: `row-${nextRowId.current++}`,
          code,
          rate: String(DEFAULT_SGD_RATES[code]),
        }));
      }
      return prev.map((row) => {
        const upper = row.code.trim().toUpperCase();
        if (DEFAULT_SGD_RATES[upper]) {
          return { ...row, rate: String(DEFAULT_SGD_RATES[upper]) };
        }
        return row;
      });
    });
    setAddPanelOpen(false);
  };

  const handleUpdateRow = (id: string, patch: Partial<RateRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (editingCodeRowId === id) {
      setCodePopoverAnchor(null);
      setEditingCodeRowId(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsed: Record<string, number> = {};
      rows.forEach((row) => {
        const code = row.code.trim().toUpperCase();
        const num = Number(row.rate);
        if (code && code !== baseCurrency && Number.isFinite(num) && num > 0) {
          parsed[code] = num;
        }
      });

      const pendingCode = newCurrency.trim().toUpperCase();
      const pendingNum = Number(newRate);
      if (
        pendingCode &&
        pendingCode !== baseCurrency &&
        Number.isFinite(pendingNum) &&
        pendingNum > 0
      ) {
        parsed[pendingCode] = pendingNum;
      }

      await onSaveRates(parsed);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const pendingCode = newCurrency.trim().toUpperCase();
  const canAddCurrency =
    pendingCode.length > 0 &&
    pendingCode !== baseCurrency &&
    !existingCodes.includes(pendingCode);

  const editingRow = rows.find((r) => r.id === editingCodeRowId) ?? null;
  const editingRowCode = editingRow?.code.trim().toUpperCase() ?? '';
  const editingRowRateNum = Number(editingRow?.rate);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: isLight
              ? 'rgba(241, 245, 249, 0.22)'
              : 'rgba(0, 0, 0, 0.34)',
            backdropFilter: 'blur(7px) saturate(145%)',
            WebkitBackdropFilter: 'blur(7px) saturate(145%)',
          },
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: '30px',
          maxWidth: 400,
          mx: 2,
          overflow: 'hidden',
          background: isLight
            ? 'linear-gradient(155deg, rgba(255, 255, 255, 0.72) 0%, rgba(246, 248, 252, 0.50) 100%)'
            : theme.palette.background.default === '#000000'
              ? 'linear-gradient(155deg, rgba(16, 16, 22, 0.62) 0%, rgba(6, 6, 10, 0.48) 100%)'
              : 'linear-gradient(155deg, rgba(28, 34, 46, 0.60) 0%, rgba(18, 22, 32, 0.46) 100%)',
          backdropFilter: 'blur(34px) saturate(210%)',
          WebkitBackdropFilter: 'blur(34px) saturate(210%)',
          border: isLight
            ? '1px solid rgba(255, 255, 255, 0.90)'
            : '1px solid rgba(255, 255, 255, 0.20)',
          boxShadow: isLight
            ? '0 24px 60px rgba(15, 23, 42, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.96), inset 0 -1px 0 rgba(15, 23, 42, 0.04)'
            : '0 26px 64px rgba(0, 0, 0, 0.64), inset 0 1.5px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.06)',
        },
      }}
    >
      <form onSubmit={handleSave}>
        <DialogContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          {/* Header */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
            sx={{ mb: 1 }}
          >
            <Stack direction="row" alignItems="center" spacing={1.25}>
              <RefreshRoundedIcon sx={{ color: 'primary.main', fontSize: 22 }} />
              <Typography
                variant="h6"
                component="h2"
                fontWeight={700}
                sx={{ fontSize: '1.22rem', letterSpacing: '-0.02em' }}
              >
                FX Rates
              </Typography>
            </Stack>

            <IconButton
              size="small"
              onClick={onClose}
              aria-label="Close"
              sx={{
                color: 'text.secondary',
                width: 32,
                height: 32,
                minWidth: 32,
                minHeight: 32,
              }}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: '0.84rem', lineHeight: 1.45, mb: 2.5 }}
          >
            Set manual exchange rates for {trip.name}. Expenses convert to {baseCurrency}, the trip
            currency.
          </Typography>

          {/* Existing currency rows */}
          <Stack spacing={1.5}>
            {rows.map((row) => {
              const code = row.code.trim().toUpperCase();
              const isDuplicate =
                Boolean(code) &&
                rows.filter((r) => r.code.trim().toUpperCase() === code).length > 1;
              const placeholder =
                baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
                  ? String(DEFAULT_SGD_RATES[code])
                  : 'Rate';

              return (
                <Box key={row.id}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                    }}
                  >
                    <Typography
                      sx={{
                        minWidth: 68,
                        flexShrink: 0,
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: 'text.secondary',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      1 {baseCurrency} =
                    </Typography>

                    <TextField
                      type="number"
                      placeholder={placeholder}
                      value={row.rate}
                      onChange={(e) =>
                        handleUpdateRow(row.id, { rate: e.target.value })
                      }
                      fullWidth
                      size="small"
                      error={isDuplicate}
                      inputProps={{
                        min: 0.000001,
                        step: 'any',
                        inputMode: 'decimal',
                        'aria-label': `Exchange rate for 1 ${baseCurrency} in ${code || 'currency'}`,
                      }}
                      sx={{
                        minWidth: 0,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '18px',
                          height: 44,
                          backgroundColor: isLight
                            ? 'rgba(255, 255, 255, 0.56)'
                            : 'rgba(255, 255, 255, 0.06)',
                          backdropFilter: 'blur(14px)',
                          WebkitBackdropFilter: 'blur(14px)',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: isLight
                              ? 'rgba(15, 23, 42, 0.10)'
                              : 'rgba(255, 255, 255, 0.16)',
                          },
                        },
                        '& input': {
                          fontWeight: 600,
                          fontSize: '0.95rem',
                          fontVariantNumeric: 'tabular-nums',
                          px: 1.75,
                        },
                        '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                          WebkitAppearance: 'none',
                          margin: 0,
                        },
                        '& input[type=number]': {
                          MozAppearance: 'textfield',
                        },
                      }}
                    />

                    <Button
                      type="button"
                      onClick={(e) => {
                        setCodePopoverAnchor(e.currentTarget);
                        setEditingCodeRowId(row.id);
                      }}
                      aria-label={`Edit or remove ${code || 'currency'}`}
                      sx={{
                        flexShrink: 0,
                        minWidth: 68,
                        height: 36,
                        px: 1.5,
                        borderRadius: 999,
                        border: `1.5px solid ${theme.palette.primary.main}`,
                        color: 'primary.main',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        letterSpacing: '0.02em',
                        backgroundColor: alpha(
                          theme.palette.primary.main,
                          isLight ? 0.06 : 0.10
                        ),
                        '&:hover': {
                          backgroundColor: alpha(
                            theme.palette.primary.main,
                            isLight ? 0.14 : 0.18
                          ),
                        },
                      }}
                    >
                      {code || 'CODE'}
                    </Button>
                  </Box>

                  {isDuplicate && (
                    <Typography
                      variant="caption"
                      color="error.main"
                      sx={{ display: 'block', mt: 0.4, pl: '80px' }}
                    >
                      Duplicate currency code ({code})
                    </Typography>
                  )}
                </Box>
              );
            })}

            {/* Add currency button / inline panel */}
            {!addPanelOpen ? (
              <Button
                type="button"
                fullWidth
                startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />}
                onClick={() => setAddPanelOpen(true)}
                sx={{
                  mt: 0.5,
                  height: 46,
                  borderRadius: '18px',
                  border: `1px dashed ${
                    isLight
                      ? 'rgba(15, 23, 42, 0.18)'
                      : 'rgba(255, 255, 255, 0.22)'
                  }`,
                  backgroundColor: isLight
                    ? 'rgba(255, 255, 255, 0.54)'
                    : 'rgba(255, 255, 255, 0.055)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  color: 'primary.main',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  '&:hover': {
                    backgroundColor: isLight
                      ? 'rgba(255, 255, 255, 0.78)'
                      : 'rgba(255, 255, 255, 0.10)',
                  },
                }}
              >
                Add currency
              </Button>
            ) : (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: '20px',
                  backgroundColor: isLight
                    ? 'rgba(255, 255, 255, 0.52)'
                    : 'rgba(255, 255, 255, 0.06)',
                  border: theme.glass.subtleBorder,
                  boxShadow: theme.glass.subtleShadow,
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={700}
                    sx={{ letterSpacing: '0.05em', fontSize: '0.68rem' }}
                  >
                    NEW CURRENCY
                  </Typography>
                  {baseCurrency === 'SGD' && (
                    <Button
                      type="button"
                      size="small"
                      startIcon={<AutoFixHighRoundedIcon sx={{ fontSize: 14 }} />}
                      onClick={handleAutoFillSgdDefaults}
                      sx={{
                        py: 0.25,
                        px: 1,
                        minHeight: 26,
                        fontSize: '0.72rem',
                        fontWeight: 600,
                      }}
                    >
                      Fill 1 SGD defaults
                    </Button>
                  )}
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center">
                  <CurrencyField
                    size="small"
                    label="Code"
                    placeholder="e.g. VND"
                    value={newCurrency}
                    onChange={handleNewCurrencyChange}
                    excludeCodes={[baseCurrency, ...existingCodes]}
                    sx={{ width: 108, flexShrink: 0 }}
                  />

                  <TextField
                    size="small"
                    type="number"
                    label={`1 ${baseCurrency} =`}
                    placeholder="Rate"
                    value={newRate}
                    onChange={(e) => setNewRate(e.target.value)}
                    fullWidth
                    inputProps={{ min: 0.000001, step: 'any', inputMode: 'decimal' }}
                  />

                  <Button
                    type="button"
                    variant="contained"
                    disabled={!canAddCurrency}
                    onClick={handleAddCurrency}
                    sx={{
                      flexShrink: 0,
                      minWidth: 56,
                      height: 40,
                      px: 1.75,
                      fontSize: '0.82rem',
                    }}
                  >
                    Add
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>

          {/* Equal-width Cancel & Save pill buttons */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 1.25,
              mt: 2.5,
            }}
          >
            <Button
              type="button"
              onClick={onClose}
              sx={{
                height: 46,
                borderRadius: 999,
                fontWeight: 700,
                fontSize: '0.92rem',
                color: 'text.primary',
                background: isLight
                  ? 'rgba(255, 255, 255, 0.72)'
                  : 'rgba(255, 255, 255, 0.10)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                border: isLight
                  ? '1px solid rgba(15, 23, 42, 0.10)'
                  : '1px solid rgba(255, 255, 255, 0.14)',
                '&:hover': {
                  background: isLight
                    ? 'rgba(255, 255, 255, 0.90)'
                    : 'rgba(255, 255, 255, 0.16)',
                },
              }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                height: 46,
                borderRadius: 999,
                fontWeight: 700,
                fontSize: '0.92rem',
              }}
            >
              Save
            </Button>
          </Box>
        </DialogContent>
      </form>

      {/* Currency code edit / remove popover */}
      <Popover
        open={Boolean(codePopoverAnchor && editingRow)}
        anchorEl={codePopoverAnchor}
        onClose={() => {
          setCodePopoverAnchor(null);
          setEditingCodeRowId(null);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              p: 1.5,
              width: 224,
              borderRadius: '20px',
              background: theme.glass.dropdownBg,
              backdropFilter: 'blur(24px) saturate(195%)',
              WebkitBackdropFilter: 'blur(24px) saturate(195%)',
              border: theme.glass.border,
              boxShadow: theme.glass.shadow,
            },
          },
        }}
      >
        {editingRow && (
          <Stack spacing={1.25}>
            <CurrencyField
              size="small"
              label="Currency code"
              placeholder="Code"
              value={editingRow.code}
              onChange={(nextCode) => handleUpdateRow(editingRow.id, { code: nextCode })}
              excludeCodes={[baseCurrency]}
              fullWidth
            />
            {editingRowCode &&
              Number.isFinite(editingRowRateNum) &&
              editingRowRateNum > 0 && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: '0.72rem', fontVariantNumeric: 'tabular-nums' }}
                >
                  100 {editingRowCode} ≈{' '}
                  {formatCurrency(100 / editingRowRateNum, baseCurrency)}
                </Typography>
              )}
            <Button
              type="button"
              size="small"
              color="error"
              variant="outlined"
              startIcon={<DeleteOutlineRoundedIcon fontSize="small" />}
              onClick={() => handleRemoveRow(editingRow.id)}
              sx={{
                height: 34,
                borderRadius: 999,
                fontSize: '0.78rem',
              }}
            >
              Remove currency
            </Button>
          </Stack>
        )}
      </Popover>
    </Dialog>
  );
};
