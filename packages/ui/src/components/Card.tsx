import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { radii, spacing } from '../tokens';
import { useTheme } from '../theme';

export interface CardProps {
  /** `stone` is the Warm Stone money card; `surface` is the dark raised card. */
  tone?: 'stone' | 'surface';
  children: ReactNode;
  style?: ViewStyle;
}

export function Card({ tone = 'surface', children, style }: CardProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          borderRadius: radii.card,
          padding: spacing.lg,
          gap: spacing.md,
          backgroundColor: tone === 'stone' ? theme.stone : theme.surface,
          borderWidth: tone === 'stone' ? 0 : 1,
          borderColor: theme.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
