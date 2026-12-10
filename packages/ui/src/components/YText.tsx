import { Text, type TextProps } from 'react-native';
import { maxFontScale, typography, type ThemeColors, type TypeVariant } from '../tokens';
import { useTheme } from '../theme';

export type TextTone =
  'default' | 'muted' | 'subtle' | 'accent' | 'onStone' | 'onStoneMuted' | 'positive' | 'danger';

export function toneColor(theme: ThemeColors, tone: TextTone): string {
  switch (tone) {
    case 'muted':
      return theme.textMuted;
    case 'subtle':
      return theme.textSubtle;
    case 'accent':
      return theme.accent;
    case 'onStone':
      return theme.onStone;
    case 'onStoneMuted':
      return theme.onStoneMuted;
    case 'positive':
      return theme.onStonePositive;
    case 'danger':
      return theme.danger;
    default:
      return theme.text;
  }
}

export interface YTextProps extends TextProps {
  variant?: TypeVariant;
  tone?: TextTone;
  /** Equal-width digits so amounts line up in columns. */
  tabular?: boolean;
}

/** Text in the Yaarlo type scale. Grows with the phone's font size up to 2×. */
export function YText({ variant = 'body', tone = 'default', tabular, style, ...rest }: YTextProps) {
  const theme = useTheme();
  const t = typography[variant];
  return (
    <Text
      maxFontSizeMultiplier={maxFontScale}
      {...rest}
      style={[
        {
          fontFamily: t.fontFamily,
          fontSize: t.fontSize,
          lineHeight: t.lineHeight,
          letterSpacing: 'letterSpacing' in t ? t.letterSpacing : 0,
          color: toneColor(theme, tone),
        },
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        style,
      ]}
    />
  );
}
