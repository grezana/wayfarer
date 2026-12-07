import React, { useMemo } from 'react';
import { Autocomplete, TextField, Typography, Box, type SxProps, type Theme } from '@mui/material';
import { CURRENCIES } from '../features/trips/tripCovers';

interface CurrencyOption {
  code: string;
  label: string;
}

interface CurrencyFieldProps {
  value: string;
  onChange: (nextCode: string) => void;
  label?: string;
  placeholder?: string;
  size?: 'small' | 'medium';
  extraCodes?: string[];
  excludeCodes?: string[];
  sx?: SxProps<Theme>;
  fullWidth?: boolean;
}

export const CurrencyField: React.FC<CurrencyFieldProps> = ({
  value,
  onChange,
  label = 'Currency',
  placeholder = 'e.g. SGD, CHF',
  size = 'medium',
  extraCodes = [],
  excludeCodes = [],
  sx,
  fullWidth = false,
}) => {
  const options = useMemo<CurrencyOption[]>(() => {
    const excludeSet = new Set(excludeCodes.map((c) => c.toUpperCase()));
    const map = new Map<string, CurrencyOption>();

    CURRENCIES.forEach((c) => {
      if (!excludeSet.has(c.code)) {
        map.set(c.code, c);
      }
    });

    extraCodes.forEach((raw) => {
      const code = raw.trim().toUpperCase();
      if (code && !excludeSet.has(code) && !map.has(code)) {
        map.set(code, { code, label: `${code} — Custom` });
      }
    });

    return Array.from(map.values());
  }, [extraCodes, excludeCodes]);

  const normalize = (raw: string) =>
    raw
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);

  return (
    <Autocomplete<CurrencyOption, false, false, true>
      freeSolo
      selectOnFocus
      clearOnBlur={false}
      handleHomeEndKeys
      options={options}
      size={size}
      fullWidth={fullWidth}
      value={value}
      inputValue={value}
      getOptionLabel={(opt) => (typeof opt === 'string' ? opt : opt.code)}
      filterOptions={(opts, state) => {
        const q = state.inputValue.trim().toUpperCase();
        if (!q) return opts;
        return opts.filter(
          (o) => o.code.includes(q) || o.label.toUpperCase().includes(q)
        );
      }}
      onInputChange={(_, newInput, reason) => {
        if (reason === 'input') {
          onChange(normalize(newInput));
        } else if (reason === 'clear') {
          onChange('');
        }
      }}
      onChange={(_, newVal) => {
        if (typeof newVal === 'string') {
          onChange(normalize(newVal));
        } else if (newVal) {
          onChange(newVal.code);
        }
      }}
      renderOption={(props, option) => {
        const { key, ...rest } = props;
        return (
          <Box component="li" key={option.code || key} {...rest}>
            <Typography variant="caption" fontWeight={700} sx={{ mr: 0.75, minWidth: 34, fontSize: '0.78rem' }}>
              {option.code}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ fontSize: '0.70rem' }}>
              {option.label.includes('—')
                ? option.label.split('—')[1].trim()
                : 'Custom currency'}
            </Typography>
          </Box>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          inputProps={{
            ...params.inputProps,
            maxLength: 6,
            style: { textTransform: 'uppercase', fontWeight: 600 },
          }}
        />
      )}
      sx={sx}
    />
  );
};
