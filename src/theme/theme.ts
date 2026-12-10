import { createTheme, alpha } from '@mui/material/styles';
import {
  ACCENT_PALETTES,
  DARK_THEME_STYLES,
  DEFAULT_SYSTEM_ACCENT_HEX,
  DESIGN_RADII,
  PALETTE_TOKENS,
  detectSystemAccentColor,
  getBackgroundColorForMode,
  hexToRgba,
  resolveAccentTokens,
  resolveMaterialDarkSurfaces,
  type AccentPaletteId,
  type AccentPalettePreset,
  type DarkThemeStyle,
  type DarkThemeStyleOption,
  type ThemeModePreference,
} from './tokens';

export {
  ACCENT_PALETTES,
  DARK_THEME_STYLES,
  DEFAULT_SYSTEM_ACCENT_HEX,
  DESIGN_RADII,
  PALETTE_TOKENS,
  detectSystemAccentColor,
  getBackgroundColorForMode,
  resolveAccentTokens,
  resolveMaterialDarkSurfaces,
  type AccentPaletteId,
  type AccentPalettePreset,
  type DarkThemeStyle,
  type DarkThemeStyleOption,
  type ThemeModePreference,
};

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

export const getAppTheme = (
  mode: 'light' | 'dark',
  darkStyle: DarkThemeStyle = 'dusk',
  systemAccentHex: string = DEFAULT_SYSTEM_ACCENT_HEX,
  materialYouEnabled: boolean = false,
  accentPaletteId: AccentPaletteId = 'ocean'
) => {
  const isLight = mode === 'light';
  const isAmoled = !isLight && darkStyle === 'amoled';
  const accent = resolveAccentTokens(
    mode,
    materialYouEnabled,
    systemAccentHex,
    accentPaletteId
  );
  const appFontFamily = '"Plus Jakarta Sans", system-ui, sans-serif';

  const materialDarkSurfaces = resolveMaterialDarkSurfaces(
    materialYouEnabled,
    systemAccentHex,
    accentPaletteId
  );
  const backgroundDefault = getBackgroundColorForMode(
    mode,
    darkStyle,
    materialYouEnabled,
    systemAccentHex,
    accentPaletteId
  );
  const surfaceContainer = isLight
    ? PALETTE_TOKENS.light.surfacePaper
    : isAmoled
      ? PALETTE_TOKENS.dark.amoledSurfacePaper
      : materialDarkSurfaces.surfacePaper;
  const textPrimary = isLight
    ? PALETTE_TOKENS.light.textPrimary
    : PALETTE_TOKENS.dark.textPrimary;
  const textSecondary = isLight
    ? PALETTE_TOKENS.light.textSecondary
    : PALETTE_TOKENS.dark.textSecondary;
  const divider = isLight
    ? 'rgba(18, 21, 31, 0.08)'
    : 'rgba(255, 255, 255, 0.10)';

  const glass: FluidGlassTokens = {
    ambientMesh: backgroundDefault,
    cardBg: isLight ? PALETTE_TOKENS.light.glassFill : PALETTE_TOKENS.dark.glassFill,
    elevatedBg: isLight
      ? PALETTE_TOKENS.light.dialogFill
      : isAmoled
        ? PALETTE_TOKENS.dark.amoledDialogFill
        : materialDarkSurfaces.dialogFill,
    wellBg: isLight ? 'rgba(18, 21, 31, 0.04)' : 'rgba(255, 255, 255, 0.05)',
    controlBg: isLight ? PALETTE_TOKENS.light.glassFill : PALETTE_TOKENS.dark.glassFill,
    pillTrackBg: isLight ? PALETTE_TOKENS.light.glassFill : PALETTE_TOKENS.dark.glassFill,
    pillActiveBg: accent.primaryTint,
    pillActiveColor: accent.primaryMain,
    pillActiveShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 12px ${alpha(
      accent.primaryMain,
      isLight ? 0.12 : 0.18
    )}`,
    border: isLight
      ? `1px solid ${PALETTE_TOKENS.light.glassBorder}`
      : `1px solid ${PALETTE_TOKENS.dark.glassBorder}`,
    subtleBorder: isLight
      ? '1px solid rgba(255, 255, 255, 0.85)'
      : '1px solid rgba(255, 255, 255, 0.10)',
    shadow: isLight
      ? `${PALETTE_TOKENS.light.glassShadow}, ${PALETTE_TOKENS.light.glassHighlight}`
      : `${PALETTE_TOKENS.dark.glassShadow}, ${PALETTE_TOKENS.dark.glassHighlight}`,
    subtleShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 12px rgba(10, 15, 30, 0.08)',
    backdrop: 'blur(36px) saturate(180%)',
    menuBackdrop: 'blur(40px) saturate(190%)',
    dropdownBg: isLight
      ? 'rgba(255, 255, 255, 0.86)'
      : isAmoled
        ? 'rgba(12, 12, 16, 0.90)'
        : hexToRgba(materialDarkSurfaces.surfacePaper, 0.88),
    fabBg: isLight ? PALETTE_TOKENS.light.glassFill : PALETTE_TOKENS.dark.glassFill,
    fabBorder: isLight
      ? `1px solid ${PALETTE_TOKENS.light.glassBorder}`
      : `1px solid ${PALETTE_TOKENS.dark.glassBorder}`,
    fabShadow: `${PALETTE_TOKENS.light.glassShadow}, inset 0 1px 0 rgba(255, 255, 255, 0.25)`,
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
      borderRadius: DESIGN_RADII.input,
    },
    typography: {
      fontFamily: appFontFamily,
      h4: {
        fontFamily: appFontFamily,
        fontWeight: 800,
        letterSpacing: '-0.025em',
      },
      h5: {
        fontFamily: appFontFamily,
        fontWeight: 800,
        letterSpacing: '-0.02em',
      },
      h6: {
        fontFamily: appFontFamily,
        fontWeight: 700,
        letterSpacing: '-0.015em',
      },
      subtitle1: {
        fontFamily: appFontFamily,
        fontWeight: 700,
      },
      caption: {
        fontFamily: appFontFamily,
        fontWeight: 700,
        fontSize: '0.6875rem',
        letterSpacing: '0.08em',
      },
      button: {
        fontFamily: appFontFamily,
        textTransform: 'none',
        fontWeight: 700,
        letterSpacing: '0.005em',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: 'var(--bg)',
            color: 'var(--t)',
            fontFamily: 'var(--font)',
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
            minWidth: DESIGN_RADII.iconButton,
            minHeight: DESIGN_RADII.iconButton,
            '&:focus-visible': {
              outline: `2px solid ${accent.primaryMain}`,
              outlineOffset: 2,
            },
          },
          sizeSmall: {
            minWidth: 44,
            minHeight: 44,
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
            borderRadius: DESIGN_RADII.pill,
            fontWeight: 700,
            backdropFilter: 'blur(24px) saturate(180%)',
            WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          },
          clickable: {
            minHeight: 44,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: DESIGN_RADII.input,
            backgroundColor: glass.cardBg,
            backdropFilter: glass.backdrop,
            WebkitBackdropFilter: glass.backdrop,
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
            transition: 'background-color 0.16s ease, box-shadow 0.16s ease',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.10)',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.22)',
            },
            '&.Mui-focused': {
              boxShadow: `0 0 0 3px ${accent.primaryTint}`,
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
          root: {
            '& .MuiBackdrop-root': {
              backgroundColor: isLight
                ? PALETTE_TOKENS.light.dialogScrim
                : PALETTE_TOKENS.dark.dialogScrim,
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
            },
          },
          paper: {
            borderRadius: DESIGN_RADII.dialog,
            background: glass.elevatedBg,
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
            border: isLight
              ? `1px solid ${PALETTE_TOKENS.light.dialogBorder}`
              : `1px solid ${PALETTE_TOKENS.dark.dialogBorder}`,
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 24px 60px rgba(0, 0, 0, 0.28)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            background: glass.elevatedBg,
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
            borderTop: isLight
              ? `1px solid ${PALETTE_TOKENS.light.dialogBorder}`
              : `1px solid ${PALETTE_TOKENS.dark.dialogBorder}`,
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 24px 60px rgba(0, 0, 0, 0.28)',
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 24,
            background: glass.dropdownBg,
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
            border: glass.border,
            boxShadow: glass.shadow,
          },
          list: {
            padding: 6,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            paddingBlock: 8,
            paddingInline: 12,
            minHeight: 44,
            fontSize: '0.84rem',
            lineHeight: 1.3,
            transition: 'background-color 0.14s ease, transform 0.12s ease',
            '&:hover': {
              backgroundColor: isLight
                ? 'rgba(18, 21, 31, 0.05)'
                : 'rgba(255, 255, 255, 0.08)',
            },
            '&.Mui-selected': {
              background: accent.primaryTint,
              color: accent.primaryMain,
              fontWeight: 700,
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
              '&:hover': {
                background: accent.primaryTint,
              },
            },
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          paper: {
            marginTop: 6,
            borderRadius: 24,
            background: glass.dropdownBg,
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
            border: glass.border,
            boxShadow: glass.shadow,
          },
          listbox: {
            padding: 6,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            '& .MuiAutocomplete-option': {
              borderRadius: 14,
              paddingBlock: 8,
              paddingInline: 12,
              minHeight: 44,
              fontSize: '0.84rem',
              lineHeight: 1.3,
              transition: 'background-color 0.14s ease',
              '&.Mui-focused': {
                backgroundColor: isLight
                  ? 'rgba(18, 21, 31, 0.05)'
                  : 'rgba(255, 255, 255, 0.08)',
              },
              '&[aria-selected="true"]': {
                background: accent.primaryTint,
                color: accent.primaryMain,
                fontWeight: 700,
              },
            },
          },
        },
      },
      MuiCard: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            borderRadius: DESIGN_RADII.card,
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
            minHeight: 44,
            borderRadius: DESIGN_RADII.pill,
            paddingInline: 20,
            paddingBlock: 10,
            whiteSpace: 'nowrap',
            transition: 'transform 0.14s ease, background 0.18s ease, box-shadow 0.18s ease',
            '&:active': {
              transform: 'scale(0.97)',
            },
          },
          containedPrimary: {
            backgroundColor: accent.primaryMain,
            color: accent.primaryContrastText,
            boxShadow: `0 10px 24px ${alpha(accent.primaryMain, isLight ? 0.26 : 0.22)}, inset 0 1px 0 rgba(255, 255, 255, 0.25)`,
            '&:hover': {
              backgroundColor: accent.primaryAccentHover,
              boxShadow: `0 12px 28px ${alpha(accent.primaryMain, isLight ? 0.34 : 0.30)}, inset 0 1px 0 rgba(255, 255, 255, 0.3)`,
            },
          },
          outlined: {
            borderColor: isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.14)',
            background: glass.cardBg,
            backdropFilter: glass.backdrop,
            WebkitBackdropFilter: glass.backdrop,
            boxShadow: glass.shadow,
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            borderRadius: DESIGN_RADII.pill,
            background: accent.primaryMain,
            color: accent.primaryContrastText,
            backdropFilter: glass.menuBackdrop,
            WebkitBackdropFilter: glass.menuBackdrop,
            border: isLight
              ? '1px solid rgba(255, 255, 255, 0.45)'
              : '1px solid rgba(255, 255, 255, 0.20)',
            boxShadow: `0 14px 36px ${alpha(accent.primaryMain, 0.28)}, inset 0 1px 0 rgba(255, 255, 255, 0.25)`,
            '&:hover': {
              background: accent.primaryAccentHover,
            },
          },
        },
      },
      MuiToggleButtonGroup: {
        styleOverrides: {
          root: {
            backdropFilter: glass.backdrop,
            WebkitBackdropFilter: glass.backdrop,
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            minHeight: 44,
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
