import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/hooks/useSession';
import { colors } from '@/theme';

/** Auth route group — signed-in users bounce straight to the tabs. */
export default function AuthLayout() {
  const { session, loading } = useSession();

  if (!loading && session) return <Redirect href="/(tabs)" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
