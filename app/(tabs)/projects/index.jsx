import { EmptyState, Screen, Text } from '@/components/ui';

export default function ProjectsScreen() {
  return (
    <Screen>
      <Text variant="h1" style={{ marginBottom: 16 }}>
        Projects
      </Text>
      <EmptyState
        emoji="🚀"
        title="Nothing shipped yet."
        hint="Your future self is waiting."
      />
    </Screen>
  );
}
