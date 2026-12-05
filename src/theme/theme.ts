import { createTheme, alpha } from '@mui/material/styles';

export type ThemeModePreference = 'system' | 'light' | 'dark';

export type MaterialYouThemeId =
  | 'teal'
  | 'ocean'
  | 'forest'
  | 'terracotta'
  | 'amber'
  | 'violet';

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
  border: string;
  subtleBorder: string;
  shadow: string;
  backdrop: string;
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

interface PaletteTokens {
  primaryMain: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  primaryAccentHover: string;
  primaryContrastText: string;
  secondaryMain: string;
  secondaryContainer: string;
  secondaryContrastText: string;
  backgroundDefault: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  textPrimary: string;
  textSecondary: string;
  divider: string;
  cardBorder: string;
  fabShadow: string;
  bloomPrimary: string;
  bloomSecondary: string;
  bloomWarm: string;
}

export interface MaterialYouThemePreset {
  id: MaterialYouThemeId;
  name: string;
  seedColor: string;
  light: PaletteTokens;
  dark: PaletteTokens;
}

export const MATERIAL_YOU_THEMES: MaterialYouThemePreset[] = [
  {
    id: 'teal',
    name: 'Lagoon Teal',
    seedColor: '#006E6D',
    light: {
      primaryMain: '#006D6C',
      primaryContainer: '#CCEAE8',
      onPrimaryContainer: '#002222',
      primaryAccentHover: '#005453',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#4A6363',
      secondaryContainer: '#D4ECEA',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#EFF6F6',
      surfaceContainer: '#F5FAFA',
      surfaceContainerHigh: '#E8F0F0',
      textPrimary: '#131C1C',
      textSecondary: '#475454',
      divider: 'rgba(15, 35, 35, 0.08)',
      cardBorder: 'rgba(255, 255, 255, 0.85)',
      fabShadow: '0 10px 28px rgba(0, 109, 108, 0.18)',
      bloomPrimary: 'rgba(72, 209, 196, 0.30)',
      bloomSecondary: 'rgba(167, 178, 255, 0.24)',
      bloomWarm: 'rgba(244, 198, 162, 0.30)',
    },
    dark: {
      primaryMain: '#52E0DE',
      primaryContainer: '#0B4B4B',
      onPrimaryContainer: '#7FF9F7',
      primaryAccentHover: '#74EAE8',
      primaryContrastText: '#003434',
      secondaryMain: '#B0CCCB',
      secondaryContainer: '#2B4242',
      secondaryContrastText: '#142B2B',
      backgroundDefault: '#090F12',
      surfaceContainer: '#151D22',
      surfaceContainerHigh: '#1F2930',
      textPrimary: '#ECF2F2',
      textSecondary: '#A8B7B8',
      divider: 'rgba(255, 255, 255, 0.10)',
      cardBorder: 'rgba(255, 255, 255, 0.14)',
      fabShadow: '0 12px 32px rgba(0, 0, 0, 0.52)',
      bloomPrimary: 'rgba(16, 132, 128, 0.34)',
      bloomSecondary: 'rgba(88, 72, 184, 0.32)',
      bloomWarm: 'rgba(130, 74, 54, 0.28)',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean Blue',
    seedColor: '#0061A4',
    light: {
      primaryMain: '#0061A4',
      primaryContainer: '#D1E4FF',
      onPrimaryContainer: '#001D36',
      primaryAccentHover: '#00497D',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#535F70',
      secondaryContainer: '#D7E3F7',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#F0F5FC',
      surfaceContainer: '#F6F9FF',
      surfaceContainerHigh: '#E8EFFA',
      textPrimary: '#141B24',
      textSecondary: '#475262',
      divider: 'rgba(15, 28, 46, 0.08)',
      cardBorder: 'rgba(255, 255, 255, 0.85)',
      fabShadow: '0 10px 28px rgba(0, 97, 164, 0.18)',
      bloomPrimary: 'rgba(92, 168, 255, 0.28)',
      bloomSecondary: 'rgba(162, 174, 255, 0.24)',
      bloomWarm: 'rgba(232, 200, 178, 0.26)',
    },
    dark: {
      primaryMain: '#8DC2FF',
      primaryContainer: '#08416E',
      onPrimaryContainer: '#D1E4FF',
      primaryAccentHover: '#AED4FF',
      primaryContrastText: '#002F54',
      secondaryMain: '#BBC7DB',
      secondaryContainer: '#334154',
      secondaryContrastText: '#1F2B3A',
      backgroundDefault: '#0A0F17',
      surfaceContainer: '#151D29',
      surfaceContainerHigh: '#1E2837',
      textPrimary: '#EAF0F9',
      textSecondary: '#A8B4C6',
      divider: 'rgba(255, 255, 255, 0.10)',
      cardBorder: 'rgba(255, 255, 255, 0.14)',
      fabShadow: '0 12px 32px rgba(0, 0, 0, 0.52)',
      bloomPrimary: 'rgba(30, 105, 195, 0.34)',
      bloomSecondary: 'rgba(96, 82, 185, 0.30)',
      bloomWarm: 'rgba(115, 72, 62, 0.25)',
    },
  },
  {
    id: 'forest',
    name: 'Forest Sage',
    seedColor: '#2E6B3E',
    light: {
      primaryMain: '#286A3B',
      primaryContainer: '#C2F0CB',
      onPrimaryContainer: '#00210B',
      primaryAccentHover: '#19512A',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#4D6351',
      secondaryContainer: '#D6EBD7',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#EFF7F1',
      surfaceContainer: '#F5FBF6',
      surfaceContainerHigh: '#E7F1E9',
      textPrimary: '#141D16',
      textSecondary: '#475549',
      divider: 'rgba(18, 36, 22, 0.08)',
      cardBorder: 'rgba(255, 255, 255, 0.85)',
      fabShadow: '0 10px 28px rgba(40, 106, 59, 0.18)',
      bloomPrimary: 'rgba(105, 206, 138, 0.28)',
      bloomSecondary: 'rgba(164, 194, 240, 0.22)',
      bloomWarm: 'rgba(238, 204, 168, 0.26)',
    },
    dark: {
      primaryMain: '#8FD89E',
      primaryContainer: '#154D26',
      onPrimaryContainer: '#B8F4C4',
      primaryAccentHover: '#A9E5B5',
      primaryContrastText: '#003715',
      secondaryMain: '#B7CCB7',
      secondaryContainer: '#334736',
      secondaryContrastText: '#1F3022',
      backgroundDefault: '#09100B',
      surfaceContainer: '#141E17',
      surfaceContainerHigh: '#1E2B22',
      textPrimary: '#E9F2EA',
      textSecondary: '#A8B9AA',
      divider: 'rgba(255, 255, 255, 0.10)',
      cardBorder: 'rgba(255, 255, 255, 0.14)',
      fabShadow: '0 12px 32px rgba(0, 0, 0, 0.52)',
      bloomPrimary: 'rgba(34, 122, 62, 0.34)',
      bloomSecondary: 'rgba(72, 92, 164, 0.28)',
      bloomWarm: 'rgba(116, 78, 52, 0.25)',
    },
  },
  {
    id: 'terracotta',
    name: 'Sunset Clay',
    seedColor: '#9C4146',
    light: {
      primaryMain: '#A23E45',
      primaryContainer: '#FFDAD9',
      onPrimaryContainer: '#40000A',
      primaryAccentHover: '#82282F',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#775657',
      secondaryContainer: '#FCE2E1',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#FCF3F3',
      surfaceContainer: '#FFF8F8',
      surfaceContainerHigh: '#F5E7E7',
      textPrimary: '#221718',
      textSecondary: '#594849',
      divider: 'rgba(34, 20, 20, 0.08)',
      cardBorder: 'rgba(255, 255, 255, 0.85)',
      fabShadow: '0 10px 28px rgba(162, 62, 69, 0.18)',
      bloomPrimary: 'rgba(244, 138, 134, 0.28)',
      bloomSecondary: 'rgba(176, 174, 248, 0.22)',
      bloomWarm: 'rgba(248, 202, 166, 0.30)',
    },
    dark: {
      primaryMain: '#FFA8AA',
      primaryContainer: '#73232A',
      onPrimaryContainer: '#FFDAD9',
      primaryAccentHover: '#FFC2C3',
      primaryContrastText: '#560F17',
      secondaryMain: '#E6BDBD',
      secondaryContainer: '#533839',
      secondaryContrastText: '#3A2223',
      backgroundDefault: '#130B0D',
      surfaceContainer: '#211517',
      surfaceContainerHigh: '#2D1F21',
      textPrimary: '#F7EBEB',
      textSecondary: '#C5B0B1',
      divider: 'rgba(255, 255, 255, 0.10)',
      cardBorder: 'rgba(255, 255, 255, 0.14)',
      fabShadow: '0 12px 32px rgba(0, 0, 0, 0.52)',
      bloomPrimary: 'rgba(164, 56, 66, 0.34)',
      bloomSecondary: 'rgba(104, 72, 168, 0.28)',
      bloomWarm: 'rgba(140, 82, 52, 0.28)',
    },
  },
  {
    id: 'amber',
    name: 'Amber Dunes',
    seedColor: '#8F4E00',
    light: {
      primaryMain: '#985200',
      primaryContainer: '#FFDFC4',
      onPrimaryContainer: '#2E1500',
      primaryAccentHover: '#753E00',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#735A42',
      secondaryContainer: '#FBE4CE',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#FBF5EE',
      surfaceContainer: '#FFF9F4',
      surfaceContainerHigh: '#F3E9DF',
      textPrimary: '#211912',
      textSecondary: '#584B3F',
      divider: 'rgba(34, 24, 14, 0.08)',
      cardBorder: 'rgba(255, 255, 255, 0.85)',
      fabShadow: '0 10px 28px rgba(152, 82, 0, 0.18)',
      bloomPrimary: 'rgba(244, 174, 98, 0.28)',
      bloomSecondary: 'rgba(174, 178, 244, 0.20)',
      bloomWarm: 'rgba(248, 206, 158, 0.32)',
    },
    dark: {
      primaryMain: '#FFB774',
      primaryContainer: '#693700',
      onPrimaryContainer: '#FFDCC0',
      primaryAccentHover: '#FFC996',
      primaryContrastText: '#492500',
      secondaryMain: '#E2C0A4',
      secondaryContainer: '#523C28',
      secondaryContrastText: '#3A2816',
      backgroundDefault: '#120D08',
      surfaceContainer: '#1F1812',
      surfaceContainerHigh: '#2A211A',
      textPrimary: '#F5ECE3',
      textSecondary: '#C2B3A6',
      divider: 'rgba(255, 255, 255, 0.10)',
      cardBorder: 'rgba(255, 255, 255, 0.14)',
      fabShadow: '0 12px 32px rgba(0, 0, 0, 0.52)',
      bloomPrimary: 'rgba(164, 92, 24, 0.34)',
      bloomSecondary: 'rgba(84, 72, 168, 0.28)',
      bloomWarm: 'rgba(136, 78, 42, 0.28)',
    },
  },
  {
    id: 'violet',
    name: 'Twilight Iris',
    seedColor: '#6750A4',
    light: {
      primaryMain: '#674FA4',
      primaryContainer: '#EAE0FF',
      onPrimaryContainer: '#21005D',
      primaryAccentHover: '#4F378B',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#625B71',
      secondaryContainer: '#ECE4FA',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#F5F2FB',
      surfaceContainer: '#FAF7FF',
      surfaceContainerHigh: '#ECE7F6',
      textPrimary: '#1A1722',
      textSecondary: '#4E495C',
      divider: 'rgba(25, 20, 40, 0.08)',
      cardBorder: 'rgba(255, 255, 255, 0.85)',
      fabShadow: '0 10px 28px rgba(103, 79, 164, 0.18)',
      bloomPrimary: 'rgba(162, 140, 255, 0.28)',
      bloomSecondary: 'rgba(130, 198, 240, 0.22)',
      bloomWarm: 'rgba(242, 198, 174, 0.26)',
    },
    dark: {
      primaryMain: '#CBB6FF',
      primaryContainer: '#493282',
      onPrimaryContainer: '#EADDFF',
      primaryAccentHover: '#DDD0FF',
      primaryContrastText: '#351B6E',
      secondaryMain: '#CCC2DC',
      secondaryContainer: '#433D52',
      secondaryContrastText: '#2D273A',
      backgroundDefault: '#0D0B14',
      surfaceContainer: '#1A1724',
      surfaceContainerHigh: '#242031',
      textPrimary: '#EFEBF7',
      textSecondary: '#B6B0C6',
      divider: 'rgba(255, 255, 255, 0.10)',
      cardBorder: 'rgba(255, 255, 255, 0.14)',
      fabShadow: '0 12px 32px rgba(0, 0, 0, 0.52)',
      bloomPrimary: 'rgba(104, 76, 192, 0.36)',
      bloomSecondary: 'rgba(42, 128, 152, 0.28)',
      bloomWarm: 'rgba(122, 68, 62, 0.26)',
    },
  },
];

export function getMaterialYouPreset(id?: MaterialYouThemeId): MaterialYouThemePreset {
  return MATERIAL_YOU_THEMES.find((t) => t.id === id) ?? MATERIAL_YOU_THEMES[0];
}

export const getAppTheme = (
  mode: 'light' | 'dark',
  themeId: MaterialYouThemeId = 'teal',
  fontStyleId: FontStyleId = 'jakarta'
) => {
  const isLight = mode === 'light';
  const preset = getMaterialYouPreset(themeId);
  const tokens = isLight ? preset.light : preset.dark;
  const fontPreset = getFontStylePreset(fontStyleId);

  const glass: FluidGlassTokens = {
    ambientMesh: [
      `radial-gradient(62% 52% at 10% 8%, ${tokens.bloomPrimary} 0%, transparent 72%)`,
      `radial-gradient(58% 54% at 92% 40%, ${tokens.bloomSecondary} 0%, transparent 72%)`,
      `radial-gradient(64% 52% at 48% 96%, ${tokens.bloomWarm} 0%, transparent 74%)`,
      tokens.backgroundDefault,
    ].join(', '),
    cardBg: isLight
      ? 'linear-gradient(155deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.64) 100%)'
      : 'linear-gradient(155deg, rgba(40, 48, 62, 0.60) 0%, rgba(20, 26, 36, 0.52) 100%)',
    elevatedBg: isLight
      ? 'rgba(252, 254, 255, 0.88)'
      : 'rgba(22, 28, 38, 0.86)',
    wellBg: isLight
      ? 'rgba(15, 23, 42, 0.045)'
      : 'rgba(255, 255, 255, 0.065)',
    controlBg: isLight
      ? 'rgba(255, 255, 255, 0.74)'
      : 'rgba(28, 36, 48, 0.62)',
    pillTrackBg: isLight
      ? 'rgba(255, 255, 255, 0.66)'
      : 'rgba(255, 255, 255, 0.08)',
    pillActiveBg: isLight
      ? alpha(tokens.primaryMain, 0.14)
      : alpha(tokens.primaryMain, 0.22),
    pillActiveColor: tokens.primaryMain,
    border: isLight
      ? '1px solid rgba(255, 255, 255, 0.88)'
      : '1px solid rgba(255, 255, 255, 0.14)',
    subtleBorder: isLight
      ? '1px solid rgba(15, 23, 42, 0.07)'
      : '1px solid rgba(255, 255, 255, 0.10)',
    shadow: isLight
      ? '0 12px 32px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.92)'
      : '0 14px 36px rgba(0, 0, 0, 0.46), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
    backdrop: 'blur(24px) saturate(165%)',
    fabBg: isLight
      ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.84) 0%, rgba(242, 249, 249, 0.68) 100%)'
      : 'linear-gradient(145deg, rgba(48, 62, 74, 0.78) 0%, rgba(24, 32, 42, 0.70) 100%)',
    fabBorder: isLight
      ? '1.5px solid rgba(255, 255, 255, 0.94)'
      : '1.5px solid rgba(255, 255, 255, 0.22)',
    fabShadow: isLight
      ? `0 10px 28px rgba(15, 23, 42, 0.14), 0 0 0 1px ${alpha(tokens.primaryMain, 0.12)}, inset 0 1.5px 0 rgba(255, 255, 255, 0.96)`
      : `0 12px 32px rgba(0, 0, 0, 0.56), 0 0 0 1px ${alpha(tokens.primaryMain, 0.18)}, inset 0 1px 0 rgba(255, 255, 255, 0.22)`,
  };

  return createTheme({
    glass,
    palette: {
      mode,
      primary: {
        main: tokens.primaryMain,
        light: tokens.primaryContainer,
        dark: tokens.primaryAccentHover,
        contrastText: tokens.primaryContrastText,
      },
      secondary: {
        main: tokens.secondaryMain,
        light: tokens.secondaryContainer,
        contrastText: tokens.secondaryContrastText,
      },
      background: {
        default: tokens.backgroundDefault,
        paper: tokens.surfaceContainer,
      },
      text: {
        primary: tokens.textPrimary,
        secondary: tokens.textSecondary,
      },
      divider: tokens.divider,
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
            backgroundColor: tokens.backgroundDefault,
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
              outline: `2px solid ${tokens.primaryMain}`,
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
              outline: `2px solid ${tokens.primaryMain}`,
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
              ? 'rgba(255, 255, 255, 0.56)'
              : 'rgba(255, 255, 255, 0.05)',
            transition: 'background-color 0.16s ease, box-shadow 0.16s ease',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: isLight
                ? 'rgba(15, 23, 42, 0.12)'
                : 'rgba(255, 255, 255, 0.14)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isLight
                ? 'rgba(15, 23, 42, 0.24)'
                : 'rgba(255, 255, 255, 0.26)',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderWidth: 1.5,
              borderColor: tokens.primaryMain,
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 26,
            background: glass.elevatedBg,
            backdropFilter: 'blur(28px) saturate(175%)',
            WebkitBackdropFilter: 'blur(28px) saturate(175%)',
            border: glass.border,
            boxShadow: isLight
              ? '0 24px 60px rgba(15, 23, 42, 0.16)'
              : '0 24px 60px rgba(0, 0, 0, 0.65)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            background: glass.elevatedBg,
            backdropFilter: 'blur(28px) saturate(175%)',
            WebkitBackdropFilter: 'blur(28px) saturate(175%)',
            borderTop: glass.border,
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 18,
            background: glass.elevatedBg,
            backdropFilter: 'blur(24px) saturate(170%)',
            WebkitBackdropFilter: 'blur(24px) saturate(170%)',
            border: glass.border,
            boxShadow: isLight
              ? '0 16px 40px rgba(15, 23, 42, 0.14)'
              : '0 16px 40px rgba(0, 0, 0, 0.58)',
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
          },
          containedPrimary: {
            boxShadow: isLight
              ? `0 6px 18px ${alpha(tokens.primaryMain, 0.26)}`
              : `0 6px 20px ${alpha(tokens.primaryMain, 0.22)}`,
            '&:hover': {
              boxShadow: isLight
                ? `0 8px 22px ${alpha(tokens.primaryMain, 0.34)}`
                : `0 8px 24px ${alpha(tokens.primaryMain, 0.3)}`,
            },
          },
          outlined: {
            borderColor: isLight
              ? 'rgba(15, 23, 42, 0.14)'
              : 'rgba(255, 255, 255, 0.18)',
            backgroundColor: isLight
              ? 'rgba(255, 255, 255, 0.45)'
              : 'rgba(255, 255, 255, 0.04)',
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            background: glass.fabBg,
            color: tokens.primaryMain,
            backdropFilter: 'blur(26px) saturate(180%)',
            WebkitBackdropFilter: 'blur(26px) saturate(180%)',
            border: glass.fabBorder,
            boxShadow: glass.fabShadow,
            '&:hover': {
              background: isLight
                ? 'rgba(255, 255, 255, 0.92)'
                : 'rgba(54, 70, 84, 0.85)',
            },
          },
        },
      },
      MuiBottomNavigation: {
        styleOverrides: {
          root: {
            height: 58,
            backgroundColor: 'transparent',
          },
        },
      },
      MuiBottomNavigationAction: {
        styleOverrides: {
          root: {
            color: tokens.textSecondary,
            minWidth: 0,
            padding: '5px 4px',
            margin: '4px 3px',
            borderRadius: 999,
            transition: 'background-color 0.18s ease, color 0.18s ease, transform 0.15s ease',
            '&.Mui-selected': {
              color: tokens.primaryMain,
              backgroundColor: isLight
                ? alpha(tokens.primaryMain, 0.11)
                : alpha(tokens.primaryMain, 0.16),
              '& .MuiSvgIcon-root': {
                color: tokens.primaryMain,
                transform: 'scale(1.06)',
              },
            },
            '&:active': {
              transform: 'scale(0.95)',
            },
            '& .MuiSvgIcon-root': {
              fontSize: 20,
              transition: 'transform 0.18s ease',
            },
          },
          label: {
            fontSize: '0.67rem',
            fontWeight: 600,
            marginTop: 2,
            lineHeight: 1.1,
            '&.Mui-selected': {
              fontSize: '0.69rem',
              fontWeight: 700,
            },
          },
        },
      },
    },
  });
};
