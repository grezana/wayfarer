import React from 'react';
import { Check } from 'lucide-react';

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
        'inline-flex items-center gap-2 min-h-[44px] min-w-[44px] cursor-pointer select-none',
        disabled ? 'opacity-50 pointer-events-none' : '',
        className,
      ].join(' ')}
    >
      <span className="relative inline-flex items-center justify-center w-[44px] h-[44px] -m-2.5 shrink-0">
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
            'inline-flex items-center justify-center w-[22px] h-[22px] rounded-[7px] transition-all duration-150 ease-out',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--tm-accent)]',
            'peer-active:scale-90',
          ].join(' ')}
          style={{
            backgroundColor: checked ? 'var(--tm-accent)' : 'var(--tm-glass-fill)',
            color: 'var(--tm-on-accent)',
            border: checked
              ? '1px solid var(--tm-accent)'
              : '1.5px solid var(--tm-text-secondary)',
            boxShadow: checked
              ? 'inset 0 1px 0 rgba(255, 255, 255, 0.25)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.16)',
          }}
        >
          {checked && <Check size={14} strokeWidth={2.5} />}
        </span>
      </span>
      {label && (
        <span className="text-[14px] font-medium text-[var(--tm-text)]">{label}</span>
      )}
    </label>
  );
};
