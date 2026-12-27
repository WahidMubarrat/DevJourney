import { Redirect, Stack } from 'expo-router';
import { useSession } from '@/hooks/useSession';

export default function ProjectLayout() {
  const { session, loading } = useSession();
  if (!loading && !session) return <Redirect href="/(auth)/login" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
