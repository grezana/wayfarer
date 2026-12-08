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
    subtitle: 'Deep charcoal slate',
    bgHex: '#0E0F12',
    surfaceHex: '#181A20',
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
    subtitle: 'Plus Jakarta Sans',
    headingFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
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

export const DESIGN_RADII = {
  card: 32,
  statTile: 24,
  input: 18,
  pill: 999,
  dialog: 44,
  iconButton: 44,
  checkbox: 7,
} as const;

export const TRIPMATE_BLUE = {
  light: {
    accent: '#1F5FD6',
    onAccent: '#FFFFFF',
    accentHover: '#194FB3',
    tint: 'rgba(31, 95, 214, 0.10)',
    tintBorder: 'rgba(31, 95, 214, 0.24)',
    container: '#DCE7FC',
  },
  dark: {
    accent: '#6FA3FF',
    onAccent: '#06183D',
    accentHover: '#8BB6FF',
    tint: 'rgba(111, 163, 255, 0.18)',
    tintBorder: 'rgba(111, 163, 255, 0.34)',
    container: '#172A4F',
  },
} as const;

export const PALETTE_TOKENS = {
  light: {
    bg: '#E9ECF1',
    surfacePaper: '#F3F5F8',
    textPrimary: '#12151F',
    textSecondary: '#475069',
    glassFill: 'rgba(255, 255, 255, 0.78)',
    glassFillHover: 'rgba(255, 255, 255, 0.88)',
    glassBorder: '#FFFFFF',
    glassHighlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
    glassShadow: '0 14px 36px rgba(10, 15, 30, 0.12)',
    dialogFill: 'rgba(255, 255, 255, 0.40)',
    dialogBorder: 'rgba(255, 255, 255, 0.85)',
    dialogScrim: 'rgba(40, 50, 80, 0.16)',
  },
  dark: {
    bg: '#0E0F12',
    amoledBg: '#000000',
    surfacePaper: '#16181F',
    amoledSurfacePaper: '#0A0B0E',
    textPrimary: '#F4F6FB',
    textSecondary: '#AEB5C9',
    glassFill: 'rgba(255, 255, 255, 0.06)',
    glassFillHover: 'rgba(255, 255, 255, 0.10)',
    glassBorder: 'rgba(255, 255, 255, 0.10)',
    glassHighlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
    glassShadow: '0 14px 36px rgba(10, 15, 30, 0.12)',
    dialogFill: 'rgba(60, 66, 84, 0.34)',
    dialogBorder: 'rgba(255, 255, 255, 0.22)',
    dialogScrim: 'rgba(0, 0, 0, 0.28)',
  },
} as const;

export const DEFAULT_SYSTEM_ACCENT_HEX = '#1F5FD6';

