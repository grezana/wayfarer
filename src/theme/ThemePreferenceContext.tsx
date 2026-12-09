import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import {
  DARK_THEME_STYLES,
  DEFAULT_SYSTEM_ACCENT_HEX,
  FONT_STYLES,
  applyThemeCssVariables,
  detectSystemAccentColor,
  getBackgroundColorForMode,
  type DarkThemeStyle,
  type FontStyleId,
  type ThemeModePreference,
} from './tokens';

const MODE_STORAGE_KEY = 'tripmate_theme_mode';
const LEGACY_MODE_STORAGE_KEY = 'wayfarer_theme_mode';
const DARK_STYLE_STORAGE_KEY = 'tripmate_dark_style';
const FONT_STORAGE_KEY = 'tripmate_font_style';
const LEGACY_FONT_STORAGE_KEY = 'wayfarer_font_style';
const MATERIAL_YOU_STORAGE_KEY = 'tripmate_material_you_accent';

interface ThemePreferenceContextValue {
  themeMode: ThemeModePreference;
  setThemeMode: (mode: ThemeModePreference) => void;
  darkThemeStyle: DarkThemeStyle;
  setDarkThemeStyle: (style: DarkThemeStyle) => void;
  fontStyleId: FontStyleId;
  setFontStyleId: (id: FontStyleId) => void;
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

function readStoredFont(): FontStyleId {
  try {
    const val =
      localStorage.getItem(FONT_STORAGE_KEY) ??
      localStorage.getItem(LEGACY_FONT_STORAGE_KEY);
    if (val && FONT_STYLES.some((f) => f.id === val)) {
      return val as FontStyleId;
    }
  } catch {
    // ignore storage errors
  }
  return 'jakarta';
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
  const [fontStyleId, setFontStyleIdState] = useState<FontStyleId>(readStoredFont);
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

  const setFontStyleId = (id: FontStyleId) => {
    setFontStyleIdState(id);
    try {
      localStorage.setItem(FONT_STORAGE_KEY, id);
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
      fontStyleId,
      materialYouEnabled,
      systemAccentHex,
    });

    const bgHex = getBackgroundColorForMode(resolvedMode, darkThemeStyle);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', bgHex);
    }
  }, [themeMode, resolvedMode, darkThemeStyle, fontStyleId, materialYouEnabled, systemAccentHex]);

  const value = useMemo<ThemePreferenceContextValue>(
    () => ({
      themeMode,
      setThemeMode,
      darkThemeStyle,
      setDarkThemeStyle,
      fontStyleId,
      setFontStyleId,
      materialYouEnabled,
      setMaterialYouEnabled,
      systemAccentHex,
      resolvedMode,
      systemPrefersDark,
    }),
    [
      themeMode,
      darkThemeStyle,
      fontStyleId,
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
