/**
 * Yaarlo "glow" theme. Every text/background pair used in the app is listed in
 * `contrastPairs` and tested against WCAG AA so the UI stays readable.
 */

export const palette = {
  obsidian: '#0C0D0B',
  obsidianRaised: '#16180F',
  obsidianBorder: '#272A20',
  lime: '#C6F05A',
  limeDim: '#9DBF45',
  card: '#F3F3EF',
  ink: '#0C0D0B',
  white: '#FFFFFF',
  mist: '#A3A69B',
  danger: '#FF6B5E',
  success: '#7EE2A8',
} as const;

export const colors = {
  dark: {
    background: palette.obsidian,
    surface: palette.obsidianRaised,
    border: palette.obsidianBorder,
    text: palette.card,
    textMuted: palette.mist,
    accent: palette.lime,
    onAccent: palette.ink,
    danger: palette.danger,
    success: palette.success,
  },
  light: {
    background: palette.card,
    surface: palette.white,
    border: '#DADAD3',
    text: palette.ink,
    textMuted: '#55584E',
    accent: palette.lime,
    onAccent: palette.ink,
    danger: '#B3261E',
    success: '#1E7A4B',
  },
} as const;

export type ColorScheme = keyof typeof colors;
export type ThemeColors = (typeof colors)[ColorScheme];

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radii = { sm: 10, md: 16, lg: 24, pill: 999 } as const;

/** Minimum touch target (Android guideline: 48dp). */
export const minTouchTarget = 48;

export const fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
} as const;

export const typography = {
  display: { fontFamily: fonts.bold, fontSize: 40, lineHeight: 46, letterSpacing: -0.8 },
  title: { fontFamily: fonts.semibold, fontSize: 24, lineHeight: 30, letterSpacing: -0.3 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16 },
} as const;

export const motion = {
  /** Spring used for presses and sheet movement. */
  spring: { damping: 18, stiffness: 220, mass: 1 },
  fast: 150,
  normal: 250,
} as const;

/** Text/background pairs the app actually uses, with the WCAG level they must pass. */
export const contrastPairs: ReadonlyArray<{
  name: string;
  fg: string;
  bg: string;
  min: number;
}> = (['dark', 'light'] as const).flatMap((scheme) => {
  const c = colors[scheme];
  return [
    { name: `${scheme}: text on background`, fg: c.text, bg: c.background, min: 4.5 },
    { name: `${scheme}: text on surface`, fg: c.text, bg: c.surface, min: 4.5 },
    { name: `${scheme}: muted text on background`, fg: c.textMuted, bg: c.background, min: 4.5 },
    { name: `${scheme}: label on accent button`, fg: c.onAccent, bg: c.accent, min: 4.5 },
    { name: `${scheme}: danger on background`, fg: c.danger, bg: c.background, min: 4.5 },
  ];
});