export function hexToRgba(hex: string, alphaVal: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alphaVal})`;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 31, g: 95, b: 214 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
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

export function hslToHex(h: number, s: number, l: number): string {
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

    if (!Number.isFinite(s) || s < 14) {
      return DEFAULT_SYSTEM_ACCENT_HEX;
    }

    return rgbToHex(r, g, b);
  } catch {
    return DEFAULT_SYSTEM_ACCENT_HEX;
  }
}

export interface DerivedAccentTokens {
  primaryMain: string;
  primaryContainer: string;
  primaryAccentHover: string;
  primaryContrastText: string;
  primaryTint: string;
  primaryTintBorder: string;
  secondaryMain: string;
  secondaryContainer: string;
  secondaryContrastText: string;
}

export function resolveAccentTokens(
  mode: 'light' | 'dark',
  materialYouEnabled: boolean,
  systemAccentHex: string
): DerivedAccentTokens {
  if (!materialYouEnabled) {
    const base = mode === 'light' ? TRIPMATE_BLUE.light : TRIPMATE_BLUE.dark;
    return {
      primaryMain: base.accent,
      primaryContainer: base.container,
      primaryAccentHover: base.accentHover,
      primaryContrastText: base.onAccent,
      primaryTint: base.tint,
      primaryTintBorder: base.tintBorder,
      secondaryMain: base.accent,
      secondaryContainer: base.container,
      secondaryContrastText: base.onAccent,
    };
  }

  const { r, g, b } = hexToRgb(systemAccentHex);
  const { h, s } = rgbToHsl(r, g, b);
  const vibrantS = Math.max(58, Math.min(88, s));

  if (mode === 'light') {
    const primaryMain = hslToHex(h, vibrantS, 42);
    return {
      primaryMain,
      primaryContainer: hslToHex(h, Math.min(75, vibrantS), 92),
      primaryAccentHover: hslToHex(h, vibrantS, 34),
      primaryContrastText: '#FFFFFF',
      primaryTint: hexToRgba(primaryMain, 0.1),
      primaryTintBorder: hexToRgba(primaryMain, 0.24),
      secondaryMain: hslToHex(h + 22, Math.round(vibrantS * 0.45), 42),
      secondaryContainer: hslToHex(h + 22, 36, 92),
      secondaryContrastText: '#FFFFFF',
    };
  }

  const primaryMain = hslToHex(h, Math.min(92, vibrantS + 4), 70);
  return {
    primaryMain,
    primaryContainer: hslToHex(h, Math.round(vibrantS * 0.65), 24),
    primaryAccentHover: hslToHex(h, Math.min(92, vibrantS + 4), 78),
    primaryContrastText: hslToHex(h, Math.round(vibrantS * 0.7), 12),
    primaryTint: hexToRgba(primaryMain, 0.18),
    primaryTintBorder: hexToRgba(primaryMain, 0.34),
    secondaryMain: hslToHex(h + 22, Math.round(vibrantS * 0.52), 72),
    secondaryContainer: hslToHex(h + 22, 30, 26),
    secondaryContrastText: hslToHex(h + 22, 40, 14),
  };
}

export function getBackgroundColorForMode(
  mode: 'light' | 'dark',
  darkStyle: DarkThemeStyle = 'dusk'
): string {
  if (mode === 'light') return PALETTE_TOKENS.light.bg;
  return darkStyle === 'amoled' ? PALETTE_TOKENS.dark.amoledBg : PALETTE_TOKENS.dark.bg;
}

export function applyThemeCssVariables(options: {
  mode: 'light' | 'dark';
  darkStyle: DarkThemeStyle;
  fontStyleId: FontStyleId;
  materialYouEnabled: boolean;
  systemAccentHex: string;
}): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const { mode, darkStyle, fontStyleId, materialYouEnabled, systemAccentHex } = options;
  const isLight = mode === 'light';
  const isAmoled = !isLight && darkStyle === 'amoled';

  root.classList.toggle('dark', !isLight);
  root.dataset.theme = mode;
  root.dataset.darkStyle = darkStyle;

  const bg = getBackgroundColorForMode(mode, darkStyle);
  const surface = isLight
    ? PALETTE_TOKENS.light.surfacePaper
    : isAmoled
      ? PALETTE_TOKENS.dark.amoledSurfacePaper
      : PALETTE_TOKENS.dark.surfacePaper;
  const textPrimary = isLight
    ? PALETTE_TOKENS.light.textPrimary
    : PALETTE_TOKENS.dark.textPrimary;
  const textSecondary = isLight
    ? PALETTE_TOKENS.light.textSecondary
    : PALETTE_TOKENS.dark.textSecondary;

  const accent = resolveAccentTokens(mode, materialYouEnabled, systemAccentHex);
  const font = getFontStylePreset(fontStyleId);

  const glassFill = isLight ? PALETTE_TOKENS.light.glassFill : PALETTE_TOKENS.dark.glassFill;
  const glassFillHover = isLight
    ? PALETTE_TOKENS.light.glassFillHover
    : PALETTE_TOKENS.dark.glassFillHover;
  const glassBorder = isLight ? PALETTE_TOKENS.light.glassBorder : PALETTE_TOKENS.dark.glassBorder;
  const glassHighlight = isLight
    ? PALETTE_TOKENS.light.glassHighlight
    : PALETTE_TOKENS.dark.glassHighlight;
  const glassShadow = isLight ? PALETTE_TOKENS.light.glassShadow : PALETTE_TOKENS.dark.glassShadow;

  const dialogFill = isLight ? PALETTE_TOKENS.light.dialogFill : PALETTE_TOKENS.dark.dialogFill;
  const dialogBorder = isLight
    ? PALETTE_TOKENS.light.dialogBorder
    : PALETTE_TOKENS.dark.dialogBorder;
  const dialogScrim = isLight ? PALETTE_TOKENS.light.dialogScrim : PALETTE_TOKENS.dark.dialogScrim;

  root.style.setProperty('--tm-bg', bg);
  root.style.setProperty('--tm-surface', surface);
  root.style.setProperty('--tm-text', textPrimary);
  root.style.setProperty('--tm-text-secondary', textSecondary);

  root.style.setProperty('--tm-accent', accent.primaryMain);
  root.style.setProperty('--tm-on-accent', accent.primaryContrastText);
  root.style.setProperty('--tm-accent-hover', accent.primaryAccentHover);
  root.style.setProperty('--tm-accent-tint', accent.primaryTint);
  root.style.setProperty('--tm-accent-tint-border', accent.primaryTintBorder);
  root.style.setProperty('--tm-accent-container', accent.primaryContainer);

  root.style.setProperty('--tm-glass-fill', glassFill);
  root.style.setProperty('--tm-glass-fill-hover', glassFillHover);
  root.style.setProperty('--tm-glass-border', glassBorder);
  root.style.setProperty('--tm-glass-highlight', glassHighlight);
  root.style.setProperty('--tm-glass-shadow', glassShadow);
  root.style.setProperty('--tm-glass-blur', 'blur(36px) saturate(180%)');

  root.style.setProperty('--tm-dialog-fill', dialogFill);
  root.style.setProperty('--tm-dialog-border', dialogBorder);
  root.style.setProperty('--tm-dialog-scrim', dialogScrim);
  root.style.setProperty('--tm-dialog-blur', 'blur(40px) saturate(190%)');

  root.style.setProperty('--tm-font-heading', font.headingFamily);
  root.style.setProperty('--tm-font-body', font.bodyFamily);
  root.style.setProperty(
    '--tm-font-numeral',
    '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif'
  );
}
