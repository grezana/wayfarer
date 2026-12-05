import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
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
  const [rows, setRows] = useState<RateRow[]>([]);
  const [newCurrency, setNewCurrency] = useState('');
  const [newRate, setNewRate] = useState('');
  const [saving, setSaving] = useState(false);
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
    setNewCurrency('');
    setNewRate('');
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
  };

  const handleAutoFillSgdDefaults = () => {
    setRows((prev) => {
      if (prev.length === 0) {
        return ['MYR', 'JPY', 'THB'].map((code) => ({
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
  };

  const handleUpdateRow = (id: string, patch: Partial<RateRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleRemoveRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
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

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: { borderRadius: '26px' },
      }}
    >
      <form onSubmit={handleSave}>
        <DialogTitle
          component="div"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 1,
          }}
        >
          <Box>
            <Typography variant="h6" component="h2" fontWeight={700}>
              Exchange Rates
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Base currency: <strong>1 {baseCurrency}</strong> = foreign currency
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} aria-label="Close">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Edit any currency code or rate freely. Enter how much{' '}
                <strong>1 {baseCurrency}</strong> equals (e.g.,{' '}
                <strong>1 {baseCurrency} = 3.182 MYR</strong>).
              </Typography>
              {baseCurrency === 'SGD' && (
                <Button
                  size="small"
                  startIcon={<AutoFixHighIcon fontSize="small" />}
                  onClick={handleAutoFillSgdDefaults}
                  sx={{ mt: 1, px: 1.5, py: 0.5 }}
                >
                  Fill typical 1 SGD rates
                </Button>
              )}
            </Box>

            {rows.length === 0 ? (
              <Box
                sx={{
                  p: 2,
                  borderRadius: '16px',
                  bgcolor: theme.glass.wellBg,
                  border: theme.glass.subtleBorder,
                  textAlign: 'center',
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  No foreign currencies added yet. Add any preset or custom currency below.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {rows.map((row) => {
                  const code = row.code.trim().toUpperCase();
                  const numericVal = Number(row.rate);
                  const isDuplicate =
                    Boolean(code) &&
                    rows.filter((r) => r.code.trim().toUpperCase() === code).length > 1;
                  const placeholder =
                    baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
                      ? String(DEFAULT_SGD_RATES[code])
                      : 'Rate';

                  return (
                    <Box key={row.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CurrencyField
                          size="small"
                          label="Currency"
                          placeholder="Code"
                          value={row.code}
                          onChange={(nextCode) =>
                            handleUpdateRow(row.id, { code: nextCode })
                          }
                          excludeCodes={[baseCurrency]}
                          sx={{ width: { xs: 108, sm: 124 }, flexShrink: 0 }}
                        />

                        <TextField
                          label={`1 ${baseCurrency} =`}
                          type="number"
                          placeholder={placeholder}
                          value={row.rate}
                          onChange={(e) =>
                            handleUpdateRow(row.id, { rate: e.target.value })
                          }
                          fullWidth
                          size="small"
                          error={isDuplicate}
                          inputProps={{ min: 0.000001, step: 'any', inputMode: 'decimal' }}
                          InputProps={{
                            endAdornment: code ? (
                              <InputAdornment position="end">
                                <Typography variant="caption" fontWeight={700}>
                                  {code}
                                </Typography>
                              </InputAdornment>
                            ) : undefined,
                          }}
                        />

                        <IconButton
                          size="small"
                          onClick={() => handleRemoveRow(row.id)}
                          aria-label={`Remove ${code || 'currency'}`}
                          sx={{ flexShrink: 0 }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Box>

                      {isDuplicate ? (
                        <Typography
                          variant="caption"
                          color="error.main"
                          sx={{ display: 'block', mt: 0.4, pl: 0.5 }}
                        >
                          Duplicate currency code ({code})
                        </Typography>
                      ) : (
                        code &&
                        Number.isFinite(numericVal) &&
                        numericVal > 0 && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: 'block', mt: 0.4, pl: 0.5 }}
                          >
                            100 {code} ≈ {formatCurrency(100 / numericVal, baseCurrency)}
                          </Typography>
                        )
                      )}
                    </Box>
                  );
                })}
              </Stack>
            )}

            <Box
              sx={{
                pt: 1,
                borderTop: 1,
                borderColor: 'divider',
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ display: 'block', mb: 1 }}
              >
                ADD CUSTOM OR PRESET CURRENCY
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <CurrencyField
                  size="small"
                  label="Currency"
                  placeholder="e.g. VND"
                  value={newCurrency}
                  onChange={handleNewCurrencyChange}
                  excludeCodes={[baseCurrency, ...existingCodes]}
                  sx={{ width: { xs: 112, sm: 132 }, flexShrink: 0 }}
                />

                <TextField
                  size="small"
                  type="number"
                  label={`1 ${baseCurrency} =`}
                  placeholder="e.g. 19000"
                  value={newRate}
                  onChange={(e) => setNewRate(e.target.value)}
                  fullWidth
                  inputProps={{ min: 0.000001, step: 'any', inputMode: 'decimal' }}
                />

                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  disabled={!canAddCurrency}
                  onClick={handleAddCurrency}
                  sx={{ flexShrink: 0, height: 40, px: 1.5 }}
                >
                  Add
                </Button>
              </Stack>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            Save Rates
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
