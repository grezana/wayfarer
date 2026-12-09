import React from 'react';

/**
 * EL-10 Switch
 * Uses tripmate-theme.css `.switch` and `.switch--off`.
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
      onClick={() => onChange(!checked)}
      className="inline-flex items-center justify-center min-w-[52px] min-h-[44px] shrink-0 cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
    >
      <span
        aria-hidden="true"
        className={['switch', checked ? '' : 'switch--off'].filter(Boolean).join(' ')}
      />
    </button>
  );

  if (!label && !description) {
    return <div className={className}>{toggleButton}</div>;
  }

  return (
    <div className={['flex items-center justify-between gap-4 min-h-[44px]', className].join(' ')}>
      <div className="min-w-0 flex-1">
        {label && (
          <div className="text-[14px] font-bold text-[var(--t)] leading-snug">{label}</div>
        )}
        {description && (
          <div className="text-[12px] text-[var(--t2)] leading-snug mt-0.5">{description}</div>
        )}
      </div>
      {toggleButton}
    </div>
  );
};

export const EL10Switch = GlassSwitch;
