import { useColorScheme } from 'react-native';
import { colors, type ThemeColors } from './tokens';

/** Yaarlo is dark-first: the glow theme is used unless the phone asks for light. */
export function useTheme(): ThemeColors {
  return useColorScheme() === 'light' ? colors.light : colors.dark;
}
