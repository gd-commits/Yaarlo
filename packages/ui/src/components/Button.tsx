import type { ReactNode } from 'react';
import { Pressable, View, type GestureResponderEvent } from 'react-native';
import { layout, radii, spacing } from '../tokens';
import { useTheme } from '../theme';
import { YText } from './YText';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'onStone';

export interface ButtonProps {
  label: string;
  onPress?: (e: GestureResponderEvent) => void;
  /** Fired on touch-down; the app uses it to play a haptic. */
  onPressIn?: (e: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityHint?: string;
}

/** Pill button. Always at least 48dp tall, so it is easy to hit. */
export function Button({
  label,
  onPress,
  onPressIn,
  variant = 'primary',
  icon,
  disabled,
  fullWidth,
  accessibilityHint,
}: ButtonProps) {
  const theme = useTheme();
  const look = {
    primary: { bg: theme.accent, fg: 'onStone' as const, border: theme.accent },
    secondary: { bg: 'transparent', fg: 'default' as const, border: theme.borderStrong },
    ghost: { bg: 'transparent', fg: 'accent' as const, border: 'transparent' },
    onStone: { bg: theme.onStone, fg: 'accent' as const, border: theme.onStone },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...(accessibilityHint ? { accessibilityHint } : {})}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      {...(onPress ? { onPress } : {})}
      {...(onPressIn ? { onPressIn } : {})}
      style={({ pressed }) => ({
        minHeight: layout.minTouchTarget,
        paddingHorizontal: spacing.xl,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: look.border,
        backgroundColor: look.bg,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: fullWidth ? 'stretch' : 'flex-start',
        opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        {icon}
        <YText variant="headline" tone={look.fg}>
          {label}
        </YText>
      </View>
    </Pressable>
  );
}
