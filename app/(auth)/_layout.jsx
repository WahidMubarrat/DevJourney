import { Stack } from 'expo-router';

/** Auth route group — screens render themselves full-page. */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0B1220' },
      }}
    />
  );
}
