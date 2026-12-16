import React from 'react';
import { Check, Layers, Moon, Palette, SunMoon, Type } from 'lucide-react';
import {
  ACCENT_PALETTES,
  type TextSizePreference,
  type ThemeModePreference,
} from '../../theme/tokens';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import {
  EL04Segmented,
  EL05Card,
  EL10Switch,
  EL14IconTile,
} from '../../components/glass';
import { SettingsSplitLayout } from './SettingsMasterColumn';

const COLOR_MODE_OPTIONS: Array<{ value: ThemeModePreference; label: string }> = [
  { value: 'system', label: 'Auto' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const TEXT_SIZE_OPTIONS: Array<{ value: TextSizePreference; label: string }> = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Default' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra' },
];

const TEXT_SIZE_LABELS: Record<TextSizePreference, string> = {
  sm: 'Compact (92%)',
  md: 'Default (100%)',
  lg: 'Large (108%)',
  xl: 'Extra large (116%)',
};

const GLASS_PRESETS: Array<{ value: number; label: string }> = [
  { value: 0, label: 'Off' },
  { value: 60, label: 'Subtle' },
  { value: 100, label: 'Iris' },
  { value: 140, label: 'Strong' },
];

export const SettingsAppearanceContent: React.FC = () => {
  const {
    themeMode,
    setThemeMode,
    darkThemeStyle,
    setDarkThemeStyle,
    accentPaletteId,
    setAccentPaletteId,
    materialYouEnabled,
    setMaterialYouEnabled,
    glassIntensity,
    setGlassIntensity,
    textSize,
    setTextSize,
    reduceMotion,
    setReduceMotion,
    effectiveReduceMotion,
    resolvedMode,
  } = useThemePreference();

  const activePalette =
    ACCENT_PALETTES.find((p) => p.id === accentPaletteId) ?? ACCENT_PALETTES[0];
  const isAmoledBlack = darkThemeStyle === 'amoled';
  const barBlurPx = Math.round(25 * (glassIntensity / 100));

  return (
    <div className="grid grid-cols-1 min-[900px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0">
      {/* Card 1: Theme Mode + AMOLED Black Switch (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <SunMoon size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] leading-tight">Theme</h2>
            <p className="caption mt-0.5 truncate">
              {themeMode === 'system'
                ? `Auto · Following device (${resolvedMode})`
                : themeMode === 'light'
                  ? 'Light · Soft grey background'
                  : isAmoledBlack
                    ? 'Dark · AMOLED pure black'
                    : 'Dark · Charcoal slate'}
            </p>
          </div>
        </div>

        {/* Auto / Light / Dark Segmented Control (EL-04) */}
        <EL04Segmented
          options={COLOR_MODE_OPTIONS}
          value={themeMode}
          onChange={setThemeMode}
          fullWidth
          ariaLabel="Color mode"
        />

        <div className="divider" />

        {/* AMOLED Black Option Switch (EL-10) */}
        <div className="rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-8 h-8 rounded-full border border-[var(--divider)] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: isAmoledBlack ? '#000000' : '#111318',
                color: '#FFFFFF',
              }}
              aria-hidden="true"
            >
              <Moon size={14} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-[var(--ct)] leading-snug">
                AMOLED pure black
              </div>
              <div className="caption truncate">
                {themeMode === 'light'
                  ? 'Applies when Dark or Auto dark is active'
                  : isAmoledBlack
                    ? 'True #000000 black background'
                    : 'Soft #111318 dark charcoal'}
              </div>
            </div>
          </div>

          <EL10Switch
            checked={isAmoledBlack}
            onChange={(checked) => setDarkThemeStyle(checked ? 'amoled' : 'dusk')}
            aria-label="AMOLED pure black"
          />
        </div>
      </EL05Card>

      {/* Card 2: Material You Switch & Accent Palettes (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent) 18%, transparent)',
              color: 'var(--accent)',
            }}
          >
            <Palette size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] leading-tight">Accent &amp; Material You</h2>
            <p className="caption mt-0.5 truncate">
              {materialYouEnabled
                ? 'System accent enabled'
                : `${activePalette.name} accent · Plain backgrounds`}
            </p>
          </div>
        </div>

        {/* Material You Switch (EL-10, default OFF = Tripmate blue) */}
        <div className="rounded-[var(--r-field)] bg-[var(--field)] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-4 h-4 rounded-full shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: '0 0 0 4px color-mix(in srgb, var(--accent) 18%, transparent)',
              }}
            />
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-[var(--ct)] leading-snug">
                Material You
              </div>
              <div className="caption truncate">
                {materialYouEnabled
                  ? 'On · Accent synced with system palette'
                  : 'Off · Using Tripmate blue & chosen palette'}
              </div>
            </div>
          </div>

          <EL10Switch
            checked={materialYouEnabled}
            onChange={setMaterialYouEnabled}
            aria-label="Material You"
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="caption font-bold uppercase tracking-wide">
            Accent Palettes
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {ACCENT_PALETTES.map((palette) => {
              const selected = !materialYouEnabled && accentPaletteId === palette.id;
              const primaryHex =
                resolvedMode === 'light' ? palette.lightSwatch : palette.darkSwatch;

              return (
                <button
                  key={palette.id}
                  type="button"
                  onClick={() => {
                    setAccentPaletteId(palette.id);
                    if (materialYouEnabled) {
                      setMaterialYouEnabled(false);
                    }
                  }}
                  aria-pressed={selected}
                  style={
                    selected
                      ? { boxShadow: 'inset 0 0 0 1.5px var(--accent)' }
                      : undefined
                  }
                  className={[
                    'rounded-[var(--r-field)] bg-[var(--field)] px-2.5 py-3 min-h-[82px] flex flex-col items-center justify-center gap-2 text-center transition-all duration-150 cursor-pointer active:scale-[0.97]',
                    materialYouEnabled ? 'opacity-65 hover:opacity-100' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {/* Tri-tone circular swatch */}
                  <div className="relative w-9 h-9 rounded-full overflow-hidden border border-[var(--divider)] grid grid-cols-2 grid-rows-2 shrink-0">
                    <span
                      className="col-span-2"
                      style={{ backgroundColor: primaryHex }}
                    />
                    <span style={{ backgroundColor: palette.containerHex }} />
                    <span style={{ backgroundColor: palette.secondaryHex }} />
                    {selected && (
                      <span
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.22)' }}
                      >
                        <Check size={15} strokeWidth={2.75} className="text-white" />
                      </span>
                    )}
                  </div>

                  <span
                    className={[
                      'text-[12.5px] font-bold truncate max-w-full leading-tight',
                      selected ? 'text-[var(--accent)]' : 'text-[var(--ct)]',
                    ].join(' ')}
                  >
                    {palette.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </EL05Card>

      {/* Card 3: Glass Intensity / Blur Strength (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent) 18%, transparent)',
              color: 'var(--accent)',
            }}
          >
            <Layers size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] leading-tight">Glass Intensity</h2>
            <p className="caption mt-0.5 tabular-nums truncate">
              {glassIntensity === 0
                ? 'Frosted blur off (0px)'
                : `${glassIntensity}% blur strength (${barBlurPx}px bars)`}
            </p>
          </div>
        </div>

        {/* Interactive Frosted Preview */}
        <div
          className="relative overflow-hidden rounded-[var(--r-field)] p-3.5 border border-[var(--divider)]"
          style={{
            background:
              'linear-gradient(125deg, color-mix(in srgb, var(--accent) 42%, transparent) 0%, color-mix(in srgb, var(--thm-6, #6A1B9A) 36%, transparent) 55%, color-mix(in srgb, var(--cat-transit, #14A39A) 38%, transparent) 100%)',
          }}
        >
          <div className="glass g-bar rounded-[18px] px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-[var(--ct)] truncate">
                Liquid Glass Preview
              </div>
              <div className="caption tabular-nums truncate">
                Surface blur {Math.round(22 * (glassIntensity / 100))}px · Sheet{' '}
                {Math.round(40 * (glassIntensity / 100))}px
              </div>
            </div>
            <span className="text-[14px] font-extrabold text-[var(--accent)] tabular-nums shrink-0">
              {glassIntensity}%
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="glass-intensity-slider"
              className="caption font-bold uppercase tracking-wide"
            >
              Blur Strength
            </label>
            <span className="text-[13px] font-extrabold text-[var(--ct)] tabular-nums">
              {glassIntensity}%
            </span>
          </div>
          <input
            id="glass-intensity-slider"
            type="range"
            min={0}
            max={150}
            step={5}
            value={glassIntensity}
            onChange={(e) => setGlassIntensity(Number(e.target.value))}
            aria-label="Glass blur intensity percentage"
            className="w-full h-7 cursor-pointer accent-[var(--accent)]"
          />
          <div className="grid grid-cols-4 gap-2">
            {GLASS_PRESETS.map((preset) => {
              const selected = glassIntensity === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setGlassIntensity(preset.value)}
                  aria-pressed={selected}
                  style={
                    selected
                      ? { boxShadow: 'inset 0 0 0 1.5px var(--accent)' }
                      : undefined
                  }
                  className={[
                    'rounded-[var(--r-field)] bg-[var(--field)] px-2 py-2 min-h-[var(--h-btn)] text-[12px] font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap',
                    selected ? 'text-[var(--accent)]' : 'text-[var(--ct2)] hover:text-[var(--ct)]',
                  ].join(' ')}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </EL05Card>

      {/* Card 4: Accessibility — Text Size & Reduce Motion (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile
            style={{
              backgroundColor: 'color-mix(in srgb, var(--thm-4, #2E7D32) 18%, transparent)',
              color: 'var(--thm-4, #2E7D32)',
            }}
          >
            <Type size={18} strokeWidth={2} />
          </EL14IconTile>
          <div className="min-w-0">
            <h2 className="label text-[var(--ct)] leading-tight">Accessibility</h2>
            <p className="caption mt-0.5 truncate">
              {TEXT_SIZE_LABELS[textSize]} ·{' '}
              {effectiveReduceMotion ? 'Reduced motion' : 'Standard motion'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="caption font-bold uppercase tracking-wide">Text Size</span>
          <EL04Segmented
            options={TEXT_SIZE_OPTIONS}
            value={textSize}
            onChange={setTextSize}
            fullWidth
            ariaLabel="Text size"
          />
          <p className="caption px-0.5">
            Scales titles, body copy, and captions smoothly across all screens.
          </p>
        </div>

        <div className="divider" />

        <EL10Switch
          checked={reduceMotion}
          onChange={setReduceMotion}
          label="Reduce motion"
          description={
            !reduceMotion && effectiveReduceMotion
              ? 'Also active automatically via device accessibility settings'
              : 'Minimize page transitions, glass animations, and spring motion'
          }
        />
      </EL05Card>
    </div>
  );
};

export const SettingsAppearancePage: React.FC = () => (
  <SettingsSplitLayout activeSection="appearance">
    <SettingsAppearanceContent />
  </SettingsSplitLayout>
);

