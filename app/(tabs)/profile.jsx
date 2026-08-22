import { Alert } from 'react-native';

import { signOut as apiSignOut } from '@/lib/api/auth';
import { useProfile } from '@/hooks/useProfile';
import { Button, Card, Screen, Text } from '@/components/ui';
import { colors, spacing } from '@/theme';

export default function ProfileScreen() {
  const { data: profile } = useProfile();

  const confirmSignOut = () =>
    Alert.alert('Sign out?', 'Your logs stay safe on the server.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => apiSignOut() },
    ]);

  return (
    <Screen scroll>
      <Text variant="h1">Me</Text>
      <Card style={{ marginTop: spacing.md }}>
        <Text variant="label">{profile?.display_name || '…'}</Text>
        <Text variant="caption" color={colors.textSecondary}>
          Profile editing arrives in Phase 2.
        </Text>
      </Card>
      <Button
        label="Sign out"
        variant="secondary"
        onPress={confirmSignOut}
        style={{ marginTop: spacing.lg }}
      />
    </Screen>
  );
}
