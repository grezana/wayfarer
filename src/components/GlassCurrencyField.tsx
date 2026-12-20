import React, { useId, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { GlassMenuPortal } from './glass';
import { CURRENCIES } from '../features/trips/tripCovers';
import { readStoredDefaultCurrencySync } from '../db/settingsStorage';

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
  placeholder,
  extraCodes = [],
  excludeCodes = [],
  className = '',
  compact = false,
}) => {
  const effectivePlaceholder = placeholder ?? readStoredDefaultCurrencySync();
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
        <label htmlFor={inputId} className="caption font-bold px-1">
          {label}
        </label>
      )}
      <div
        ref={inputBoxRef}
        style={
          dropdownOpen
            ? {
                borderColor: 'var(--accent)',
                boxShadow: 'inset 0 0 0 1px var(--accent)',
              }
            : undefined
        }
        className={[
          'field flex items-center gap-1 transition-shadow focus-within:shadow-[inset_0_0_0_1px_var(--accent)]',
          compact ? '!h-[var(--h-input)] !px-3' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <input
          id={inputId}
          type="text"
          value={value}
          placeholder={effectivePlaceholder}
          aria-label={label || 'Currency'}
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
          className="w-full min-w-0 bg-transparent font-bold tracking-[0.02em] uppercase text-[var(--ct)] placeholder:text-[var(--ct2)] text-[16px] outline-none focus:outline-none focus-visible:outline-none" // 16px prevents iOS focus zoom
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Choose currency"
          onClick={() => setDropdownOpen((prev) => !prev)}
          className="touch-target-44 inline-flex items-center justify-center w-8 h-8 -mr-1.5 rounded-full bg-transparent border-0 text-[var(--ct2)] hover:text-[var(--ct)] cursor-pointer shrink-0"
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
        width={200}
        maxHeight={200}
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
              style={
                isSelected
                  ? { background: 'var(--surface)', color: 'var(--accent)' }
                  : { color: 'var(--ct)' }
              }
              className="flex items-center gap-2 w-full min-h-[var(--h-btn)] px-3 rounded-[14px] text-left bg-transparent border-0 transition-colors cursor-pointer hover:bg-[var(--surface)]"
            >
              <span className="text-[13px] font-extrabold tracking-wide w-9 shrink-0 tabular-nums">
                {opt.code}
              </span>
              <span className="caption truncate">
                {desc}
              </span>
            </button>
          );
        })}
      </GlassMenuPortal>
    </div>
  );
};
