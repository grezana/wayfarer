import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search } from 'lucide-react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { EL03Input, GlassMenuPortal } from '../../components/glass';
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
  label?: string;
  ariaLabel?: string;
  compact?: boolean;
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
  ariaLabel,
  compact = false,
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
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [options, setOptions] = useState<PlaceSuggestionOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const resetSession = () => {
    sessionTokenRef.current = null;
    setOptions([]);
  };

  useEffect(() => {
    if (!open) {
      resetSession();
      lastSelectedTextRef.current = '';
      setSearching(false);
      setDropdownOpen(false);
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
        const sliced = mapped.slice(0, 6);
        setOptions(sliced);
        if (sliced.length > 0) {
          setDropdownOpen(true);
        }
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

  const handleOptionSelect = async (option: PlaceSuggestionOption) => {
    lastSelectedTextRef.current = option.mainText;
    onInputChange(option.mainText);
    setDropdownOpen(false);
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
    <div ref={containerRef} className="relative">
      <EL03Input
        label={label}
        aria-label={ariaLabel || label || placeholder}
        compact={compact}
        placeholder={placeholder}
        value={value}
        required
        onFocus={() => {
          if (options.length > 0) setDropdownOpen(true);
        }}
        onChange={(e) => {
          lastSelectedTextRef.current = '';
          onInputChange(e.target.value);
        }}
        leadingIcon={<Search size={17} strokeWidth={2} />}
        trailingElement={
          searching ? (
            <Loader2
              size={17}
              strokeWidth={2}
              className="animate-spin text-[var(--a)]"
            />
          ) : undefined
        }
      />

      <GlassMenuPortal
        open={dropdownOpen && options.length > 0}
        anchorRef={containerRef}
        onClose={() => setDropdownOpen(false)}
        align="stretch"
        maxHeight={210}
        role="listbox"
        ariaLabel="Place suggestions"
      >
        {options.map((option) => (
          <button
            key={option.placeId}
            type="button"
            role="option"
            aria-selected={false}
            onMouseDown={(e) => {
              e.preventDefault();
              void handleOptionSelect(option);
            }}
            className="flex items-start gap-2 w-full min-h-[38px] px-2.5 py-1.5 rounded-[12px] text-left hover:bg-[var(--tint)] transition-colors cursor-pointer"
          >
            <MapPin
              size={14}
              strokeWidth={2}
              className="text-[var(--a)] shrink-0 mt-0.5"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-bold text-[var(--t)] truncate">
                {option.mainText}
              </div>
              {option.secondaryText && (
                <div className="text-[11px] font-medium text-[var(--t2)] line-clamp-2 leading-snug">
                  {option.secondaryText}
                </div>
              )}
            </div>
          </button>
        ))}
      </GlassMenuPortal>
    </div>
  );
};

export const PlaceSearchAutocomplete: React.FC<PlaceSearchAutocompleteProps> = (
  props
) => {
  const isMapsConfigured = useIsGoogleMapsConfigured();

  if (!isMapsConfigured) {
    return (
      <EL03Input
        label={props.label}
        aria-label={props.ariaLabel || props.label || props.placeholder}
        compact={props.compact}
        placeholder={props.placeholder}
        value={props.value}
        onChange={(e) => props.onInputChange(e.target.value)}
        required
        leadingIcon={<Search size={17} strokeWidth={2} />}
      />
    );
  }

  return <GooglePlacesAutocompleteField {...props} />;
};
