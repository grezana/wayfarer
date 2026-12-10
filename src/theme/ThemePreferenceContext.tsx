import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import {
  ACCENT_PALETTES,
  DARK_THEME_STYLES,
  DEFAULT_SYSTEM_ACCENT_HEX,
  applyThemeCssVariables,
  detectSystemAccentColor,
  getBackgroundColorForMode,
  type AccentPaletteId,
  type DarkThemeStyle,
  type ThemeModePreference,
} from './tokens';

const MODE_STORAGE_KEY = 'tripmate_theme_mode';
const LEGACY_MODE_STORAGE_KEY = 'wayfarer_theme_mode';
const DARK_STYLE_STORAGE_KEY = 'tripmate_dark_style';
const ACCENT_PALETTE_STORAGE_KEY = 'tripmate_accent_palette';
const MATERIAL_YOU_STORAGE_KEY = 'tripmate_material_you_accent';

interface ThemePreferenceContextValue {
  themeMode: ThemeModePreference;
  setThemeMode: (mode: ThemeModePreference) => void;
  darkThemeStyle: DarkThemeStyle;
  setDarkThemeStyle: (style: DarkThemeStyle) => void;
  accentPaletteId: AccentPaletteId;
  setAccentPaletteId: (id: AccentPaletteId) => void;
  materialYouEnabled: boolean;
  setMaterialYouEnabled: (enabled: boolean) => void;
  systemAccentHex: string;
  resolvedMode: 'light' | 'dark';
  systemPrefersDark: boolean;
}

const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(null);

function readStoredMode(): ThemeModePreference {
  try {
    const val =
      localStorage.getItem(MODE_STORAGE_KEY) ??
      localStorage.getItem(LEGACY_MODE_STORAGE_KEY);
    if (val === 'system' || val === 'light' || val === 'dark') {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'system';
}

function readStoredDarkStyle(): DarkThemeStyle {
  try {
    const val = localStorage.getItem(DARK_STYLE_STORAGE_KEY);
    if (val && DARK_THEME_STYLES.some((s) => s.id === val)) {
      return val as DarkThemeStyle;
    }
  } catch {
    // ignore storage errors
  }
  return 'dusk';
}

function readStoredAccentPalette(): AccentPaletteId {
  try {
    const val = localStorage.getItem(ACCENT_PALETTE_STORAGE_KEY);
    if (val && ACCENT_PALETTES.some((p) => p.id === val)) {
      return val as AccentPaletteId;
    }
  } catch {
    // ignore storage errors
  }
  return 'ocean';
}

function readStoredMaterialYou(): boolean {
  try {
    const val = localStorage.getItem(MATERIAL_YOU_STORAGE_KEY);
    return val === 'true';
  } catch {
    // ignore storage errors
  }
  return false;
}

export const ThemePreferenceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const [themeMode, setThemeModeState] = useState<ThemeModePreference>(readStoredMode);
  const [darkThemeStyle, setDarkThemeStyleState] =
    useState<DarkThemeStyle>(readStoredDarkStyle);
  const [accentPaletteId, setAccentPaletteIdState] =
    useState<AccentPaletteId>(readStoredAccentPalette);
  const [materialYouEnabled, setMaterialYouEnabledState] =
    useState<boolean>(readStoredMaterialYou);
  const [systemAccentHex, setSystemAccentHex] = useState<string>(DEFAULT_SYSTEM_ACCENT_HEX);

  const setThemeMode = (mode: ThemeModePreference) => {
    setThemeModeState(mode);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  };

  const setDarkThemeStyle = (style: DarkThemeStyle) => {
    setDarkThemeStyleState(style);
    try {
      localStorage.setItem(DARK_STYLE_STORAGE_KEY, style);
    } catch {
      // ignore
    }
  };

  const setAccentPaletteId = (id: AccentPaletteId) => {
    setAccentPaletteIdState(id);
    try {
      localStorage.setItem(ACCENT_PALETTE_STORAGE_KEY, id);
    } catch {
      // ignore
    }
  };

  const setMaterialYouEnabled = (enabled: boolean) => {
    setMaterialYouEnabledState(enabled);
    try {
      localStorage.setItem(MATERIAL_YOU_STORAGE_KEY, String(enabled));
    } catch {
      // ignore
    }
  };

  const resolvedMode: 'light' | 'dark' =
    themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;

  useEffect(() => {
    if (!materialYouEnabled) {
      setSystemAccentHex(DEFAULT_SYSTEM_ACCENT_HEX);
      return;
    }

    const syncAccent = () => {
      const detected = detectSystemAccentColor();
      setSystemAccentHex((prev) => (prev === detected ? prev : detected));
    };

    syncAccent();
    window.addEventListener('focus', syncAccent);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncAccent();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', syncAccent);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [resolvedMode, materialYouEnabled]);

  useLayoutEffect(() => {
    applyThemeCssVariables({
      themeMode,
      mode: resolvedMode,
      darkStyle: darkThemeStyle,
      materialYouEnabled,
      systemAccentHex,
      accentPaletteId,
    });

    const bgHex = getBackgroundColorForMode(
      resolvedMode,
      darkThemeStyle,
      materialYouEnabled,
      systemAccentHex,
      accentPaletteId
    );
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', bgHex);
    }
  }, [
    themeMode,
    resolvedMode,
    darkThemeStyle,
    materialYouEnabled,
    systemAccentHex,
    accentPaletteId,
  ]);

  const value = useMemo<ThemePreferenceContextValue>(
    () => ({
      themeMode,
      setThemeMode,
      darkThemeStyle,
      setDarkThemeStyle,
      accentPaletteId,
      setAccentPaletteId,
      materialYouEnabled,
      setMaterialYouEnabled,
      systemAccentHex,
      resolvedMode,
      systemPrefersDark,
    }),
    [
      themeMode,
      darkThemeStyle,
      accentPaletteId,
      materialYouEnabled,
      systemAccentHex,
      resolvedMode,
      systemPrefersDark,
    ]
  );

  return (
    <ThemePreferenceContext.Provider value={value}>
      {children}
    </ThemePreferenceContext.Provider>
  );
};

export function useThemePreference(): ThemePreferenceContextValue {
  const ctx = useContext(ThemePreferenceContext);
  if (!ctx) {
    throw new Error('useThemePreference must be used inside ThemePreferenceProvider');
  }
  return ctx;
}
