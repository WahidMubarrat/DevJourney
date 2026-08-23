import { Redirect, Stack } from 'expo-router';

import { Loading, Screen } from '@/components/ui';
import { useSession } from '@/hooks/useSession';
import { colors } from '@/theme';

export default function EntryLayout() {
  const { session, loading } = useSession();

  if (loading) {
    return (
      <Screen>
        <Loading label="Checking session" />
      </Screen>
    );
  }

  if (!session) return <Redirect href="/(auth)/login" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
