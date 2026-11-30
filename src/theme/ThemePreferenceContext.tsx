import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import {
  FONT_STYLES,
  MATERIAL_YOU_THEMES,
  getMaterialYouPreset,
  type FontStyleId,
  type MaterialYouThemeId,
  type ThemeModePreference,
} from './theme';

const MODE_STORAGE_KEY = 'wayfarer_theme_mode';
const PALETTE_STORAGE_KEY = 'wayfarer_material_theme';
const FONT_STORAGE_KEY = 'wayfarer_font_style';

interface ThemePreferenceContextValue {
  themeMode: ThemeModePreference;
  setThemeMode: (mode: ThemeModePreference) => void;
  materialThemeId: MaterialYouThemeId;
  setMaterialThemeId: (id: MaterialYouThemeId) => void;
  fontStyleId: FontStyleId;
  setFontStyleId: (id: FontStyleId) => void;
  resolvedMode: 'light' | 'dark';
  systemPrefersDark: boolean;
}

const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(null);

function readStoredMode(): ThemeModePreference {
  try {
    const val = localStorage.getItem(MODE_STORAGE_KEY);
    if (val === 'system' || val === 'light' || val === 'dark') {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'system';
}

function readStoredPalette(): MaterialYouThemeId {
  try {
    const val = localStorage.getItem(PALETTE_STORAGE_KEY);
    if (val && MATERIAL_YOU_THEMES.some((t) => t.id === val)) {
      return val as MaterialYouThemeId;
    }
  } catch {
    // ignore storage errors
  }
  return 'teal';
}

function readStoredFont(): FontStyleId {
  try {
    const val = localStorage.getItem(FONT_STORAGE_KEY);
    if (val && FONT_STYLES.some((f) => f.id === val)) {
      return val as FontStyleId;
    }
  } catch {
    // ignore storage errors
  }
  return 'jakarta';
}

export const ThemePreferenceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const [themeMode, setThemeModeState] = useState<ThemeModePreference>(readStoredMode);
  const [materialThemeId, setMaterialThemeIdState] =
    useState<MaterialYouThemeId>(readStoredPalette);
  const [fontStyleId, setFontStyleIdState] = useState<FontStyleId>(readStoredFont);

  const setThemeMode = (mode: ThemeModePreference) => {
    setThemeModeState(mode);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  };

  const setMaterialThemeId = (id: MaterialYouThemeId) => {
    setMaterialThemeIdState(id);
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, id);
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

  const resolvedMode: 'light' | 'dark' =
    themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;

  useEffect(() => {
    const preset = getMaterialYouPreset(materialThemeId);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        resolvedMode === 'dark' ? preset.dark.backgroundDefault : preset.light.primaryMain
      );
    }
  }, [materialThemeId, resolvedMode]);

  const value = useMemo<ThemePreferenceContextValue>(
    () => ({
      themeMode,
      setThemeMode,
      materialThemeId,
      setMaterialThemeId,
      fontStyleId,
      setFontStyleId,
      resolvedMode,
      systemPrefersDark,
    }),
    [themeMode, materialThemeId, fontStyleId, resolvedMode, systemPrefersDark]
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
