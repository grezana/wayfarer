import React from 'react';
import {
  Box,
  Card,
  CardContent,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import TextFieldsRoundedIcon from '@mui/icons-material/TextFieldsRounded';
import CheckIcon from '@mui/icons-material/Check';
import {
  DARK_THEME_STYLES,
  FONT_STYLES,
  type DarkThemeStyle,
  type ThemeModePreference,
} from '../../theme/theme';
import { useThemePreference } from '../../theme/ThemePreferenceContext';

export const SettingsAppearancePage: React.FC = () => {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  const {
    themeMode,
    setThemeMode,
    darkThemeStyle,
    setDarkThemeStyle,
    fontStyleId,
    setFontStyleId,
  } = useThemePreference();

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
        gap: 2,
        alignItems: 'start',
      }}
    >
      {/* Color Mode & Dark Theme Style Card */}
      <Card sx={{ borderRadius: '26px' }}>
        <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15, mb: 2 }}>
            <PaletteOutlinedIcon color="primary" fontSize="small" />
            <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem' }}>
              Theme &amp; Color Mode
            </Typography>
          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            fontWeight={700}
            sx={{ display: 'block', mb: 0.9, fontSize: '0.68rem', letterSpacing: '0.07em' }}
          >
            COLOR MODE
          </Typography>

          <ToggleButtonGroup
            value={themeMode}
            exclusive
            fullWidth
            onChange={(_, next: ThemeModePreference | null) => {
              if (next) setThemeMode(next);
            }}
            aria-label="Color mode"
            sx={{
              background: theme.glass.pillTrackBg,
              backdropFilter: theme.glass.menuBackdrop,
              WebkitBackdropFilter: theme.glass.menuBackdrop,
              p: 0.5,
              borderRadius: 999,
              border: theme.glass.border,
              boxShadow: theme.glass.subtleShadow,
              '& .MuiToggleButton-root': {
                border: '1px solid transparent',
                borderRadius: '999px !important',
                py: 0.85,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.84rem',
                color: 'text.primary',
                transition:
                  'background 0.18s ease, color 0.16s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                '&.Mui-selected': {
                  background: theme.glass.pillActiveBg,
                  color: theme.glass.pillActiveColor,
                  fontWeight: 700,
                  borderColor: alpha(theme.palette.primary.main, isLight ? 0.24 : 0.36),
                  boxShadow: theme.glass.pillActiveShadow,
                  '&:hover': {
                    background: theme.glass.pillActiveBg,
                  },
                },
              },
            }}
          >
            <ToggleButton value="system" aria-label="Auto by system">
              Auto
            </ToggleButton>
            <ToggleButton value="light" aria-label="Light mode">
              Light
            </ToggleButton>
            <ToggleButton value="dark" aria-label="Dark mode">
              Dark
            </ToggleButton>
          </ToggleButtonGroup>

          <Typography
            variant="caption"
            color="text.secondary"
            fontWeight={700}
            sx={{ display: 'block', mt: 2.25, mb: 1, fontSize: '0.68rem', letterSpacing: '0.07em' }}
          >
            DARK THEME
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 1.15,
            }}
          >
            {DARK_THEME_STYLES.map((styleOption) => {
              const selected = darkThemeStyle === styleOption.id;
              return (
                <Box
                  key={styleOption.id}
                  component="button"
                  type="button"
                  onClick={() => setDarkThemeStyle(styleOption.id as DarkThemeStyle)}
                  aria-pressed={selected}
                  sx={{
                    appearance: 'none',
                    font: 'inherit',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    p: 1.25,
                    minHeight: 68,
                    borderRadius: '18px',
                    background: selected
                      ? theme.glass.pillActiveBg
                      : theme.glass.wellBg,
                    border: '1.5px solid',
                    borderColor: selected ? 'primary.main' : 'transparent',
                    boxShadow: selected
                      ? theme.glass.pillActiveShadow
                      : theme.glass.subtleShadow,
                    transition:
                      'transform 0.14s ease, border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease',
                    '&:active': { transform: 'scale(0.97)' },
                    '&:focus-visible': {
                      outline: `2px solid ${theme.palette.primary.main}`,
                      outlineOffset: 2,
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '11px',
                      bgcolor: styleOption.bgHex,
                      border: '1px solid rgba(255, 255, 255, 0.22)',
                      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        width: 18,
                        height: 18,
                        borderRadius: '6px',
                        bgcolor: styleOption.surfaceHex,
                        border: '1px solid rgba(255, 255, 255, 0.14)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {selected && (
                        <CheckIcon sx={{ fontSize: 13, color: theme.palette.primary.main }} />
                      )}
                    </Box>
                  </Box>

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      variant="body2"
                      fontWeight={selected ? 700 : 600}
                      color={selected ? 'primary.main' : 'text.primary'}
                      noWrap
                      sx={{ fontSize: '0.84rem', lineHeight: 1.25 }}
                    >
                      {styleOption.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      noWrap
                      sx={{ display: 'block', fontSize: '0.70rem', mt: 0.15 }}
                    >
                      {styleOption.subtitle}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>

          <Box
            sx={{
              mt: 2,
              px: 1.5,
              py: 1.15,
              borderRadius: '14px',
              bgcolor: theme.glass.wellBg,
              border: theme.glass.subtleBorder,
              display: 'flex',
              alignItems: 'center',
              gap: 1.1,
            }}
          >
            <Box
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.18)}`,
                flexShrink: 0,
              }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.73rem', lineHeight: 1.35 }}>
              Accent color automatically follows your system Material You palette on interactive elements while keeping canvases pure white, dusk, or pure black.
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Font Style Card */}
      <Card sx={{ borderRadius: '26px' }}>
        <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15, mb: 2 }}>
            <TextFieldsRoundedIcon color="primary" fontSize="small" />
            <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.05rem' }}>
              Font Style
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: 'repeat(3, minmax(0, 1fr))',
                md: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 1,
            }}
          >
            {FONT_STYLES.map((font) => {
              const selected = fontStyleId === font.id;
              return (
                <Box
                  key={font.id}
                  component="button"
                  type="button"
                  onClick={() => setFontStyleId(font.id)}
                  aria-pressed={selected}
                  sx={{
                    appearance: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    p: 1.25,
                    minHeight: 76,
                    borderRadius: '16px',
                    background: selected
                      ? theme.glass.pillActiveBg
                      : theme.glass.wellBg,
                    border: '1.5px solid',
                    borderColor: selected ? 'primary.main' : 'transparent',
                    boxShadow: selected
                      ? theme.glass.pillActiveShadow
                      : theme.glass.subtleShadow,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.25,
                    minWidth: 0,
                    transition:
                      'transform 0.14s ease, border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease',
                    '&:active': { transform: 'scale(0.97)' },
                    '&:focus-visible': {
                      outline: `2px solid ${theme.palette.primary.main}`,
                      outlineOffset: 2,
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: font.headingFamily,
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        lineHeight: 1.1,
                        color: selected ? 'primary.main' : 'text.primary',
                      }}
                    >
                      Aa
                    </Typography>
                    {selected && <CheckIcon sx={{ fontSize: 15, color: 'primary.main' }} />}
                  </Box>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color={selected ? 'primary.main' : 'text.primary'}
                    noWrap
                    sx={{ fontSize: '0.75rem' }}
                  >
                    {font.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    noWrap
                    sx={{ fontSize: '0.67rem', fontFamily: font.bodyFamily }}
                  >
                    {font.subtitle}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
