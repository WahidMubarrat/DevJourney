import { Screen, Text } from '@/components/ui';
import { colors } from '@/theme';

/** M3 replaces this with the real dashboard. */
export default function HomeScreen() {
  return (
    <Screen scroll>
      <Text variant="display">Welcome back</Text>
      <Text variant="body" color={colors.textSecondary}>
        Dashboard placeholder — stats arrive in Milestone 3.
      </Text>
    </Screen>
  );
}
