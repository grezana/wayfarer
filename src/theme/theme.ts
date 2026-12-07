import { createTheme, alpha } from '@mui/material/styles';

export type ThemeModePreference = 'system' | 'light' | 'dark';

export type DarkThemeStyle = 'dusk' | 'amoled';

export interface DarkThemeStyleOption {
  id: DarkThemeStyle;
  name: string;
  subtitle: string;
  bgHex: string;
  surfaceHex: string;
}

export const DARK_THEME_STYLES: DarkThemeStyleOption[] = [
  {
    id: 'dusk',
    name: 'Dusk',
    subtitle: 'Soft slate dark',
    bgHex: '#12151C',
    surfaceHex: '#1B202B',
  },
  {
    id: 'amoled',
    name: 'AMOLED Black',
    subtitle: 'Pure #000000',
    bgHex: '#000000',
    surfaceHex: '#0C0C10',
  },
];

export type FontStyleId =
  | 'jakarta'
  | 'outfit'
  | 'editorial'
  | 'minimal'
  | 'mono';

export interface FontStylePreset {
  id: FontStyleId;
  name: string;
  subtitle: string;
  headingFamily: string;
  bodyFamily: string;
}

export const FONT_STYLES: FontStylePreset[] = [
  {
    id: 'jakarta',
    name: 'Modern',
    subtitle: 'Plus Jakarta + DM Sans',
    headingFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    id: 'outfit',
    name: 'Geometric',
    subtitle: 'Outfit + Manrope',
    headingFamily: '"Outfit", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFamily: '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    id: 'editorial',
    name: 'Editorial',
    subtitle: 'Fraunces + Jakarta',
    headingFamily: '"Fraunces", Georgia, serif',
    bodyFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    id: 'minimal',
    name: 'Swiss Clean',
    subtitle: 'DM Sans',
    headingFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    id: 'mono',
    name: 'Travel Log',
    subtitle: 'JetBrains Mono + DM',
    headingFamily: '"JetBrains Mono", monospace',
    bodyFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
];

export function getFontStylePreset(id?: FontStyleId): FontStylePreset {
  return FONT_STYLES.find((f) => f.id === id) ?? FONT_STYLES[0];
}

export interface FluidGlassTokens {
  ambientMesh: string;
  cardBg: string;
  elevatedBg: string;
  wellBg: string;
  controlBg: string;
  pillTrackBg: string;
  pillActiveBg: string;
  pillActiveColor: string;
  pillActiveShadow: string;
  border: string;
  subtleBorder: string;
  shadow: string;
  subtleShadow: string;
  backdrop: string;
  menuBackdrop: string;
  dropdownBg: string;
  fabBg: string;
  fabBorder: string;
  fabShadow: string;
}

declare module '@mui/material/styles' {
  interface Theme {
    glass: FluidGlassTokens;
  }
  interface ThemeOptions {
    glass?: FluidGlassTokens;
  }
}

export const DEFAULT_SYSTEM_ACCENT_HEX = '#1A73E8';

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 26, g: 115, b: 232 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  return { h, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

/**
 * Probes the browser's CSS Color Level 4 `AccentColor` (which reflects Android Material You /
 * OS accent color where supported). Falls back cleanly if the environment returns an
 * achromatic or unsupported color.
 */
export function detectSystemAccentColor(): string {
  if (typeof document === 'undefined' || !document.body) {
    return DEFAULT_SYSTEM_ACCENT_HEX;
  }
  try {
    const probe = document.createElement('span');
    probe.style.position = 'fixed';
    probe.style.visibility = 'hidden';
    probe.style.pointerEvents = 'none';
    probe.style.color = 'AccentColor';
    document.body.appendChild(probe);
    const computed = window.getComputedStyle(probe).color;
    document.body.removeChild(probe);

    const match = computed.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (!match) return DEFAULT_SYSTEM_ACCENT_HEX;

    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    const { s } = rgbToHsl(r, g, b);

    // Ignore neutral grayscale/black/white system fallbacks
    if (!Number.isFinite(s) || s < 14) {
      return DEFAULT_SYSTEM_ACCENT_HEX;
    }

    return rgbToHex(r, g, b);
  } catch {
    return DEFAULT_SYSTEM_ACCENT_HEX;
  }
}

interface DerivedAccentTokens {
  primaryMain: string;
  primaryContainer: string;
  primaryAccentHover: string;
  primaryContrastText: string;
  secondaryMain: string;
  secondaryContainer: string;
  secondaryContrastText: string;
}

function deriveMaterialYouAccent(
  seedHex: string,
  mode: 'light' | 'dark'
): DerivedAccentTokens {
  const { r, g, b } = hexToRgb(seedHex);
  const { h, s } = rgbToHsl(r, g, b);
  const vibrantS = Math.max(58, Math.min(88, s));

  if (mode === 'light') {
    return {
      primaryMain: hslToHex(h, vibrantS, 42),
      primaryContainer: hslToHex(h, Math.min(75, vibrantS), 92),
      primaryAccentHover: hslToHex(h, vibrantS, 34),
      primaryContrastText: '#FFFFFF',
      secondaryMain: hslToHex(h + 22, Math.round(vibrantS * 0.45), 42),
      secondaryContainer: hslToHex(h + 22, 36, 92),
      secondaryContrastText: '#FFFFFF',
    };
  }

  return {
    primaryMain: hslToHex(h, Math.min(92, vibrantS + 4), 70),
    primaryContainer: hslToHex(h, Math.round(vibrantS * 0.65), 24),
    primaryAccentHover: hslToHex(h, Math.min(92, vibrantS + 4), 78),
    primaryContrastText: hslToHex(h, Math.round(vibrantS * 0.7), 12),
    secondaryMain: hslToHex(h + 22, Math.round(vibrantS * 0.52), 72),
    secondaryContainer: hslToHex(h + 22, 30, 26),
    secondaryContrastText: hslToHex(h + 22, 40, 14),
  };
}

export function getBackgroundColorForMode(
  mode: 'light' | 'dark',
  darkStyle: DarkThemeStyle = 'dusk'
): string {
  if (mode === 'light') return '#FFFFFF';
  return darkStyle === 'amoled' ? '#000000' : '#12151C';
}

export const getAppTheme = (
  mode: 'light' | 'dark',
  darkStyle: DarkThemeStyle = 'dusk',
  fontStyleId: FontStyleId = 'jakarta',
  systemAccentHex: string = DEFAULT_SYSTEM_ACCENT_HEX
) => {
  const isLight = mode === 'light';
  const isAmoled = !isLight && darkStyle === 'amoled';
  const accent = deriveMaterialYouAccent(systemAccentHex, mode);
  const fontPreset = getFontStylePreset(fontStyleId);

  const backgroundDefault = getBackgroundColorForMode(mode, darkStyle);
  const surfaceContainer = isLight
    ? '#F7F8FA'
    : isAmoled
      ? '#09090C'
      : '#1A1E28';
  const textPrimary = isLight ? '#111318' : isAmoled ? '#FFFFFF' : '#F1F3F7';
  const textSecondary = isLight ? '#5A6170' : isAmoled ? '#969AA6' : '#9FA7B8';
  const divider = isLight
    ? 'rgba(15, 23, 42, 0.08)'
    : isAmoled
      ? 'rgba(255, 255, 255, 0.11)'
      : 'rgba(255, 255, 255, 0.09)';

  const glass: FluidGlassTokens = {
    ambientMesh: backgroundDefault,
    cardBg: isLight
      ? 'rgba(255, 255, 255, 0.86)'
      : isAmoled
        ? 'rgba(14, 14, 18, 0.84)'
        : 'rgba(26, 30, 40, 0.78)',
    elevatedBg: isLight
      ? 'rgba(255, 255, 255, 0.94)'
      : isAmoled
        ? 'rgba(18, 18, 22, 0.92)'
        : 'rgba(28, 33, 44, 0.90)',
    wellBg: isLight
      ? 'rgba(15, 23, 42, 0.038)'
      : isAmoled
        ? 'rgba(255, 255, 255, 0.065)'
        : 'rgba(255, 255, 255, 0.055)',
    controlBg: isLight
      ? 'rgba(255, 255, 255, 0.88)'
      : isAmoled
        ? 'rgba(20, 20, 24, 0.86)'
        : 'rgba(32, 37, 48, 0.78)',
    pillTrackBg: isLight
      ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(246, 248, 250, 0.78) 100%)'
      : isAmoled
        ? 'linear-gradient(180deg, rgba(22, 22, 26, 0.88) 0%, rgba(12, 12, 16, 0.84) 100%)'
        : 'linear-gradient(180deg, rgba(36, 41, 54, 0.78) 0%, rgba(24, 28, 38, 0.72) 100%)',
    pillActiveBg: isLight
      ? `linear-gradient(180deg, ${alpha(accent.primaryMain, 0.16)} 0%, ${alpha(
          accent.primaryMain,
          0.09
        )} 100%)`
      : `linear-gradient(180deg, ${alpha(accent.primaryMain, 0.28)} 0%, ${alpha(
          accent.primaryMain,
          0.16
        )} 100%)`,
    pillActiveColor: accent.primaryMain,
    pillActiveShadow: isLight
      ? `inset 0 1.5px 0 rgba(255, 255, 255, 0.90), inset 0 -1px 0 ${alpha(
          accent.primaryMain,
          0.14
        )}, 0 4px 12px ${alpha(accent.primaryMain, 0.12)}`
      : `inset 0 1.5px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(0, 0, 0, 0.42), 0 4px 16px rgba(0, 0, 0, 0.36)`,
    border: isLight
      ? '1px solid rgba(15, 23, 42, 0.08)'
      : isAmoled
        ? '1px solid rgba(255, 255, 255, 0.15)'
        : '1px solid rgba(255, 255, 255, 0.12)',
    subtleBorder: isLight
      ? '1px solid rgba(15, 23, 42, 0.07)'
      : '1px solid rgba(255, 255, 255, 0.10)',
    shadow: isLight
      ? '0 8px 28px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.96)'
      : isAmoled
        ? '0 14px 36px rgba(0, 0, 0, 0.76), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
        : '0 14px 36px rgba(0, 0, 0, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
    subtleShadow: isLight
      ? 'inset 0 1px 0 rgba(255, 255, 255, 0.80), 0 2px 8px rgba(15, 23, 42, 0.03)'
      : 'inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 2px 10px rgba(0, 0, 0, 0.26)',
    backdrop: 'blur(28px) saturate(185%)',
    menuBackdrop: 'blur(34px) saturate(200%)',
    dropdownBg: isLight
      ? 'linear-gradient(155deg, rgba(255, 255, 255, 0.60) 0%, rgba(246, 248, 252, 0.44) 100%)'
      : isAmoled
        ? 'linear-gradient(155deg, rgba(16, 16, 22, 0.56) 0%, rgba(6, 6, 10, 0.44) 100%)'
        : 'linear-gradient(155deg, rgba(26, 30, 42, 0.52) 0%, rgba(16, 19, 28, 0.40) 100%)',
    fabBg: isLight
      ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.92) 0%, rgba(245, 247, 250, 0.78) 100%)'
      : isAmoled
        ? 'linear-gradient(145deg, rgba(26, 26, 32, 0.88) 0%, rgba(12, 12, 16, 0.78) 100%)'
        : 'linear-gradient(145deg, rgba(44, 50, 64, 0.84) 0%, rgba(24, 28, 38, 0.74) 100%)',
    fabBorder: isLight
      ? '1.5px solid rgba(15, 23, 42, 0.10)'
      : '1.5px solid rgba(255, 255, 255, 0.22)',
    fabShadow: isLight
      ? `0 12px 30px rgba(15, 23, 42, 0.14), 0 0 0 1px ${alpha(accent.primaryMain, 0.14)}, inset 0 1.5px 0 rgba(255, 255, 255, 0.96)`
      : `0 14px 34px rgba(0, 0, 0, 0.65), 0 0 0 1px ${alpha(accent.primaryMain, 0.24)}, inset 0 1.5px 0 rgba(255, 255, 255, 0.22)`,
  };

  return createTheme({
    glass,
    palette: {
      mode,
      primary: {
        main: accent.primaryMain,
        light: accent.primaryContainer,
        dark: accent.primaryAccentHover,
        contrastText: accent.primaryContrastText,
      },
      secondary: {
        main: accent.secondaryMain,
        light: accent.secondaryContainer,
        contrastText: accent.secondaryContrastText,
      },
      background: {
        default: backgroundDefault,
        paper: surfaceContainer,
      },
      text: {
        primary: textPrimary,
        secondary: textSecondary,
      },
      divider,
    },
    shape: {
      borderRadius: 12,
    },
    typography: {
      fontFamily: fontPreset.bodyFamily,
      h4: {
        fontFamily: fontPreset.headingFamily,
        fontWeight: 800,
        letterSpacing: '-0.025em',
      },
      h5: {
        fontFamily: fontPreset.headingFamily,
        fontWeight: 700,
        letterSpacing: '-0.02em',
      },
      h6: {
        fontFamily: fontPreset.headingFamily,
        fontWeight: 700,
        letterSpacing: '-0.015em',
      },
      subtitle1: {
        fontFamily: fontPreset.headingFamily,
        fontWeight: 700,
      },
      button: {
        fontFamily: fontPreset.bodyFamily,
        textTransform: 'none',
        fontWeight: 600,
        letterSpacing: '0.005em',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: backgroundDefault,
            WebkitTapHighlightColor: 'transparent',
            overscrollBehaviorY: 'none',
            WebkitFontSmoothing: 'antialiased',
          },
          '.tabular-nums': {
            fontVariantNumeric: 'tabular-nums',
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            minWidth: 42,
            minHeight: 42,
            '&:focus-visible': {
              outline: `2px solid ${accent.primaryMain}`,
              outlineOffset: 2,
            },
          },
          sizeSmall: {
            minWidth: 38,
            minHeight: 38,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 46,
            minWidth: 64,
            '&:focus-visible': {
              outline: `2px solid ${accent.primaryMain}`,
              outlineOffset: -2,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            fontWeight: 600,
            backdropFilter: 'blur(12px) saturate(160%)',
            WebkitBackdropFilter: 'blur(12px) saturate(160%)',
          },
          clickable: {
            minHeight: 34,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            backgroundColor: isLight
              ? 'rgba(15, 23, 42, 0.025)'
              : 'rgba(255, 255, 255, 0.055)',
            backdropFilter: 'blur(16px) saturate(160%)',
            WebkitBackdropFilter: 'blur(16px) saturate(160%)',
            boxShadow: isLight
              ? 'inset 0 1px 0 rgba(255, 255, 255, 0.8)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
            transition: 'background-color 0.16s ease, box-shadow 0.16s ease',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: isLight
                ? 'rgba(15, 23, 42, 0.12)'
                : 'rgba(255, 255, 255, 0.15)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isLight
                ? 'rgba(15, 23, 42, 0.24)'
                : 'rgba(255, 255, 255, 0.28)',
            },
            '&.Mui-focused': {
              boxShadow: `0 0 0 3px ${alpha(accent.primaryMain, isLight ? 0.12 : 0.18)}`,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderWidth: 1.5,
              borderColor: accent.primaryMain,
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 26,
            background: glass.elevatedBg,
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
            border: glass.border,
            boxShadow: isLight
              ? '0 24px 64px rgba(15, 23, 42, 0.16), inset 0 1.5px 0 rgba(255, 255, 255, 0.94)'
              : '0 24px 64px rgba(0, 0, 0, 0.72), inset 0 1.5px 0 rgba(255, 255, 255, 0.16)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            background: glass.elevatedBg,
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
            borderTop: glass.border,
            boxShadow: isLight
              ? '0 -18px 50px rgba(15, 23, 42, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.94)'
              : '0 -18px 50px rgba(0, 0, 0, 0.68), inset 0 1.5px 0 rgba(255, 255, 255, 0.16)',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 18,
            background: glass.dropdownBg,
            backdropFilter: 'blur(22px) saturate(195%)',
            WebkitBackdropFilter: 'blur(22px) saturate(195%)',
            border: isLight
              ? '1px solid rgba(15, 23, 42, 0.10)'
              : '1px solid rgba(255, 255, 255, 0.22)',
            boxShadow: isLight
              ? '0 14px 36px rgba(15, 23, 42, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.94), inset 0 -1px 0 rgba(15, 23, 42, 0.04)'
              : '0 16px 40px rgba(0, 0, 0, 0.58), inset 0 1.5px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.08)',
          },
          list: {
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 11,
            paddingBlock: 5,
            paddingInline: 10,
            minHeight: 32,
            fontSize: '0.80rem',
            lineHeight: 1.3,
            transition: 'background-color 0.14s ease, transform 0.12s ease',
            '& .MuiListItemText-root': {
              marginTop: 0,
              marginBottom: 0,
            },
            '& .MuiListItemText-primary': {
              fontSize: '0.80rem',
              lineHeight: 1.3,
            },
            '& .MuiListItemText-secondary': {
              fontSize: '0.68rem',
              lineHeight: 1.2,
            },
            '& .MuiListItemIcon-root': {
              minWidth: 28,
              '& svg': {
                fontSize: 16,
              },
            },
            '&:hover': {
              backgroundColor: isLight
                ? 'rgba(15, 23, 42, 0.06)'
                : 'rgba(255, 255, 255, 0.10)',
            },
            '&.Mui-selected': {
              background: glass.pillActiveBg,
              color: accent.primaryMain,
              fontWeight: 700,
              boxShadow: isLight
                ? 'inset 0 1px 0 rgba(255, 255, 255, 0.78)'
                : 'inset 0 1px 0 rgba(255, 255, 255, 0.20)',
              '&:hover': {
                background: glass.pillActiveBg,
              },
            },
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          paper: {
            marginTop: 6,
            borderRadius: 18,
            background: glass.dropdownBg,
            backdropFilter: 'blur(22px) saturate(195%)',
            WebkitBackdropFilter: 'blur(22px) saturate(195%)',
            border: isLight
              ? '1px solid rgba(15, 23, 42, 0.10)'
              : '1px solid rgba(255, 255, 255, 0.22)',
            boxShadow: isLight
              ? '0 14px 36px rgba(15, 23, 42, 0.14), inset 0 1.5px 0 rgba(255, 255, 255, 0.94), inset 0 -1px 0 rgba(15, 23, 42, 0.04)'
              : '0 16px 40px rgba(0, 0, 0, 0.58), inset 0 1.5px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.08)',
          },
          listbox: {
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            '& .MuiAutocomplete-option': {
              borderRadius: 11,
              paddingBlock: 5,
              paddingInline: 10,
              minHeight: 32,
              fontSize: '0.80rem',
              lineHeight: 1.3,
              transition: 'background-color 0.14s ease',
              '&.Mui-focused': {
                backgroundColor: isLight
                  ? 'rgba(15, 23, 42, 0.06)'
                  : 'rgba(255, 255, 255, 0.10)',
              },
              '&[aria-selected="true"]': {
                background: glass.pillActiveBg,
                color: accent.primaryMain,
                fontWeight: 700,
              },
            },
          },
          noOptions: {
            fontSize: '0.80rem',
            padding: '8px 12px',
          },
        },
      },
      MuiCard: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            borderRadius: 24,
            background: glass.cardBg,
            backdropFilter: glass.backdrop,
            WebkitBackdropFilter: glass.backdrop,
            border: glass.border,
            boxShadow: glass.shadow,
            transition: 'transform 0.18s ease, box-shadow 0.2s ease, border-color 0.2s ease',
          },
        },
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            paddingInline: 20,
            paddingBlock: 10,
            whiteSpace: 'nowrap',
            transition: 'transform 0.14s ease, background 0.18s ease, box-shadow 0.18s ease',
            '&:active': {
              transform: 'scale(0.97)',
            },
          },
          containedPrimary: {
            boxShadow: isLight
              ? `0 6px 18px ${alpha(accent.primaryMain, 0.28)}, inset 0 1px 0 rgba(255, 255, 255, 0.28)`
              : `0 6px 20px ${alpha(accent.primaryMain, 0.24)}, inset 0 1px 0 rgba(255, 255, 255, 0.26)`,
            '&:hover': {
              boxShadow: isLight
                ? `0 8px 24px ${alpha(accent.primaryMain, 0.36)}, inset 0 1px 0 rgba(255, 255, 255, 0.32)`
                : `0 8px 24px ${alpha(accent.primaryMain, 0.32)}, inset 0 1px 0 rgba(255, 255, 255, 0.3)`,
            },
          },
          outlined: {
            borderColor: isLight
              ? 'rgba(15, 23, 42, 0.14)'
              : 'rgba(255, 255, 255, 0.20)',
            background: isLight
              ? 'rgba(255, 255, 255, 0.72)'
              : 'rgba(255, 255, 255, 0.06)',
            backdropFilter: 'blur(16px) saturate(165%)',
            WebkitBackdropFilter: 'blur(16px) saturate(165%)',
            boxShadow: isLight
              ? 'inset 0 1px 0 rgba(255, 255, 255, 0.82)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            background: glass.fabBg,
            color: accent.primaryMain,
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
            border: glass.fabBorder,
            boxShadow: glass.fabShadow,
            '&:hover': {
              background: isLight
                ? 'rgba(255, 255, 255, 0.96)'
                : isAmoled
                  ? 'rgba(34, 34, 42, 0.92)'
                  : 'rgba(54, 62, 80, 0.90)',
            },
          },
        },
      },
      MuiToggleButtonGroup: {
        styleOverrides: {
          root: {
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            transition:
              'background 0.18s ease, color 0.16s ease, box-shadow 0.18s ease, transform 0.12s ease',
            '&:active': {
              transform: 'scale(0.97)',
            },
          },
        },
      },
    },
  });
};
