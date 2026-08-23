import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useSession } from '@/hooks/useSession';
import { colors } from '@/theme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

/** Root layout: providers + themed splash while the session resolves.
 *  Gating lives in the group layouts (expo-router v5 has no Stack.Protected):
 *  (tabs)/_layout redirects to login when signed out; (auth) redirects to
 *  tabs when signed in. */
export default function RootLayout() {
  const { loading } = useSession();

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      {loading ? (
        <View style={styles.splash}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="entry/[id]/edit" />
        </Stack>
      )}
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
