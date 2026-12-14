import React from 'react';
import { Check } from 'lucide-react';

/**
 * EL-11 Checkbox
 * Uses tripmate-iris-theme.css `.checkbox` and `.checkbox.on`.
 */
export interface GlassCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export const GlassCheckbox: React.FC<GlassCheckboxProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
  ariaLabel,
  className = '',
}) => {
  return (
    <label
      className={[
        'inline-flex items-center gap-2 min-h-[var(--h-btn)] min-w-[var(--h-btn)] cursor-pointer select-none',
        disabled ? 'opacity-40 pointer-events-none' : '',
        className,
      ].join(' ')}
    >
      <span className="relative inline-flex items-center justify-center w-[var(--h-btn)] h-[var(--h-btn)] -m-2.5 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-label={ariaLabel}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={[
            'checkbox inline-flex items-center justify-center transition-colors duration-150',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent)]',
            checked ? 'on' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {checked && <Check size={14} strokeWidth={2.5} />}
        </span>
      </span>
      {label && <span className="text-[14px] text-[var(--ct)]">{label}</span>}
    </label>
  );
};

export const EL11Checkbox = GlassCheckbox;
