import { Text } from 'react-native';
import { formatRupees, paise as toPaise } from '@yaarlo/core';
import { maxFontScale, rupeeFonts, typography, type TypeVariant } from '../tokens';
import { useTheme } from '../theme';
import { splitRupee } from '../money-text';
import { toneColor, type TextTone } from './YText';

export interface MoneyProps {
  /** Amount in whole paise (never rupees as a float). */
  paise: number;
  variant?: Extract<
    TypeVariant,
    'amountXL' | 'amountL' | 'amountM' | 'amountS' | 'headline' | 'subhead' | 'footnote'
  >;
  tone?: TextTone;
  /** Hide ".00" for whole-rupee amounts (e.g. ₹1,240). */
  compact?: boolean;
}

/**
 * Shows an amount with tabular digits. Outfit has no ₹ glyph, so the sign is drawn in Inter
 * at the matching weight instead of whatever system font the phone falls back to.
 */
export function Money({
  paise,
  variant = 'amountM',
  tone = 'default',
  compact = true,
}: MoneyProps) {
  const theme = useTheme();
  const t = typography[variant];
  let text = formatRupees(toPaise(paise));
  if (compact && text.endsWith('.00')) text = text.slice(0, -3);
  const runs = splitRupee(text);

  return (
    <Text
      maxFontSizeMultiplier={maxFontScale}
      style={{
        fontFamily: t.fontFamily,
        fontSize: t.fontSize,
        lineHeight: t.lineHeight,
        letterSpacing: 'letterSpacing' in t ? t.letterSpacing : 0,
        color: toneColor(theme, tone),
        fontVariant: ['tabular-nums'],
      }}
    >
      {runs.map((run, i) =>
        run.rupee ? (
          <Text key={i} style={{ fontFamily: rupeeFonts[t.weight] }}>
            {run.text}
          </Text>
        ) : (
          run.text
        ),
      )}
    </Text>
  );
}
