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
    seedColor: '#006A6A',
    light: {
      primaryMain: '#006A6A',
      primaryContainer: '#CCE8E7',
      onPrimaryContainer: '#002020',
      primaryAccentHover: '#004F4F',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#4A6363',
      secondaryContainer: '#CCE8E7',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#F4FBFB',
      surfaceContainer: '#E9F0F0',
      surfaceContainerHigh: '#E3EAEA',
      textPrimary: '#161D1D',
      textSecondary: '#3F4948',
      divider: 'rgba(0, 106, 106, 0.12)',
      cardBorder: 'rgba(0, 106, 106, 0.09)',
      fabShadow: '0 6px 16px rgba(0, 106, 106, 0.18)',
    },
    dark: {
      primaryMain: '#4DDADA',
      primaryContainer: '#004F4F',
      onPrimaryContainer: '#6FF7F6',
      primaryAccentHover: '#80E5E5',
      primaryContrastText: '#003737',
      secondaryMain: '#B0CCCB',
      secondaryContainer: '#324B4B',
      secondaryContrastText: '#1B3435',
      backgroundDefault: '#0E1515',
      surfaceContainer: '#1A2121',
      surfaceContainerHigh: '#252B2B',
      textPrimary: '#DEE4E3',
      textSecondary: '#BEC9C8',
      divider: 'rgba(77, 218, 218, 0.14)',
      cardBorder: 'rgba(255, 255, 255, 0.07)',
      fabShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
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
      backgroundDefault: '#F7F9FF',
      surfaceContainer: '#ECEFF7',
      surfaceContainerHigh: '#E4E9F2',
      textPrimary: '#181C22',
      textSecondary: '#43474E',
      divider: 'rgba(0, 97, 164, 0.12)',
      cardBorder: 'rgba(0, 97, 164, 0.09)',
      fabShadow: '0 6px 16px rgba(0, 97, 164, 0.18)',
    },
    dark: {
      primaryMain: '#9ECAFF',
      primaryContainer: '#00497D',
      onPrimaryContainer: '#D1E4FF',
      primaryAccentHover: '#B8D8FF',
      primaryContrastText: '#003258',
      secondaryMain: '#BBC7DB',
      secondaryContainer: '#3B4858',
      secondaryContrastText: '#253140',
      backgroundDefault: '#10141A',
      surfaceContainer: '#1B2027',
      surfaceContainerHigh: '#252B34',
      textPrimary: '#E0E2EB',
      textSecondary: '#C3C7CF',
      divider: 'rgba(158, 202, 255, 0.15)',
      cardBorder: 'rgba(255, 255, 255, 0.07)',
      fabShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
    },
  },
  {
    id: 'forest',
    name: 'Forest Sage',
    seedColor: '#2E6B3E',
    light: {
      primaryMain: '#2E6B3E',
      primaryContainer: '#B1F2BD',
      onPrimaryContainer: '#00210B',
      primaryAccentHover: '#145229',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#506352',
      secondaryContainer: '#D3E8D3',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#F5FBF5',
      surfaceContainer: '#EBF2EB',
      surfaceContainerHigh: '#E3ECE3',
      textPrimary: '#171D18',
      textSecondary: '#414941',
      divider: 'rgba(46, 107, 62, 0.12)',
      cardBorder: 'rgba(46, 107, 62, 0.09)',
      fabShadow: '0 6px 16px rgba(46, 107, 62, 0.18)',
    },
    dark: {
      primaryMain: '#95D5A2',
      primaryContainer: '#145229',
      onPrimaryContainer: '#B1F2BD',
      primaryAccentHover: '#AFE3B9',
      primaryContrastText: '#003917',
      secondaryMain: '#B7CCB7',
      secondaryContainer: '#394B3B',
      secondaryContrastText: '#233426',
      backgroundDefault: '#0F1510',
      surfaceContainer: '#1A211B',
      surfaceContainerHigh: '#242C25',
      textPrimary: '#DEE4DC',
      textSecondary: '#C0C9BF',
      divider: 'rgba(149, 213, 162, 0.14)',
      cardBorder: 'rgba(255, 255, 255, 0.07)',
      fabShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
    },
  },
  {
    id: 'terracotta',
    name: 'Sunset Clay',
    seedColor: '#9C4146',
    light: {
      primaryMain: '#9C4146',
      primaryContainer: '#FFDAD9',
      onPrimaryContainer: '#40000A',
      primaryAccentHover: '#7E292F',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#775657',
      secondaryContainer: '#FFDAD9',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#FFF8F7',
      surfaceContainer: '#F8ECEB',
      surfaceContainerHigh: '#F2E3E2',
      textPrimary: '#221919',
      textSecondary: '#524343',
      divider: 'rgba(156, 65, 70, 0.12)',
      cardBorder: 'rgba(156, 65, 70, 0.09)',
      fabShadow: '0 6px 16px rgba(156, 65, 70, 0.18)',
    },
    dark: {
      primaryMain: '#FFB3B4',
      primaryContainer: '#7E292F',
      onPrimaryContainer: '#FFDAD9',
      primaryAccentHover: '#FFC8C9',
      primaryContrastText: '#5F121B',
      secondaryMain: '#E6BDBD',
      secondaryContainer: '#5D3F40',
      secondaryContrastText: '#44292A',
      backgroundDefault: '#1A1112',
      surfaceContainer: '#261B1C',
      surfaceContainerHigh: '#322526',
      textPrimary: '#F0DEDF',
      textSecondary: '#D7C1C2',
      divider: 'rgba(255, 179, 180, 0.14)',
      cardBorder: 'rgba(255, 255, 255, 0.07)',
      fabShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
    },
  },
  {
    id: 'amber',
    name: 'Amber Dunes',
    seedColor: '#8F4E00',
    light: {
      primaryMain: '#8F4E00',
      primaryContainer: '#FFDCC0',
      onPrimaryContainer: '#2E1500',
      primaryAccentHover: '#6E3B00',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#735A42',
      secondaryContainer: '#FFDCBE',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#FFF8F4',
      surfaceContainer: '#F7EDE4',
      surfaceContainerHigh: '#F1E5DA',
      textPrimary: '#221A13',
      textSecondary: '#50453A',
      divider: 'rgba(143, 78, 0, 0.12)',
      cardBorder: 'rgba(143, 78, 0, 0.09)',
      fabShadow: '0 6px 16px rgba(143, 78, 0, 0.18)',
    },
    dark: {
      primaryMain: '#FFB877',
      primaryContainer: '#6E3B00',
      onPrimaryContainer: '#FFDCC0',
      primaryAccentHover: '#FFCA99',
      primaryContrastText: '#4C2700',
      secondaryMain: '#E2C0A4',
      secondaryContainer: '#59422C',
      secondaryContrastText: '#412D18',
      backgroundDefault: '#18120C',
      surfaceContainer: '#251D16',
      surfaceContainerHigh: '#30271F',
      textPrimary: '#EFE0D3',
      textSecondary: '#D5C3B5',
      divider: 'rgba(255, 184, 119, 0.14)',
      cardBorder: 'rgba(255, 255, 255, 0.07)',
      fabShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
    },
  },
  {
    id: 'violet',
    name: 'Twilight Iris',
    seedColor: '#6750A4',
    light: {
      primaryMain: '#6750A4',
      primaryContainer: '#EADDFF',
      onPrimaryContainer: '#21005D',
      primaryAccentHover: '#4F378B',
      primaryContrastText: '#FFFFFF',
      secondaryMain: '#625B71',
      secondaryContainer: '#E8DEF8',
      secondaryContrastText: '#FFFFFF',
      backgroundDefault: '#FCF8FF',
      surfaceContainer: '#F3EDF7',
      surfaceContainerHigh: '#ECE6F0',
      textPrimary: '#1D1B20',
      textSecondary: '#49454F',
      divider: 'rgba(103, 80, 164, 0.12)',
      cardBorder: 'rgba(103, 80, 164, 0.09)',
      fabShadow: '0 6px 16px rgba(103, 80, 164, 0.18)',
    },
    dark: {
      primaryMain: '#D0BCFF',
      primaryContainer: '#4F378B',
      onPrimaryContainer: '#EADDFF',
      primaryAccentHover: '#E2D4FF',
      primaryContrastText: '#381E72',
      secondaryMain: '#CCC2DC',
      secondaryContainer: '#4A4458',
      secondaryContrastText: '#332D41',
      backgroundDefault: '#141218',
      surfaceContainer: '#211F26',
      surfaceContainerHigh: '#2B2930',
      textPrimary: '#E6E0E9',
      textSecondary: '#CAC4D0',
      divider: 'rgba(208, 188, 255, 0.15)',
      cardBorder: 'rgba(255, 255, 255, 0.07)',
      fabShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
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

  return createTheme({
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
      borderRadius: 8,
    },
    typography: {
      fontFamily: fontPreset.bodyFamily,
      h4: {
        fontFamily: fontPreset.headingFamily,
        fontWeight: 700,
        letterSpacing: '-0.02em',
      },
      h5: {
        fontFamily: fontPreset.headingFamily,
        fontWeight: 700,
        letterSpacing: '-0.015em',
      },
      h6: {
        fontFamily: fontPreset.headingFamily,
        fontWeight: 700,
      },
      subtitle1: {
        fontFamily: fontPreset.headingFamily,
        fontWeight: 600,
      },
      button: {
        fontFamily: fontPreset.bodyFamily,
        textTransform: 'none',
        fontWeight: 600,
        letterSpacing: '0.01em',
      },
    },
    components: {
      MuiIconButton: {
        styleOverrides: {
          root: {
            minWidth: 44,
            minHeight: 44,
            '&:focus-visible': {
              outline: `2px solid ${tokens.primaryMain}`,
              outlineOffset: 2,
            },
          },
          sizeSmall: {
            minWidth: 40,
            minHeight: 40,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 48,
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
            borderRadius: 10,
            fontWeight: 600,
          },
          clickable: {
            minHeight: 36,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 14,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 24,
          },
        },
      },
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: tokens.backgroundDefault,
            WebkitTapHighlightColor: 'transparent',
            overscrollBehaviorY: 'none',
          },
        },
      },
      MuiCard: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            borderRadius: 20,
            backgroundColor: tokens.surfaceContainer,
            border: `1px solid ${tokens.cardBorder}`,
            transition: 'transform 0.18s ease, background-color 0.2s ease',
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
          },
          containedPrimary: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            borderRadius: 18,
            backgroundColor: tokens.primaryContainer,
            color: tokens.onPrimaryContainer,
            boxShadow: tokens.fabShadow,
            '&:hover': {
              backgroundColor: alpha(tokens.primaryContainer, 0.88),
            },
          },
        },
      },
      MuiBottomNavigation: {
        styleOverrides: {
          root: {
            height: 54,
            backgroundColor: 'transparent',
          },
        },
      },
      MuiBottomNavigationAction: {
        styleOverrides: {
          root: {
            color: tokens.textSecondary,
            minWidth: 0,
            padding: '4px 2px',
            margin: '4px 2px',
            borderRadius: 999,
            transition: 'background-color 0.18s ease, color 0.18s ease, transform 0.15s ease',
            '&.Mui-selected': {
              color: tokens.onPrimaryContainer,
              backgroundColor: alpha(tokens.primaryContainer, isLight ? 0.88 : 0.78),
              '& .MuiSvgIcon-root': {
                color: tokens.onPrimaryContainer,
                transform: 'scale(1.05)',
              },
            },
            '&:active': {
              transform: 'scale(0.96)',
            },
            '& .MuiSvgIcon-root': {
              fontSize: 20,
              transition: 'transform 0.18s ease',
            },
          },
          label: {
            fontSize: '0.65rem',
            fontWeight: 600,
            marginTop: 1,
            lineHeight: 1.1,
            '&.Mui-selected': {
              fontSize: '0.67rem',
              fontWeight: 700,
            },
          },
        },
      },
    },
  });
};
