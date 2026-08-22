import { EmptyState, Screen, Text } from '@/components/ui';

export default function TimelineScreen() {
  return (
    <Screen>
      <Text variant="h1" style={{ marginBottom: 16 }}>
        Timeline
      </Text>
      <EmptyState
        emoji="🌱"
        title="No commits yet"
        hint="Tap ＋ to log your first win."
      />
    </Screen>
  );
}
