import { useRouter } from 'expo-router';

import { Button, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/theme';

/** Add-entry sheet placeholder; the tab bar's center ＋ routes here.
 *  Real type-picker form arrives in Milestone 2 (HLD §6). */
export default function AddEntryScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Text variant="h1" style={{ marginBottom: spacing.md }}>
        What did you do?
      </Text>
      <Text variant="body" color={colors.textSecondary} style={{ marginBottom: spacing.xl }}>
        Entry forms arrive in Milestone 2.
      </Text>
      <Button label="Close" variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
