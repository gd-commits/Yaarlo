import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { radii, spacing } from '../tokens';
import { useTheme } from '../theme';
import { YText } from './YText';

/** Small uppercase label above a group of rows. */
export function SectionHeader({ children }: { children: string }) {
  return (
    <YText variant="overline" tone="muted" accessibilityRole="header">
      {children.toUpperCase()}
    </YText>
  );
}

export interface ChipProps {
  label: string;
  tone?: 'accent' | 'outline' | 'stoneOutline';
  leading?: ReactNode;
}

/** Non-interactive pill for statuses and shares (e.g. "₹3,000 ✓"). */
export function Chip({ label, tone = 'outline', leading }: ChipProps) {
  const theme = useTheme();
  const look = {
    accent: { bg: theme.onStone, border: theme.onStone, fg: 'accent' as const },
    outline: { bg: 'transparent', border: theme.borderStrong, fg: 'default' as const },
    stoneOutline: { bg: 'transparent', border: '#C9C9C1', fg: 'onStone' as const },
  }[tone];
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs + 1,
        paddingVertical: 3,
        paddingLeft: leading ? 3 : spacing.md,
        paddingRight: spacing.md,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: look.border,
        backgroundColor: look.bg,
      }}
    >
      {leading}
      <YText variant="caption" tone={look.fg} tabular>
        {label}
      </YText>
    </View>
  );
}

/** Privacy explained in words, not just an icon (design rule from the review). */
export function PrivacyNote({ children }: { children: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
      <Svg
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        <Path
          d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"
          stroke={theme.accent}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <YText variant="caption" tone="muted" style={{ flex: 1 }}>
        {children}
      </YText>
    </View>
  );
}
