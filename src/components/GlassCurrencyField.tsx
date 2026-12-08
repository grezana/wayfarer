import React, { useId, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { GlassMenuPortal } from './glass';
import { CURRENCIES } from '../features/trips/tripCovers';

interface CurrencyOption {
  code: string;
  label: string;
}

export interface GlassCurrencyFieldProps {
  value: string;
  onChange: (nextCode: string) => void;
  label?: string;
  placeholder?: string;
  extraCodes?: string[];
  excludeCodes?: string[];
  className?: string;
  compact?: boolean;
}

export const GlassCurrencyField: React.FC<GlassCurrencyFieldProps> = ({
  value,
  onChange,
  label = 'Currency',
  placeholder = 'SGD',
  extraCodes = [],
  excludeCodes = [],
  className = '',
  compact = false,
}) => {
  const inputId = useId();
  const inputBoxRef = useRef<HTMLDivElement | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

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

  const filteredOptions = useMemo(() => {
    const q = value.trim().toUpperCase();
    if (!q || options.some((o) => o.code === q)) return options;
    const matches = options.filter(
      (o) => o.code.includes(q) || o.label.toUpperCase().includes(q)
    );
    return matches.length > 0 ? matches : options;
  }, [options, value]);

  const normalize = (raw: string) =>
    raw
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6);

  return (
    <div className={`relative flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="tm-label text-[var(--tm-text-secondary)] px-1"
        >
          {label}
        </label>
      )}
      <div
        ref={inputBoxRef}
        className={[
          'tm-glass-surface rounded-[18px] flex items-center gap-1 transition-all duration-150',
          'focus-within:border-[var(--tm-accent)]',
          compact ? 'min-h-[44px] px-3' : 'min-h-[48px] px-3.5',
        ].join(' ')}
      >
        <input
          id={inputId}
          type="text"
          value={value}
          placeholder={placeholder}
          maxLength={6}
          autoComplete="off"
          onFocus={(e) => {
            e.target.select();
            setDropdownOpen(true);
          }}
          onChange={(e) => {
            onChange(normalize(e.target.value));
            setDropdownOpen(true);
          }}
          className="w-full min-w-0 bg-transparent text-[15px] font-bold tracking-[0.02em] uppercase text-[var(--tm-text)] placeholder:text-[var(--tm-text-secondary)]/60 outline-none"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Choose currency"
          onClick={() => setDropdownOpen((prev) => !prev)}
          className="inline-flex items-center justify-center w-9 h-9 -mr-1.5 rounded-full text-[var(--tm-text-secondary)] hover:text-[var(--tm-text)] cursor-pointer shrink-0"
        >
          <ChevronDown
            size={16}
            strokeWidth={2}
            className={`transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      <GlassMenuPortal
        open={dropdownOpen}
        anchorRef={inputBoxRef}
        onClose={() => setDropdownOpen(false)}
        align="left"
        width={196}
        maxHeight={190}
        role="listbox"
        ariaLabel="Currencies"
      >
        {filteredOptions.map((opt) => {
          const isSelected = opt.code === value.trim().toUpperCase();
          const desc = opt.label.includes('—')
            ? opt.label.split('—')[1].trim()
            : 'Custom currency';
          return (
            <button
              key={opt.code}
              type="button"
              role="option"
              aria-selected={isSelected}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(opt.code);
                setDropdownOpen(false);
              }}
              className={[
                'flex items-center gap-2 w-full min-h-[34px] px-2.5 py-1 rounded-[12px] text-left transition-colors cursor-pointer',
                isSelected
                  ? 'bg-[var(--tm-accent-tint)] text-[var(--tm-accent)]'
                  : 'text-[var(--tm-text)] hover:bg-[var(--tm-accent-tint)]',
              ].join(' ')}
            >
              <span className="text-[12.5px] font-extrabold tracking-wide w-9 shrink-0 tabular-nums">
                {opt.code}
              </span>
              <span className="text-[11.5px] font-medium text-[var(--tm-text-secondary)] truncate">
                {desc}
              </span>
            </button>
          );
        })}
      </GlassMenuPortal>
    </div>
  );
};
