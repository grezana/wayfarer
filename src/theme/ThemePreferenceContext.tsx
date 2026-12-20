import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import {
  ACCENT_PALETTES,
  DARK_THEME_STYLES,
  DEFAULT_GLASS_INTENSITY,
  DEFAULT_GLASS_OPACITY,
  DEFAULT_SYSTEM_ACCENT_HEX,
  TEXT_SIZE_SCALES,
  applyThemeCssVariables,
  clampGlassIntensity,
  clampGlassOpacity,
  detectSystemAccentColor,
  getBackgroundColorForMode,
  type AccentPaletteId,
  type DarkThemeStyle,
  type TextSizePreference,
  type ThemeModePreference,
} from './tokens';
import { setThemeColor } from '../native/native';

const MODE_STORAGE_KEY = 'tripmate_theme_mode';
const LEGACY_MODE_STORAGE_KEY = 'wayfarer_theme_mode';
const DARK_STYLE_STORAGE_KEY = 'tripmate_dark_style';
const ACCENT_PALETTE_STORAGE_KEY = 'tripmate_accent_palette';
const MATERIAL_YOU_STORAGE_KEY = 'tripmate_material_you_accent';
const GLASS_INTENSITY_STORAGE_KEY = 'tripmate_glass_intensity';
const GLASS_OPACITY_STORAGE_KEY = 'tripmate_glass_opacity';
const TEXT_SIZE_STORAGE_KEY = 'tripmate_text_size';
const REDUCE_MOTION_STORAGE_KEY = 'tripmate_reduce_motion';

interface ThemePreferenceContextValue {
  themeMode: ThemeModePreference;
  setThemeMode: (mode: ThemeModePreference) => void;
  darkThemeStyle: DarkThemeStyle;
  setDarkThemeStyle: (style: DarkThemeStyle) => void;
  accentPaletteId: AccentPaletteId;
  setAccentPaletteId: (id: AccentPaletteId) => void;
  materialYouEnabled: boolean;
  setMaterialYouEnabled: (enabled: boolean) => void;
  glassIntensity: number;
  setGlassIntensity: (intensity: number) => void;
  glassOpacity: number;
  setGlassOpacity: (opacity: number) => void;
  textSize: TextSizePreference;
  setTextSize: (size: TextSizePreference) => void;
  reduceMotion: boolean;
  setReduceMotion: (enabled: boolean) => void;
  effectiveReduceMotion: boolean;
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
  return 'amoled';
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

function readStoredGlassIntensity(): number {
  try {
    const val = localStorage.getItem(GLASS_INTENSITY_STORAGE_KEY);
    if (val !== null) {
      return clampGlassIntensity(Number(val));
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_GLASS_INTENSITY;
}

function readStoredGlassOpacity(): number {
  try {
    const val = localStorage.getItem(GLASS_OPACITY_STORAGE_KEY);
    if (val !== null) {
      return clampGlassOpacity(Number(val));
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_GLASS_OPACITY;
}

function readStoredTextSize(): TextSizePreference {
  try {
    const val = localStorage.getItem(TEXT_SIZE_STORAGE_KEY);
    if (val && val in TEXT_SIZE_SCALES) {
      return val as TextSizePreference;
    }
  } catch {
    // ignore storage errors
  }
  return 'md';
}

function readStoredReduceMotion(): boolean {
  try {
    return localStorage.getItem(REDUCE_MOTION_STORAGE_KEY) === 'true';
  } catch {
    // ignore storage errors
  }
  return false;
}

export const ThemePreferenceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const systemPrefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [themeMode, setThemeModeState] = useState<ThemeModePreference>(readStoredMode);
  const [darkThemeStyle, setDarkThemeStyleState] =
    useState<DarkThemeStyle>(readStoredDarkStyle);
  const [accentPaletteId, setAccentPaletteIdState] =
    useState<AccentPaletteId>(readStoredAccentPalette);
  const [materialYouEnabled, setMaterialYouEnabledState] =
    useState<boolean>(readStoredMaterialYou);
  const [glassIntensity, setGlassIntensityState] =
    useState<number>(readStoredGlassIntensity);
  const [glassOpacity, setGlassOpacityState] =
    useState<number>(readStoredGlassOpacity);
  const [textSize, setTextSizeState] =
    useState<TextSizePreference>(readStoredTextSize);
  const [reduceMotion, setReduceMotionState] =
    useState<boolean>(readStoredReduceMotion);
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

  const setGlassIntensity = (intensity: number) => {
    const clamped = clampGlassIntensity(intensity);
    setGlassIntensityState(clamped);
    try {
      localStorage.setItem(GLASS_INTENSITY_STORAGE_KEY, String(clamped));
    } catch {
      // ignore
    }
  };

  const setGlassOpacity = (opacity: number) => {
    const clamped = clampGlassOpacity(opacity);
    setGlassOpacityState(clamped);
    try {
      localStorage.setItem(GLASS_OPACITY_STORAGE_KEY, String(clamped));
    } catch {
      // ignore
    }
  };

  const setTextSize = (size: TextSizePreference) => {
    setTextSizeState(size);
    try {
      localStorage.setItem(TEXT_SIZE_STORAGE_KEY, size);
    } catch {
      // ignore
    }
  };

  const setReduceMotion = (enabled: boolean) => {
    setReduceMotionState(enabled);
    try {
      localStorage.setItem(REDUCE_MOTION_STORAGE_KEY, String(enabled));
    } catch {
      // ignore
    }
  };

  const resolvedMode: 'light' | 'dark' =
    themeMode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;
  const effectiveReduceMotion = reduceMotion || systemPrefersReducedMotion;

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
      glassIntensity,
      glassOpacity,
      textSize,
      reduceMotion,
    });

    const bgHex = getBackgroundColorForMode(
      resolvedMode,
      darkThemeStyle,
      materialYouEnabled,
      systemAccentHex,
      accentPaletteId
    );
    setThemeColor(bgHex); // D1: replace media-scoped meta tags with one active color
  }, [
    themeMode,
    resolvedMode,
    darkThemeStyle,
    materialYouEnabled,
    systemAccentHex,
    accentPaletteId,
    glassIntensity,
    glassOpacity,
    textSize,
    reduceMotion,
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
      glassIntensity,
      setGlassIntensity,
      glassOpacity,
      setGlassOpacity,
      textSize,
      setTextSize,
      reduceMotion,
      setReduceMotion,
      effectiveReduceMotion,
      systemAccentHex,
      resolvedMode,
      systemPrefersDark,
    }),
    [
      themeMode,
      darkThemeStyle,
      accentPaletteId,
      materialYouEnabled,
      glassIntensity,
      glassOpacity,
      textSize,
      reduceMotion,
      effectiveReduceMotion,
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
