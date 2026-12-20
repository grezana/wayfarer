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
    id: 'amoled',
    name: 'AMOLED Pure Black',
    subtitle: 'Pure #000000 background',
    bgHex: '#000000',
    surfaceHex: '#2B2B2B',
  },
  {
    id: 'dusk',
    name: 'Charcoal Dark',
    subtitle: 'Soft dark slate',
    bgHex: '#111318',
    surfaceHex: '#2B2B2B',
  },
];

export type AccentPaletteId =
  | 'ocean'
  | 'teal'
  | 'violet'
  | 'rose'
  | 'forest'
  | 'amber';

export interface AccentPalettePreset {
  id: AccentPaletteId;
  name: string;
  seedHex: string;
  lightSwatch: string;
  darkSwatch: string;
  containerHex: string;
  secondaryHex: string;
}

export const ACCENT_PALETTES: AccentPalettePreset[] = [
  {
    id: 'ocean',
    name: 'Blue',
    seedHex: '#1F5FD6',
    lightSwatch: '#1F5FD6',
    darkSwatch: '#6FA3FF',
    containerHex: '#DCE7FC',
    secondaryHex: '#4F77B8',
  },
  {
    id: 'teal',
    name: 'Teal',
    seedHex: '#00796B',
    lightSwatch: '#0E8A7A',
    darkSwatch: '#5CD6C6',
    containerHex: '#CBEFE9',
    secondaryHex: '#3B8A9C',
  },
  {
    id: 'violet',
    name: 'Violet',
    seedHex: '#6A1B9A',
    lightSwatch: '#7146C2',
    darkSwatch: '#C5A6FF',
    containerHex: '#EAE0FF',
    secondaryHex: '#9C58B8',
  },
  {
    id: 'rose',
    name: 'Coral',
    seedHex: '#C62828',
    lightSwatch: '#C43E4B',
    darkSwatch: '#FF9AA4',
    containerHex: '#FFE0E3',
    secondaryHex: '#C26A56',
  },
  {
    id: 'forest',
    name: 'Forest',
    seedHex: '#2E7D32',
    lightSwatch: '#2E7D46',
    darkSwatch: '#7BD894',
    containerHex: '#D7F2DF',
    secondaryHex: '#5D8F52',
  },
  {
    id: 'amber',
    name: 'Amber',
    seedHex: '#EF6C00',
    lightSwatch: '#C45F08',
    darkSwatch: '#FFB76B',
    containerHex: '#FFE8D1',
    secondaryHex: '#B87A3D',
  },
];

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
    amoledDialogFill: 'rgba(18, 18, 22, 0.78)',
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

function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function ensureLightAccentContrast(h: number, sat: number, initialL: number): string {
  let l = initialL;
  let candidate = hslToHex(h, sat, l);
  while (l > 18 && getContrastRatio(candidate, '#FFFFFF') < 4.55) {
    l -= 2;
    candidate = hslToHex(h, sat, l);
  }
  return candidate;
}

function ensureDarkAccentContrast(h: number, sat: number, initialL: number): {
  accentHex: string;
  onAccentHex: string;
} {
  let l = initialL;
  let accentHex = hslToHex(h, sat, l);
  while (l < 84 && getContrastRatio(accentHex, '#111318') < 4.6) {
    l += 2;
    accentHex = hslToHex(h, sat, l);
  }
  const onAccentHex = hslToHex(h, Math.round(sat * 0.7), 10);
  return {
    accentHex,
    onAccentHex:
      getContrastRatio(accentHex, onAccentHex) >= 4.6 ? onAccentHex : '#0B0D12',
  };
}

function generateTonalTokensFromSeed(
  seedHex: string,
  mode: 'light' | 'dark'
): DerivedAccentTokens {
  const { r, g, b } = hexToRgb(seedHex);
  const { h, s } = rgbToHsl(r, g, b);
  const vibrantS = Math.max(58, Math.min(88, s));

  if (mode === 'light') {
    const primaryMain = ensureLightAccentContrast(h, vibrantS, 42);
    const hoverMain = ensureLightAccentContrast(h, vibrantS, 34);
    const secondaryMain = ensureLightAccentContrast(h + 22, Math.round(vibrantS * 0.45), 42);
    return {
      primaryMain,
      primaryContainer: hslToHex(h, Math.min(75, vibrantS), 92),
      primaryAccentHover: hoverMain,
      primaryContrastText: '#FFFFFF',
      primaryTint: hexToRgba(primaryMain, 0.1),
      primaryTintBorder: hexToRgba(primaryMain, 0.24),
      secondaryMain,
      secondaryContainer: hslToHex(h + 22, 36, 92),
      secondaryContrastText: '#FFFFFF',
    };
  }

  const darkPrimary = ensureDarkAccentContrast(h, Math.min(92, vibrantS + 4), 70);
  const darkSecondary = ensureDarkAccentContrast(h + 22, Math.round(vibrantS * 0.52), 72);
  return {
    primaryMain: darkPrimary.accentHex,
    primaryContainer: hslToHex(h, Math.round(vibrantS * 0.65), 24),
    primaryAccentHover: hslToHex(h, Math.min(92, vibrantS + 4), 78),
    primaryContrastText: darkPrimary.onAccentHex,
    primaryTint: hexToRgba(darkPrimary.accentHex, 0.18),
    primaryTintBorder: hexToRgba(darkPrimary.accentHex, 0.34),
    secondaryMain: darkSecondary.accentHex,
    secondaryContainer: hslToHex(h + 22, 30, 26),
    secondaryContrastText: darkSecondary.onAccentHex,
  };
}

