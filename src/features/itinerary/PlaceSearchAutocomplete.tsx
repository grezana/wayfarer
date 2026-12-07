import React, { useEffect, useRef, useState } from 'react';
import {
  Autocomplete,
  Box,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PlaceIcon from '@mui/icons-material/Place';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  isQuotaError,
  notifyGoogleMapsQuotaExceeded,
  useIsGoogleMapsConfigured,
} from '../../maps/mapsConfig';

export interface PlaceSuggestionOption {
  placeId: string;
  mainText: string;
  secondaryText: string;
  fullText: string;
  prediction: google.maps.places.PlacePrediction;
}

export interface ResolvedPlaceSelection {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

interface PlaceSearchAutocompleteProps {
  open: boolean;
  label: string;
  placeholder: string;
  value: string;
  initialName?: string;
  destinationHint?: string;
  onInputChange: (nextValue: string) => void;
  onSelectPlace: (selection: ResolvedPlaceSelection) => void;
  onResolvingChange?: (resolving: boolean) => void;
}

const GooglePlacesAutocompleteField: React.FC<PlaceSearchAutocompleteProps> = ({
  open,
  label,
  placeholder,
  value,
  initialName,
  destinationHint,
  onInputChange,
  onSelectPlace,
  onResolvingChange,
}) => {
  const placesLib = useMapsLibrary('places');
  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastSelectedTextRef = useRef<string>('');
  const requestSeqRef = useRef(0);

  const [options, setOptions] = useState<PlaceSuggestionOption[]>([]);
  const [searching, setSearching] = useState(false);

  const resetSession = () => {
    sessionTokenRef.current = null;
    setOptions([]);
  };

  useEffect(() => {
    if (!open) {
      resetSession();
      lastSelectedTextRef.current = '';
      setSearching(false);
    }
  }, [open]);

  useEffect(() => {
    const trimmed = value.trim();
    if (
      !open ||
      !placesLib ||
      trimmed.length < 3 ||
      (initialName && trimmed === initialName.trim()) ||
      (lastSelectedTextRef.current && trimmed === lastSelectedTextRef.current)
    ) {
      setOptions([]);
      setSearching(false);
      return;
    }

    const seq = ++requestSeqRef.current;
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;

        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new AutocompleteSessionToken();
        }

        const queryWithContext =
          destinationHint &&
          !trimmed.toLowerCase().includes(destinationHint.toLowerCase())
            ? `${trimmed}, ${destinationHint}`
            : trimmed;

        const response =
          await AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: queryWithContext,
            sessionToken: sessionTokenRef.current,
          });

        if (seq !== requestSeqRef.current) return;

        const mapped: PlaceSuggestionOption[] = [];
        for (const item of response.suggestions ?? []) {
          const pred = item.placePrediction;
          if (!pred) continue;
          const fullText = pred.text?.text ?? '';
          const mainText =
            pred.mainText?.text || fullText.split(',')[0]?.trim() || fullText;
          const secondaryText = pred.secondaryText?.text ?? '';
          mapped.push({
            placeId: pred.placeId,
            mainText,
            secondaryText,
            fullText,
            prediction: pred,
          });
        }
        setOptions(mapped.slice(0, 6));
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        if (isQuotaError(err)) {
          notifyGoogleMapsQuotaExceeded();
        }
        setOptions([]);
      } finally {
        if (seq === requestSeqRef.current) {
          setSearching(false);
        }
      }
    }, 450);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, open, placesLib, initialName, destinationHint]);

  const handleOptionChange = async (
    option: string | PlaceSuggestionOption | null
  ) => {
    if (!option) return;

    if (typeof option === 'string') {
      onInputChange(option);
      return;
    }

    lastSelectedTextRef.current = option.mainText;
    onInputChange(option.mainText);
    onResolvingChange?.(true);

    try {
      const place = option.prediction.toPlace();
      // Request minimal Essentials-tier fields only to stay within free-tier usage limits
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });

      const resolvedName = place.displayName?.trim() || option.mainText;
      const resolvedAddress =
        place.formattedAddress?.trim() || option.fullText || option.secondaryText;
      const resolvedLat = place.location?.lat() ?? 0;
      const resolvedLng = place.location?.lng() ?? 0;

      lastSelectedTextRef.current = resolvedName;
      onInputChange(resolvedName);
      onSelectPlace({
        name: resolvedName,
        address: resolvedAddress,
        lat: resolvedLat,
        lng: resolvedLng,
      });
    } catch (err) {
      if (isQuotaError(err)) {
        notifyGoogleMapsQuotaExceeded();
      }
      onSelectPlace({
        name: option.mainText,
        address: option.fullText || option.secondaryText,
        lat: 0,
        lng: 0,
      });
    } finally {
      resetSession();
      onResolvingChange?.(false);
    }
  };

  return (
    <Autocomplete
      freeSolo
      options={options}
      loading={searching}
      filterOptions={(x) => x}
      getOptionLabel={(opt) =>
        typeof opt === 'string' ? opt : opt.mainText
      }
      isOptionEqualToValue={(opt, val) =>
        typeof val !== 'string' && opt.placeId === val.placeId
      }
      inputValue={value}
      onInputChange={(_, newValue, reason) => {
        if (reason === 'input') {
          lastSelectedTextRef.current = '';
        }
        onInputChange(newValue);
      }}
      onChange={(_, selected) => {
        void handleOptionChange(selected);
      }}
      renderOption={(props, option) => {
        const { key: _key, ...rest } = props;
        return (
          <Box
            component="li"
            key={option.placeId}
            {...rest}
            sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, py: 0.65 }}
          >
            <PlaceIcon
              sx={{ color: 'primary.main', fontSize: 17, mt: 0.2, flexShrink: 0 }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap sx={{ fontSize: '0.80rem', lineHeight: 1.25 }}>
                {option.mainText}
              </Typography>
              {option.secondaryText && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    fontSize: '0.69rem',
                    lineHeight: 1.25,
                  }}
                >
                  {option.secondaryText}
                </Typography>
              )}
            </Box>
          </Box>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          required
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <SearchIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
            ),
            endAdornment: (
              <>
                {searching ? <CircularProgress color="primary" size={18} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
    />
  );
};

export const PlaceSearchAutocomplete: React.FC<PlaceSearchAutocompleteProps> = (
  props
) => {
  const isMapsConfigured = useIsGoogleMapsConfigured();

  if (!isMapsConfigured) {
    return (
      <TextField
        label={props.label}
        placeholder={props.placeholder}
        value={props.value}
        onChange={(e) => props.onInputChange(e.target.value)}
        required
        fullWidth
      />
    );
  }

  return <GooglePlacesAutocompleteField {...props} />;
};
