import React from 'react';
import { Check, Palette, Type } from 'lucide-react';
import {
  DARK_THEME_STYLES,
  FONT_STYLES,
  type DarkThemeStyle,
  type ThemeModePreference,
} from '../../theme/tokens';
import { useThemePreference } from '../../theme/ThemePreferenceContext';
import {
  GlassCard,
  GlassSegmentedControl,
  GlassSwitch,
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
    fontStyleId,
    setFontStyleId,
    materialYouEnabled,
    setMaterialYouEnabled,
  } = useThemePreference();

  return (
    <div className="grid grid-cols-1 min-[1101px]:grid-cols-2 gap-4 items-start min-w-0">
      {/* Theme & Color Mode Card */}
      <GlassCard padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
            }}
          >
            <Palette size={18} strokeWidth={2} />
          </span>
          <h2
            className="text-[17px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            Theme &amp; Color Mode
          </h2>
        </div>

        {/* Color Mode Segment */}
        <div className="flex flex-col gap-2">
          <span className="tm-label text-[var(--tm-text-secondary)]">Color Mode</span>
          <GlassSegmentedControl
            options={COLOR_MODE_OPTIONS}
            value={themeMode}
            onChange={setThemeMode}
            fullWidth
            aria-label="Color mode"
          />
        </div>

        {/* Dark Theme Tiles: Dusk / AMOLED Black */}
        <div className="flex flex-col gap-2">
          <span className="tm-label text-[var(--tm-text-secondary)]">Dark Theme</span>
          <div className="grid grid-cols-2 gap-3">
            {DARK_THEME_STYLES.map((styleOption) => {
              const selected = darkThemeStyle === styleOption.id;
              return (
                <button
                  key={styleOption.id}
                  type="button"
                  onClick={() => setDarkThemeStyle(styleOption.id as DarkThemeStyle)}
                  aria-pressed={selected}
                  className={[
                    'tm-glass-surface rounded-[20px] p-3 min-h-[70px] flex items-center gap-3 text-left transition-all duration-150 cursor-pointer active:scale-[0.98]',
                    selected
                      ? 'border-2 border-[var(--tm-accent)] bg-[var(--tm-accent-tint)]'
                      : 'hover:bg-[var(--tm-glass-fill-hover)]',
                  ].join(' ')}
                >
                  <div
                    className="w-10 h-10 rounded-[12px] border border-white/20 flex items-center justify-center shrink-0"
                    style={{ backgroundColor: styleOption.bgHex }}
                  >
                    <div
                      className="w-5 h-5 rounded-[7px] border border-white/15 flex items-center justify-center"
                      style={{ backgroundColor: styleOption.surfaceHex }}
                    >
                      {selected && (
                        <Check
                          size={12}
                          strokeWidth={2.5}
                          className="text-[var(--tm-accent)]"
                        />
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className={[
                        'text-[14px] font-bold truncate leading-snug',
                        selected ? 'text-[var(--tm-accent)]' : 'text-[var(--tm-text)]',
                      ].join(' ')}
                    >
                      {styleOption.name}
                    </div>
                    <div className="text-[11px] font-medium text-[var(--tm-text-secondary)] truncate mt-0.5">
                      {styleOption.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Material You Accent Switch */}
        <div className="tm-glass-surface rounded-[20px] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-4 h-4 rounded-full shrink-0"
              style={{
                backgroundColor: 'var(--tm-accent)',
                boxShadow: '0 0 0 4px var(--tm-accent-tint)',
              }}
            />
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-[var(--tm-text)]">
                Material You accent
              </div>
              <div className="text-[12px] font-medium text-[var(--tm-text-secondary)] truncate">
                {materialYouEnabled
                  ? 'On - synced with system dynamic palette'
                  : 'Off - using Tripmate blue'}
              </div>
            </div>
          </div>

          <GlassSwitch
            checked={materialYouEnabled}
            onChange={setMaterialYouEnabled}
            aria-label="Material You accent"
          />
        </div>
      </GlassCard>

      {/* Font Style Card */}
      <GlassCard padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
            }}
          >
            <Type size={18} strokeWidth={2} />
          </span>
          <h2
            className="text-[17px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            Font Style
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 min-[1101px]:grid-cols-2 gap-2.5">
          {FONT_STYLES.map((font) => {
            const selected = fontStyleId === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => setFontStyleId(font.id)}
                aria-pressed={selected}
                className={[
                  'tm-glass-surface rounded-[20px] p-3.5 min-h-[82px] flex flex-col justify-between text-left transition-all duration-150 cursor-pointer active:scale-[0.98]',
                  selected
                    ? 'border-2 border-[var(--tm-accent)] bg-[var(--tm-accent-tint)]'
                    : 'hover:bg-[var(--tm-glass-fill-hover)]',
                ].join(' ')}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={[
                      'text-[20px] font-bold leading-none',
                      selected ? 'text-[var(--tm-accent)]' : 'text-[var(--tm-text)]',
                    ].join(' ')}
                    style={{ fontFamily: font.headingFamily }}
                  >
                    Aa
                  </span>
                  {selected && (
                    <Check
                      size={15}
                      strokeWidth={2.5}
                      className="text-[var(--tm-accent)]"
                    />
                  )}
                </div>

                <div className="mt-2 min-w-0">
                  <div
                    className={[
                      'text-[13px] font-bold truncate',
                      selected ? 'text-[var(--tm-accent)]' : 'text-[var(--tm-text)]',
                    ].join(' ')}
                  >
                    {font.name}
                  </div>
                  <div
                    className="text-[11px] font-medium text-[var(--tm-text-secondary)] truncate"
                    style={{ fontFamily: font.bodyFamily }}
                  >
                    {font.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};

export const SettingsAppearancePage: React.FC = () => (
  <SettingsSplitLayout activeSection="appearance">
    <SettingsAppearanceContent />
  </SettingsSplitLayout>
);
