/**
 * Yaarlo "Obsidian & Vault" design tokens.
 * Every text/background pair the app uses is listed in `contrastPairs` and tested against
 * WCAG AA in CI, so the UI stays readable in sunlight and for people with low vision.
 */

export const palette = {
  obsidian: '#0C0D0B',
  obsidianRaised: '#16180F',
  obsidianBorder: '#272A20',
  obsidianStrong: '#3A3D32',
  lime: '#C6F05A',
  limeDim: '#9DBF45',
  stone: '#F3F3EF',
  stoneLine: '#DADAD3',
  ink: '#0C0D0B',
  inkMuted: '#55584E',
  white: '#FFFFFF',
  mist: '#A3A69B',
  mistDim: '#8A8E82',
  danger: '#FF6B5E',
  success: '#7EE2A8',
  successOnStone: '#1E7A4B',
  warning: '#E8C547',
} as const;

export const colors = {
  dark: {
    background: palette.obsidian,
    surface: palette.obsidianRaised,
    border: palette.obsidianBorder,
    borderStrong: palette.obsidianStrong,
    glass: 'rgba(22,24,15,0.92)',
    text: palette.stone,
    textMuted: palette.mist,
    textSubtle: palette.mistDim,
    accent: palette.lime,
    onAccent: palette.ink,
    stone: palette.stone,
    onStone: palette.ink,
    onStoneMuted: palette.inkMuted,
    onStonePositive: palette.successOnStone,
    danger: palette.danger,
    success: palette.success,
    warning: palette.warning,
  },
  light: {
    background: palette.stone,
    surface: palette.white,
    border: palette.stoneLine,
    borderStrong: '#C9C9C1',
    glass: 'rgba(243,243,239,0.92)',
    text: palette.ink,
    textMuted: palette.inkMuted,
    textSubtle: '#6A6D63',
    accent: palette.lime,
    onAccent: palette.ink,
    stone: palette.white,
    onStone: palette.ink,
    onStoneMuted: palette.inkMuted,
    onStonePositive: palette.successOnStone,
    danger: '#B3261E',
    success: palette.successOnStone,
    warning: '#7A5C00',
  },
} as const;

export type ColorScheme = keyof typeof colors;
export type ThemeColors = (typeof colors)[ColorScheme];

/** 8-point grid (with 2/4/12/20 half-steps used by iOS-style layouts). */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radii = { sm: 10, md: 14, lg: 18, card: 22, sheet: 28, pill: 999 } as const;

export const layout = {
  /** Side margin on every screen. */
  screenMargin: spacing.xl,
  /** Minimum touch target. Android asks for 48dp, iOS for 44pt; we use the stricter one. */
  minTouchTarget: 48,
  tabBarHeight: 49,
} as const;

/** Kept for existing imports. */
export const minTouchTarget = layout.minTouchTarget;

export const fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
} as const;

/**
 * Outfit has no ₹ (U+20B9) glyph. The rupee sign is drawn with Inter at the matching weight
 * (see `Money`), so amounts never mix in a random system font.
 */
export const rupeeFonts = {
  regular: 'Inter_500Medium',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export type FontWeightName = keyof typeof fonts;

export interface TypeStyle {
  fontFamily: string;
  weight: FontWeightName;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
}

/** iOS-inspired type scale, set in Outfit. */
export const typography = {
  largeTitle: {
    fontFamily: fonts.bold,
    weight: 'bold',
    fontSize: 34,
    lineHeight: 41,
    letterSpacing: -0.8,
  },
  title: {
    fontFamily: fonts.bold,
    weight: 'bold',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  title2: {
    fontFamily: fonts.bold,
    weight: 'bold',
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  headline: { fontFamily: fonts.semibold, weight: 'semibold', fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.regular, weight: 'regular', fontSize: 16, lineHeight: 22 },
  callout: { fontFamily: fonts.regular, weight: 'regular', fontSize: 15, lineHeight: 21 },
  subhead: { fontFamily: fonts.medium, weight: 'medium', fontSize: 14, lineHeight: 20 },
  footnote: { fontFamily: fonts.regular, weight: 'regular', fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.regular, weight: 'regular', fontSize: 12, lineHeight: 16 },
  overline: {
    fontFamily: fonts.semibold,
    weight: 'semibold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  amountXL: {
    fontFamily: fonts.bold,
    weight: 'bold',
    fontSize: 52,
    lineHeight: 58,
    letterSpacing: -1.5,
  },
  amountL: {
    fontFamily: fonts.bold,
    weight: 'bold',
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1,
  },
  amountM: {
    fontFamily: fonts.bold,
    weight: 'bold',
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  amountS: { fontFamily: fonts.bold, weight: 'bold', fontSize: 16, lineHeight: 20 },
} as const satisfies Record<string, TypeStyle>;

export type TypeVariant = keyof typeof typography;

/** Text may grow with the phone's font size setting up to this multiple (accessibility). */
export const maxFontScale = 2;

export const motion = {
  /** Presses, chips, toggles. */
  snappy: { damping: 20, stiffness: 320, mass: 1 },
  /** Sheets and cards moving into place. */
  gentle: { damping: 18, stiffness: 180, mass: 1 },
  fast: 150,
  normal: 250,
  keyForge: 1200,
} as const;

/** Which haptic each kind of moment gets. The app maps these to expo-haptics. */
export const haptics = {
  tap: 'light',
  select: 'selection',
  splitAdded: 'success',
  settleConfirmed: 'success',
  destructive: 'warning',
} as const;

export interface ContrastPair {
  name: string;
  fg: string;
  bg: string;
  min: number;
}

/** Text/background pairs the app actually uses, with the WCAG level each must pass. */
export const contrastPairs: readonly ContrastPair[] = [
  ...(['dark', 'light'] as const).flatMap((scheme) => {
    const c = colors[scheme];
    return [
      { name: `${scheme}: text on background`, fg: c.text, bg: c.background, min: 4.5 },
      { name: `${scheme}: text on surface`, fg: c.text, bg: c.surface, min: 4.5 },
      { name: `${scheme}: muted text on background`, fg: c.textMuted, bg: c.background, min: 4.5 },
      { name: `${scheme}: muted text on surface`, fg: c.textMuted, bg: c.surface, min: 4.5 },
      { name: `${scheme}: subtle text on surface`, fg: c.textSubtle, bg: c.surface, min: 4.5 },
      { name: `${scheme}: label on accent button`, fg: c.onAccent, bg: c.accent, min: 4.5 },
      { name: `${scheme}: ink on stone card`, fg: c.onStone, bg: c.stone, min: 4.5 },
      { name: `${scheme}: muted ink on stone card`, fg: c.onStoneMuted, bg: c.stone, min: 4.5 },
      {
        name: `${scheme}: positive amount on stone card`,
        fg: c.onStonePositive,
        bg: c.stone,
        min: 4.5,
      },
      { name: `${scheme}: danger on background`, fg: c.danger, bg: c.background, min: 4.5 },
    ];
  }),
  { name: 'dark: accent text on background', fg: palette.lime, bg: palette.obsidian, min: 4.5 },
  { name: 'dark: accent text on surface', fg: palette.lime, bg: palette.obsidianRaised, min: 4.5 },
  { name: 'dark: warning on surface', fg: palette.warning, bg: palette.obsidianRaised, min: 4.5 },
];
