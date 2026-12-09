import { radii, spacing, typography } from '@yaarlo/ui';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemeColors } from '@/theme/use-theme';

const FEATURES = ['Split money', 'Private chat', 'Plans', 'Streaks'] as const;

/** Phase 0 shell. Replaced by the welcome + sign-in flow in Phase 1. */
export default function Welcome() {
  const c = useThemeColors();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: c.background }]}>
      <View style={styles.hero}>
        <Animated.View entering={FadeInDown.duration(500)} style={styles.wordmarkRow}>
          <Text accessibilityRole="header" style={[typography.display, { color: c.text }]}>
            yaarlo
          </Text>
          <View style={[styles.glowDot, { backgroundColor: c.accent, shadowColor: c.accent }]} />
        </Animated.View>

        <Animated.Text
          entering={FadeInDown.delay(120).duration(500)}
          style={[typography.body, styles.tagline, { color: c.textMuted }]}
        >
          Split, chat, plan and keep streaks with your people.
        </Animated.Text>

        <Animated.View entering={FadeInDown.delay(240).duration(500)} style={styles.pills}>
          {FEATURES.map((f) => (
            <View
              key={f}
              style={[styles.pill, { backgroundColor: c.surface, borderColor: c.border }]}
            >
              <Text style={[typography.label, { color: c.text }]}>{f}</Text>
            </View>
          ))}
        </Animated.View>
      </View>

      <Text style={[typography.caption, styles.footer, { color: c.textMuted }]}>
        Private by design · End-to-end encrypted
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: spacing.xl },
  hero: { flex: 1, justifyContent: 'center', gap: spacing.lg },
  wordmarkRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs },
  glowDot: {
    width: 12,
    height: 12,
    borderRadius: radii.pill,
    marginBottom: 12,
    shadowOpacity: 0.9,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  tagline: { maxWidth: 300 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  pill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  footer: { textAlign: 'center', paddingBottom: spacing.lg },
});
