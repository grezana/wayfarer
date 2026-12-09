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
    fontStyleId,
    setFontStyleId,
    materialYouEnabled,
    setMaterialYouEnabled,
  } = useThemePreference();

  return (
    <div className="grid grid-cols-1 min-[1101px]:grid-cols-2 gap-5 min-[1101px]:gap-[28px] items-start min-w-0">
      {/* Theme & Color Mode Card (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-5 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <Palette size={18} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="section text-[var(--t)]">
            Theme &amp; Color Mode
          </h2>
        </div>

        {/* Color Mode Segment (EL-04) */}
        <div className="flex flex-col gap-2">
          <span className="label">Color Mode</span>
          <EL04Segmented
            options={COLOR_MODE_OPTIONS}
            value={themeMode}
            onChange={setThemeMode}
            fullWidth
            ariaLabel="Color mode"
          />
        </div>

        {/* Dark Theme Tiles: Dusk / AMOLED Black */}
        <div className="flex flex-col gap-2">
          <span className="label">Dark Theme</span>
          <div className="grid grid-cols-2 gap-3">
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
                  className="glass rounded-[var(--r-tile)] p-3 min-h-[72px] flex items-center gap-3 text-left transition-all duration-150 cursor-pointer active:scale-[0.98]"
                >
                  <div
                    className="w-10 h-10 rounded-[14px] border border-[var(--glass-b)] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: styleOption.bgHex }}
                  >
                    <div
                      className="w-5 h-5 rounded-[7px] border border-[var(--glass-b)] flex items-center justify-center"
                      style={{ backgroundColor: styleOption.surfaceHex }}
                    >
                      {selected && (
                        <Check
                          size={12}
                          strokeWidth={2.5}
                          style={{ color: 'var(--a)' }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className={[
                        'text-[14px] font-bold truncate leading-snug',
                        selected ? 'text-[var(--a)]' : 'text-[var(--t)]',
                      ].join(' ')}
                    >
                      {styleOption.name}
                    </div>
                    <div className="text-[11px] font-medium text-[var(--t2)] truncate mt-0.5">
                      {styleOption.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Material You Accent Switch (EL-10) */}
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
                Material You accent
              </div>
              <div className="text-[12px] font-medium text-[var(--t2)] truncate">
                {materialYouEnabled
                  ? 'On - synced with system dynamic palette'
                  : 'Off - using Tripmate blue'}
              </div>
            </div>
          </div>

          <EL10Switch
            checked={materialYouEnabled}
            onChange={setMaterialYouEnabled}
            aria-label="Material You accent"
          />
        </div>
      </EL05Card>

      {/* Font Style Card (EL-05) */}
      <EL05Card padding="lg" className="flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-3">
          <EL14IconTile>
            <Type size={18} strokeWidth={2} />
          </EL14IconTile>
          <h2 className="section text-[var(--t)]">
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
                style={
                  selected
                    ? {
                        background: 'var(--tint)',
                        borderColor: 'var(--a)',
                        borderWidth: 2,
                      }
                    : undefined
                }
                className="glass rounded-[var(--r-tile)] p-3.5 min-h-[82px] flex flex-col justify-between text-left transition-all duration-150 cursor-pointer active:scale-[0.98]"
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={[
                      'text-[20px] font-bold leading-none',
                      selected ? 'text-[var(--a)]' : 'text-[var(--t)]',
                    ].join(' ')}
                    style={{ fontFamily: font.headingFamily }}
                  >
                    Aa
                  </span>
                  {selected && (
                    <Check
                      size={15}
                      strokeWidth={2.5}
                      style={{ color: 'var(--a)' }}
                    />
                  )}
                </div>

                <div className="mt-2 min-w-0">
                  <div
                    className={[
                      'text-[13px] font-bold truncate',
                      selected ? 'text-[var(--a)]' : 'text-[var(--t)]',
                    ].join(' ')}
                  >
                    {font.name}
                  </div>
                  <div
                    className="text-[11px] font-medium text-[var(--t2)] truncate"
                    style={{ fontFamily: font.bodyFamily }}
                  >
                    {font.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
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