export function resolveAccentTokens(
  mode: 'light' | 'dark',
  materialYouEnabled: boolean,
  systemAccentHex: string,
  accentPaletteId: AccentPaletteId = 'ocean'
): DerivedAccentTokens {
  if (materialYouEnabled) {
    return generateTonalTokensFromSeed(systemAccentHex, mode);
  }

  if (accentPaletteId === 'ocean') {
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

  const preset =
    ACCENT_PALETTES.find((p) => p.id === accentPaletteId) ?? ACCENT_PALETTES[0];
  return generateTonalTokensFromSeed(preset.seedHex, mode);
}

export function resolveSeedAccentHex(
  materialYouEnabled: boolean,
  systemAccentHex: string,
  accentPaletteId: AccentPaletteId = 'ocean'
): string {
  if (materialYouEnabled) {
    return systemAccentHex || DEFAULT_SYSTEM_ACCENT_HEX;
  }
  const preset = ACCENT_PALETTES.find((p) => p.id === accentPaletteId);
  return preset?.seedHex ?? DEFAULT_SYSTEM_ACCENT_HEX;
}

export interface MaterialDarkSurfaceTokens {
  bg: string;
  surfacePaper: string;
  dialogFill: string;
}

export function resolveMaterialDarkSurfaces(
  materialYouEnabled: boolean,
  systemAccentHex: string,
  accentPaletteId: AccentPaletteId = 'ocean'
): MaterialDarkSurfaceTokens {
  const seedHex = resolveSeedAccentHex(
    materialYouEnabled,
    systemAccentHex,
    accentPaletteId
  );
  const { r, g, b } = hexToRgb(seedHex);
  const { h, s } = rgbToHsl(r, g, b);
  const surfaceSat = s < 10 ? 6 : Math.max(24, Math.min(38, Math.round(s * 0.48)));

  const bg = hslToHex(h, surfaceSat, 8.5);
  const surfacePaper = hslToHex(h, Math.max(18, surfaceSat - 4), 13.5);
  const dialogFill = hexToRgba(hslToHex(h, Math.round(surfaceSat * 0.75), 22), 0.52);

  return { bg, surfacePaper, dialogFill };
}

export function getBackgroundColorForMode(
  mode: 'light' | 'dark',
  darkStyle: DarkThemeStyle = 'amoled',
  _materialYouEnabled: boolean = false,
  _systemAccentHex: string = DEFAULT_SYSTEM_ACCENT_HEX,
  _accentPaletteId: AccentPaletteId = 'ocean'
): string {
  if (mode === 'light') return '#F0F1F2';
  return darkStyle === 'amoled' ? '#000000' : '#111318';
}

export type HtmlThemeAttr = 'light' | 'dark' | null;

export type TextSizePreference = 'sm' | 'md' | 'lg' | 'xl';

export const TEXT_SIZE_SCALES: Record<TextSizePreference, number> = {
  sm: 0.92,
  md: 1,
  lg: 1.08,
  xl: 1.16,
};

export const DEFAULT_GLASS_INTENSITY = 30;
export const DEFAULT_GLASS_OPACITY = 70;

export function clampGlassIntensity(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return DEFAULT_GLASS_INTENSITY;
  return Math.max(0, Math.min(150, Math.round(num)));
}

export function clampGlassOpacity(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return DEFAULT_GLASS_OPACITY;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function applyThemeCssVariables(options: {
  themeMode?: ThemeModePreference;
  mode: 'light' | 'dark';
  darkStyle: DarkThemeStyle;
  materialYouEnabled: boolean;
  systemAccentHex: string;
  accentPaletteId?: AccentPaletteId;
  glassIntensity?: number;
  glassOpacity?: number;
  textSize?: TextSizePreference;
  reduceMotion?: boolean;
}): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const {
    themeMode = 'system',
    mode,
    darkStyle,
    materialYouEnabled,
    systemAccentHex,
    accentPaletteId = 'ocean',
    glassIntensity = DEFAULT_GLASS_INTENSITY,
    glassOpacity = DEFAULT_GLASS_OPACITY,
    textSize = 'md',
    reduceMotion = false,
  } = options;
  const isLight = mode === 'light';

  root.classList.toggle('dark', !isLight);

  if (themeMode === 'system') {
    // Auto mode: let Iris @media (prefers-color-scheme: light) and :root dark default decide
    root.removeAttribute('data-theme');
  } else if (themeMode === 'light') {
    root.setAttribute('data-theme', 'light');
  } else {
    root.setAttribute('data-theme', 'dark');
  }

  // Dark AMOLED uses pure #000000 from Iris CSS; turning AMOLED off uses soft charcoal #111318
  if (!isLight && darkStyle === 'dusk') {
    root.style.setProperty('--bg', '#111318');
  } else {
    root.style.removeProperty('--bg');
  }
  root.style.removeProperty('--dlg');

  // Material You / custom palette: override only --accent / --on-accent per Iris spec
  if (materialYouEnabled || accentPaletteId !== 'ocean') {
    const accent = resolveAccentTokens(
      mode,
      materialYouEnabled,
      systemAccentHex,
      accentPaletteId
    );
    root.style.setProperty('--accent', accent.primaryMain);
    root.style.setProperty('--on-accent', accent.primaryContrastText);
  } else {
    root.style.removeProperty('--accent');
    root.style.removeProperty('--on-accent');
  }

  // Glass blur intensity (100% = Iris catalog default 25px / 40px / 22px; app default = 30%)
  const clampedGlass = clampGlassIntensity(glassIntensity);
  if (clampedGlass === 100) {
    root.style.removeProperty('--blur-bar');
    root.style.removeProperty('--blur-sheet');
    root.style.removeProperty('--blur-surface');
    root.style.removeProperty('--glass-saturate');
  } else {
    const factor = clampedGlass / 100;
    const barPx = Math.round(25 * factor);
    const sheetPx = Math.round(40 * factor);
    const surfacePx = Math.round(22 * factor);
    const saturate = clampedGlass === 0 ? 1 : Number((1 + 0.7 * Math.min(1.25, factor)).toFixed(2));
    root.style.setProperty('--blur-bar', `${barPx}px`);
    root.style.setProperty('--blur-sheet', `${sheetPx}px`);
    root.style.setProperty('--blur-surface', `${surfacePx}px`);
    root.style.setProperty('--glass-saturate', String(saturate));
  }

  // Glass surface opacity (0% = fully clear blur, 70% = default frosted glass, 100% = solid tint)
  const clampedOpacity = clampGlassOpacity(glassOpacity);
  const alpha = Number((clampedOpacity / 100).toFixed(3));
  root.style.setProperty('--glass-opacity', String(alpha));
  if (isLight) {
    root.style.setProperty('--g-bar', `rgba(255, 255, 255, ${alpha})`);
    root.style.setProperty('--g-popup', `rgba(255, 255, 255, ${alpha})`);
    root.style.setProperty('--g-dialog', `rgba(255, 255, 255, ${alpha})`);
    root.style.setProperty('--g-sheet', `rgba(255, 255, 255, ${alpha})`);
    root.style.setProperty('--g-sec', `rgba(255, 255, 255, ${alpha})`);
    root.style.setProperty('--g-seg', `rgba(15, 23, 42, ${(alpha * 0.12).toFixed(3)})`);
  } else {
    root.style.setProperty('--g-bar', `rgba(46, 46, 46, ${alpha})`);
    root.style.setProperty('--g-popup', `rgba(40, 40, 40, ${alpha})`);
    root.style.setProperty('--g-dialog', `rgba(34, 36, 44, ${alpha})`);
    root.style.setProperty('--g-sheet', `rgba(28, 30, 38, ${alpha})`);
    root.style.setProperty('--g-sec', `rgba(255, 255, 255, ${(alpha * 0.28).toFixed(3)})`);
    root.style.setProperty('--g-seg', `rgba(255, 255, 255, ${(alpha * 0.14).toFixed(3)})`);
  }

  // Text size scaling
  const textScale = TEXT_SIZE_SCALES[textSize] ?? 1;
  if (textScale === 1) {
    root.style.removeProperty('--text-scale');
  } else {
    root.style.setProperty('--text-scale', String(textScale));
  }

  // Reduce motion preference
  if (reduceMotion) {
    root.setAttribute('data-reduce-motion', 'true');
  } else {
    root.removeAttribute('data-reduce-motion');
  }
}
