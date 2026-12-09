import { useColorScheme } from 'react-native';
import { colors, type ThemeColors } from '@yaarlo/ui';

/** Yaarlo is dark-first: the glow theme is the default unless the phone asks for light. */
export function useThemeColors(): ThemeColors {
  return useColorScheme() === 'light' ? colors.light : colors.dark;
}
