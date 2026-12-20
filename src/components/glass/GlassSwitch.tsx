import React from 'react';
import { haptic } from '../../native/native';

/**
 * EL-10 Switch
 * Uses tripmate-iris-theme.css `.switch` and `.switch.on`.
 */
export interface GlassSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

export const GlassSwitch: React.FC<GlassSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className = '',
  'aria-label': ariaLabel,
}) => {
  const toggleButton = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? (label ? undefined : 'Toggle switch')}
      disabled={disabled}
      onClick={() => {
        haptic(8);
        onChange(!checked);
      }}
      className="pressable inline-flex items-center justify-center min-w-[var(--sw-w)] min-h-[var(--h-btn)] shrink-0 bg-transparent border-0 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
    >
      <span
        aria-hidden="true"
        className={['switch', checked ? 'on' : ''].filter(Boolean).join(' ')}
      />
    </button>
  );

  if (!label && !description) {
    return <div className={className}>{toggleButton}</div>;
  }

  return (
    <div className={['flex items-center justify-between gap-4 min-h-[var(--h-btn)]', className].join(' ')}>
      <div className="min-w-0 flex-1">
        {label && (
          <div className="text-[14px] font-bold text-[var(--ct)] leading-snug">{label}</div>
        )}
        {description && (
          <div className="caption leading-snug mt-0.5">{description}</div>
        )}
      </div>
      {toggleButton}
    </div>
  );
};

export const EL10Switch = GlassSwitch;
