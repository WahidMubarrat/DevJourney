import { Screen, Text } from '@/components/ui';
import { colors } from '@/theme';

export default function ProfileScreen() {
  return (
    <Screen scroll>
      <Text variant="h1">Me</Text>
      <Text variant="body" color={colors.textSecondary}>
        Profile placeholder — sign out lands here in Task 10.
      </Text>
    </Screen>
  );
}
