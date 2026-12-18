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
            style={
              isSelected
                ? { background: 'var(--surface)', color: 'var(--accent)' }
                : { color: 'var(--ct)' }
            }
            className="flex items-center justify-between gap-2 w-full min-h-[var(--h-btn)] px-3 rounded-[14px] text-left bg-transparent border-0 transition-colors cursor-pointer hover:bg-[var(--surface)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="flex items-center gap-2 min-w-0">
              {opt.icon && <span className="shrink-0">{opt.icon}</span>}
              <span className="min-w-0">
                <span className="block text-[13px] font-bold truncate">
                  {opt.label}
                </span>
                {opt.sublabel && (
                  <span className="block caption truncate">
                    {opt.sublabel}
                  </span>
                )}
              </span>
            </span>
            {isSelected && (
              <Check size={14} strokeWidth={2.5} className="text-[var(--accent)] shrink-0" />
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
          style={open ? { boxShadow: 'inset 0 0 0 1.5px var(--accent)' } : undefined}
          className={[
            'glass g-sec rounded-[var(--r-pill)] min-h-[var(--h-btn)] min-w-0 px-4 py-1.5 flex items-center justify-between gap-2 text-left border-0 transition-shadow cursor-pointer',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span className="min-w-0 flex-1 flex flex-col justify-center">
            {label && (
              <span className="caption text-[10px] font-bold leading-tight mb-0.5">
                {label}
              </span>
            )}
            <span className="text-[14px] font-bold text-[var(--ct)] truncate leading-snug">
              {displayText}
            </span>
          </span>
          <ChevronDown
            size={15}
            strokeWidth={2}
            className={`text-[var(--ct2)] shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180 text-[var(--accent)]' : ''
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
        <label htmlFor={selectId} className="caption font-bold px-1">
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
        style={
          open
            ? {
                borderColor: 'var(--accent)',
                boxShadow: 'inset 0 0 0 1px var(--accent)',
              }
            : undefined
        }
        className={[
          'field w-full flex items-center justify-between gap-2 text-left transition-shadow cursor-pointer',
          compact ? '!h-[var(--h-input)]' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {selectedOption?.icon && (
            <span className="shrink-0">{selectedOption.icon}</span>
          )}
          <span className="font-medium text-[var(--ct)] text-[15px] truncate">
            {displayText}
          </span>
        </span>
        <ChevronDown
          size={15}
          strokeWidth={2}
          className={`text-[var(--ct2)] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[var(--accent)]' : ''
          }`}
        />
      </button>
      {renderMenu()}
    </div>
  );
};
