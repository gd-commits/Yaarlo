import { Link } from 'expo-router';
import { Avatar, Button, PrivacyNote, YText, layout, spacing, useTheme } from '@yaarlo/ui';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

/** Pre-Phase 2 welcome. Replaced by sign-in, the 18+ gate and the key-forge flow in Phase 2. */
export default function Welcome() {
  const theme = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          flex: 1,
          paddingHorizontal: layout.screenMargin,
          justifyContent: 'center',
          gap: spacing.xl,
        }}
      >
        <Animated.View
          entering={FadeInDown.duration(500)}
          style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs }}
        >
          <YText variant="largeTitle" accessibilityRole="header">
            yaarlo
          </YText>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              marginBottom: 10,
              backgroundColor: theme.accent,
            }}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).duration(500)} style={{ gap: spacing.sm }}>
          <YText variant="title2">
            Plan the trip, split everything, never chase a friend again.
          </YText>
          <YText variant="callout" tone="muted">
            Unlimited splitting, friendly reminders and one-tap UPI settle-up, in rooms only your
            group can read.
          </YText>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(240).duration(500)}
          style={{ flexDirection: 'row', gap: spacing.sm }}
        >
          <Avatar illustration="a" label="Friend" size={44} />
          <Avatar illustration="b" label="Friend" size={44} />
          <Avatar illustration="c" label="Friend" size={44} />
          <Avatar illustration="d" label="Friend" size={44} />
          <Avatar illustration="f" label="Friend" size={44} />
        </Animated.View>
      </View>

      <View
        style={{
          paddingHorizontal: layout.screenMargin,
          paddingBottom: spacing.lg,
          gap: spacing.lg,
        }}
      >
        <PrivacyNote>End-to-end encrypted. Yaarlo can't read your rooms or your bills.</PrivacyNote>
        {__DEV__ ? (
          <Link href="/gallery" asChild>
            <Button label="Open component gallery (dev only)" variant="secondary" fullWidth />
          </Link>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
