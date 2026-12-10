import { Redirect } from 'expo-router';
import {
  Avatar,
  AvatarStack,
  Button,
  Card,
  Chip,
  Money,
  PrivacyNote,
  SectionHeader,
  YText,
  illustrationIds,
  layout,
  spacing,
  typography,
  useTheme,
  type TypeVariant,
} from '@yaarlo/ui';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const DEMO = illustrationIds.map((id, i) => ({ illustration: id, label: `Member ${i + 1}` }));

/** Developer-only gallery of every design-system piece. Never reachable in release builds. */
export default function Gallery() {
  const theme = useTheme();
  if (!__DEV__) return <Redirect href="/" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: layout.screenMargin, gap: spacing.xxl }}>
        <YText variant="largeTitle" accessibilityRole="header">
          Gallery
        </YText>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader>Type scale</SectionHeader>
          {(Object.keys(typography) as TypeVariant[])
            .filter((v) => !v.startsWith('amount'))
            .map((v) => (
              <YText key={v} variant={v}>
                {v}
              </YText>
            ))}
        </View>

        <View style={{ gap: spacing.sm }}>
          <SectionHeader>Money (₹ drawn in Inter)</SectionHeader>
          <Money paise={1240_00} variant="amountXL" />
          <Money paise={85_000} variant="amountL" />
          <Money paise={12_345_678} variant="amountM" compact={false} />
          <Money paise={-2_550} variant="amountS" tone="danger" compact={false} />
        </View>

        <View style={{ gap: spacing.md }}>
          <SectionHeader>Buttons</SectionHeader>
          <Button label="Settle up" fullWidth />
          <Button label="Not now" variant="secondary" fullWidth />
          <Button label="Join" variant="ghost" />
          <Button label="Disabled" disabled />
        </View>

        <Card tone="stone">
          <YText variant="footnote" tone="onStoneMuted">
            Overall, you are owed
          </YText>
          <Money paise={1240_00} variant="amountM" tone="onStone" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs + 2 }}>
            <Chip
              tone="accent"
              label="₹3,000 paid"
              leading={<Avatar illustration="a" label="You" size={20} />}
            />
            <Chip
              tone="stoneOutline"
              label="₹3,000"
              leading={<Avatar illustration="c" label="Member" size={20} />}
            />
          </View>
        </Card>

        <Card>
          <SectionHeader>Avatars</SectionHeader>
          <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
            {DEMO.map((m) => (
              <Avatar
                key={m.illustration}
                illustration={m.illustration}
                label={m.label}
                size={52}
              />
            ))}
          </View>
          <AvatarStack members={DEMO} ringColor={theme.surface} />
          <PrivacyNote>Real photos are encrypted and only shown to your groups.</PrivacyNote>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
