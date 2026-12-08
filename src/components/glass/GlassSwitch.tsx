import React from 'react';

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
      className={[
        'relative inline-flex items-center justify-center min-w-[52px] min-h-[44px] shrink-0 cursor-pointer',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)] rounded-full',
        'disabled:opacity-50 disabled:pointer-events-none',
      ].join(' ')}
    >
      <span
        className="relative inline-flex items-center w-[52px] h-[32px] rounded-full p-[3px] transition-colors duration-200 ease-out"
        style={{
          backgroundColor: checked ? 'var(--tm-accent)' : 'var(--tm-glass-fill)',
          border: checked
            ? '1px solid rgba(255, 255, 255, 0.25)'
            : '1px solid var(--tm-glass-border)',
          boxShadow: checked
            ? 'inset 0 1px 0 rgba(255, 255, 255, 0.28)'
            : 'inset 0 1px 2px rgba(10, 15, 30, 0.14)',
        }}
      >
        <span
          className="h-[24px] w-[24px] rounded-full bg-white shadow-md transition-transform duration-200"
          style={{
            transform: checked ? 'translateX(20px)' : 'translateX(0px)',
            transitionTimingFunction: 'var(--tm-spring)',
          }}
        />
      </span>
    </button>
  );

  if (!label && !description) {
    return <div className={className}>{toggleButton}</div>;
  }

  return (
    <div
      className={['flex items-center justify-between gap-4 min-h-[44px]', className].join(' ')}
    >
      <div className="min-w-0 flex-1">
        {label && (
          <div className="text-[14px] font-bold text-[var(--tm-text)] leading-snug">
            {label}
          </div>
        )}
        {description && (
          <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] leading-snug mt-0.5">
            {description}
          </div>
        )}
      </div>
      {toggleButton}
    </div>
  );
};
