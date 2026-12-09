import React from 'react';
import { Check, Palette, SunMoon } from 'lucide-react';
import {
  ACCENT_PALETTES,
  DARK_THEME_STYLES,
  type DarkThemeStyle,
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
    resolvedMode,
  } = useThemePreference();

  const activePalette =
    ACCENT_PALETTES.find((p) => p.id === accentPaletteId) ?? ACCENT_PALETTES[0];

  return (
    <div className="grid grid-cols-1 min-[1101px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0">
      {/* Card 1: Color Mode (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <SunMoon size={18} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="section text-[var(--t)]">Color Mode</h2>
        </div>

        {/* Auto / Light / Dark Segmented Control (EL-04) */}
        <EL04Segmented
          options={COLOR_MODE_OPTIONS}
          value={themeMode}
          onChange={setThemeMode}
          fullWidth
          ariaLabel="Color mode"
        />

        {/* Compact Dusk & AMOLED Cards for Dark Mode */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Dark Mode Style</span>
            {themeMode === 'light' && (
              <span className="text-[11px] font-medium text-[var(--t2)]">
                Applies in Dark / Auto
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {DARK_THEME_STYLES.map((styleOption) => {
              const selected = darkThemeStyle === styleOption.id;
              return (
                <button
                  key={styleOption.id}
                  type="button"
                  onClick={() => setDarkThemeStyle(styleOption.id as DarkThemeStyle)}
                  aria-pressed={selected}
                  style={
                    selected
                      ? {
                          background: 'var(--tint)',
                          borderColor: 'var(--a)',
                          borderWidth: 2,
                        }
                      : undefined
                  }
                  className="glass rounded-[var(--r-tile)] p-2.5 min-h-[58px] flex items-center gap-2.5 text-left transition-all duration-150 cursor-pointer active:scale-[0.98]"
                >
                  <div
                    className="w-8 h-8 rounded-[11px] border border-[var(--glass-b)] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: styleOption.bgHex }}
                  >
                    <div
                      className="w-4 h-4 rounded-[5px] border border-[var(--glass-b)] flex items-center justify-center"
                      style={{ backgroundColor: styleOption.surfaceHex }}
                    >
                      {selected && (
                        <Check
                          size={11}
                          strokeWidth={2.75}
                          style={{ color: 'var(--a)' }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className={[
                        'text-[13.5px] font-bold truncate leading-tight',
                        selected ? 'text-[var(--a)]' : 'text-[var(--t)]',
                      ].join(' ')}
                    >
                      {styleOption.name}
                    </div>
                    <div className="text-[11px] font-medium text-[var(--t2)] truncate mt-0.5 leading-tight">
                      {styleOption.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </EL05Card>

      {/* Card 2: Themes — 6 Material You Palettes + Auto Material You Switch (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <Palette size={18} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="section text-[var(--t)]">Themes</h2>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="label">Material You Palettes</span>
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
                      ? {
                          background: 'var(--tint)',
                          borderColor: 'var(--a)',
                          borderWidth: 2,
                        }
                      : undefined
                  }
                  className={[
                    'glass rounded-[var(--r-tile)] px-2.5 py-3 min-h-[82px] flex flex-col items-center justify-center gap-2 text-center transition-all duration-150 cursor-pointer active:scale-[0.97]',
                    materialYouEnabled ? 'opacity-65 hover:opacity-100' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {/* Material You tri-tone circular swatch */}
                  <div className="relative w-9 h-9 rounded-full overflow-hidden border border-[var(--glass-b)] grid grid-cols-2 grid-rows-2 shrink-0">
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
                      selected ? 'text-[var(--a)]' : 'text-[var(--t)]',
                    ].join(' ')}
                  >
                    {palette.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Auto Material You Accent Switch (EL-10) */}
        <div className="glass rounded-[var(--r-tile)] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-4 h-4 rounded-full shrink-0"
              style={{
                backgroundColor: 'var(--a)',
                boxShadow: '0 0 0 4px var(--tint)',
              }}
            />
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-[var(--t)]">
                Auto Material You
              </div>
              <div className="text-[12px] font-medium text-[var(--t2)] truncate">
                {materialYouEnabled
                  ? 'On · Matched with device accent'
                  : `Off · Using ${activePalette.name} palette`}
              </div>
            </div>
          </div>

          <EL10Switch
            checked={materialYouEnabled}
            onChange={setMaterialYouEnabled}
            aria-label="Auto Material You"
          />
        </div>
      </EL05Card>
    </div>
  );
};

export const SettingsAppearancePage: React.FC = () => (
  <SettingsSplitLayout activeSection="appearance">
    <SettingsAppearanceContent />
  </SettingsSplitLayout>
);
