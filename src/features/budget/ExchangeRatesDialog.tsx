import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import type { Trip } from '../../db';
import { CURRENCIES, formatCurrency } from '../trips/tripCovers';
import { DEFAULT_SGD_RATES } from '../expenses/expenseCategories';

interface ExchangeRatesDialogProps {
  open: boolean;
  trip: Trip;
  usedCurrencies: string[];
  onClose: () => void;
  onSaveRates: (rates: Record<string, number>) => Promise<void>;
}

export const ExchangeRatesDialog: React.FC<ExchangeRatesDialogProps> = ({
  open,
  trip,
  usedCurrencies,
  onClose,
  onSaveRates,
}) => {
  const [rates, setRates] = useState<Record<string, string>>({});
  const [newCurrency, setNewCurrency] = useState('');
  const [saving, setSaving] = useState(false);

  const baseCurrency = trip.currency || 'SGD';

  useEffect(() => {
    if (!open) return;
    const initial: Record<string, string> = {};

    Object.entries(trip.exchangeRates ?? {}).forEach(([code, val]) => {
      if (code !== baseCurrency) {
        initial[code] = String(val);
      }
    });

    usedCurrencies.forEach((code) => {
      if (code !== baseCurrency && !(code in initial)) {
        initial[code] =
          baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
            ? String(DEFAULT_SGD_RATES[code])
            : '';
      }
    });

    setRates(initial);

    const firstAvailable = CURRENCIES.find(
      (c) => c.code !== baseCurrency && !(c.code in initial)
    );
    setNewCurrency(firstAvailable?.code ?? '');
  }, [open, trip, usedCurrencies, baseCurrency]);

  const availableCurrencies = CURRENCIES.filter(
    (c) => c.code !== baseCurrency && !(c.code in rates)
  );

  const handleAddCurrency = () => {
    if (!newCurrency || newCurrency in rates) return;
    const defaultHint =
      baseCurrency === 'SGD' && DEFAULT_SGD_RATES[newCurrency]
        ? String(DEFAULT_SGD_RATES[newCurrency])
        : '';
    const updated = { ...rates, [newCurrency]: defaultHint };
    setRates(updated);
    const next = CURRENCIES.find(
      (c) => c.code !== baseCurrency && !(c.code in updated)
    );
    setNewCurrency(next?.code ?? '');
  };

  const handleAutoFillSgdDefaults = () => {
    const next = { ...rates };
    Object.keys(next).forEach((code) => {
      if (DEFAULT_SGD_RATES[code]) {
        next[code] = String(DEFAULT_SGD_RATES[code]);
      }
    });
    if (Object.keys(next).length === 0) {
      next.MYR = String(DEFAULT_SGD_RATES.MYR);
      next.JPY = String(DEFAULT_SGD_RATES.JPY);
      next.THB = String(DEFAULT_SGD_RATES.THB);
    }
    setRates(next);
  };

  const handleRemoveCurrency = (code: string) => {
    const copy = { ...rates };
    delete copy[code];
    setRates(copy);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsed: Record<string, number> = {};
      Object.entries(rates).forEach(([code, valStr]) => {
        const num = Number(valStr);
        if (Number.isFinite(num) && num > 0) {
          parsed[code] = num;
        }
      });
      await onSaveRates(parsed);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const rateEntries = Object.entries(rates);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: { borderRadius: 3, bgcolor: 'background.default' },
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
                Enter how much <strong>1 {baseCurrency}</strong> equals in each currency (e.g.,{' '}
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

            {rateEntries.length === 0 ? (
              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  textAlign: 'center',
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  No foreign currencies added yet.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {rateEntries.map(([code, value]) => {
                  const numericVal = Number(value);
                  const placeholder =
                    baseCurrency === 'SGD' && DEFAULT_SGD_RATES[code]
                      ? String(DEFAULT_SGD_RATES[code])
                      : 'e.g. 3.182';
                  return (
                    <Box key={code}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TextField
                          label={`1 ${baseCurrency} equals`}
                          type="number"
                          placeholder={placeholder}
                          value={value}
                          onChange={(e) =>
                            setRates((prev) => ({ ...prev, [code]: e.target.value }))
                          }
                          fullWidth
                          size="small"
                          inputProps={{ min: 0.000001, step: 'any', inputMode: 'decimal' }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Typography variant="caption" fontWeight={700} color="text.secondary">
                                  1 {baseCurrency} =
                                </Typography>
                              </InputAdornment>
                            ),
                            endAdornment: (
                              <InputAdornment position="end">
                                <Typography variant="caption" fontWeight={700}>
                                  {code}
                                </Typography>
                              </InputAdornment>
                            ),
                          }}
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveCurrency(code)}
                          aria-label={`Remove ${code}`}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Box>
                      {Number.isFinite(numericVal) && numericVal > 0 && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', mt: 0.4, pl: 0.5 }}
                        >
                          100 {code} ≈ {formatCurrency(100 / numericVal, baseCurrency)}
                        </Typography>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            )}

            {availableCurrencies.length > 0 && (
              <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                  select
                  size="small"
                  label="Add currency"
                  value={newCurrency}
                  onChange={(e) => setNewCurrency(e.target.value)}
                  fullWidth
                >
                  {availableCurrencies.map((c) => (
                    <MenuItem key={c.code} value={c.code}>
                      {c.label}
                    </MenuItem>
                  ))}
                </TextField>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleAddCurrency}
                  sx={{ flexShrink: 0, height: 40 }}
                >
                  Add
                </Button>
              </Stack>
            )}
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
