import React, { useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { GlassMenuPortal } from './GlassMenuPortal';

export interface GlassSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface GlassSelectProps {
  value: string;
  onChange: (nextValue: string) => void;
  options: GlassSelectOption[];
  label?: string;
  placeholder?: string;
  ariaLabel?: string;
  id?: string;
  variant?: 'pill' | 'field';
  className?: string;
  menuMaxWidth?: number;
  menuMaxHeight?: number;
  compact?: boolean;
}

export const GlassSelect: React.FC<GlassSelectProps> = ({
  value,
  onChange,
  options,
  label,
  placeholder = 'Select...',
  ariaLabel,
  id,
  variant = 'field',
  className = '',
  menuMaxWidth = 248,
  menuMaxHeight = 220,
  compact = false,
}) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = selectedOption?.label ?? placeholder;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen((prev) => !prev);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
    }
  };

  const renderMenu = () => (
    <GlassMenuPortal
      open={open}
      anchorRef={triggerRef}
      onClose={() => setOpen(false)}
      align="stretch"
      maxWidth={menuMaxWidth}
      maxHeight={menuMaxHeight}
      role="listbox"
      ariaLabel={ariaLabel || label || 'Options'}
    >
      {options.map((opt) => {
        const isSelected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="option"
            disabled={opt.disabled}
            aria-selected={isSelected}
            onClick={() => {
              onChange(opt.value);
              setOpen(false);
            }}
            className={[
              'flex items-center justify-between gap-2 w-full min-h-[34px] px-2.5 py-1 rounded-[12px] text-left transition-colors cursor-pointer',
              'disabled:opacity-45 disabled:cursor-not-allowed',
              isSelected
                ? 'bg-[var(--tint)] text-[var(--a)]'
                : 'text-[var(--t)] hover:bg-[var(--tint)]',
            ].join(' ')}
          >
            <span className="flex items-center gap-2 min-w-0">
              {opt.icon && <span className="shrink-0">{opt.icon}</span>}
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold truncate">
                  {opt.label}
                </span>
                {opt.sublabel && (
                  <span className="block text-[11px] font-medium text-[var(--t2)] truncate">
                    {opt.sublabel}
                  </span>
                )}
              </span>
            </span>
            {isSelected && (
              <Check size={13} strokeWidth={2.5} className="text-[var(--a)] shrink-0" />
            )}
          </button>
        );
      })}
    </GlassMenuPortal>
  );

  if (variant === 'pill') {
    return (
      <>
        <button
          ref={triggerRef}
          id={selectId}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={ariaLabel || label}
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={handleKeyDown}
          style={open ? { borderColor: 'var(--a)' } : undefined}
          className={[
            'glass rounded-[var(--r-pill)] min-h-[44px] min-w-0 px-4 py-1.5 flex items-center justify-between gap-2 text-left transition-all duration-150 cursor-pointer',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span className="min-w-0 flex-1 flex flex-col justify-center">
            {label && (
              <span className="label text-[9.5px] leading-tight mb-0.5">
                {label}
              </span>
            )}
            <span className="text-[14px] font-bold text-[var(--t)] truncate leading-snug">
              {displayText}
            </span>
          </span>
          <ChevronDown
            size={15}
            strokeWidth={2}
            className={`text-[var(--t2)] shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180 text-[var(--a)]' : ''
            }`}
          />
        </button>
        {renderMenu()}
      </>
    );
  }

  return (
    <div className={['flex flex-col gap-1.5', className].filter(Boolean).join(' ')}>
      {label && (
        <label
          htmlFor={selectId}
          className="label px-1"
        >
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel || label}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        style={open ? { borderColor: 'var(--a)' } : undefined}
        className={[
          'glass rounded-[var(--r-input)] w-full flex items-center justify-between gap-2 text-left transition-all duration-150 cursor-pointer',
          compact ? 'px-3.5 min-h-[46px] h-[46px]' : 'px-4 min-h-[48px]',
        ].join(' ')}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {selectedOption?.icon && (
            <span className="shrink-0">{selectedOption.icon}</span>
          )}
          <span
            className={[
              'font-medium text-[var(--t)] truncate',
              compact ? 'text-[14px]' : 'text-[15px]',
            ].join(' ')}
          >
            {displayText}
          </span>
        </span>
        <ChevronDown
          size={15}
          strokeWidth={2}
          className={`text-[var(--t2)] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[var(--a)]' : ''
          }`}
        />
      </button>
      {renderMenu()}
    </div>
  );
};
