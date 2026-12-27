import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { StatusDot } from '@/components/StatusDot';
import { Button, Card, EmptyState, Screen, Text } from '@/components/ui';
import { useProjects } from '@/hooks/useProjects';
import { colors, spacing } from '@/theme';

export default function ProjectsScreen() {
  const { data: projects = [], isLoading } = useProjects();
  return (
    <Screen scroll>
      <View style={styles.header}><Text variant="h1">Projects</Text><Link href="/project/new" asChild><Button label="New project" /></Link></View>
      {!isLoading && !projects.length ? <EmptyState title="Nothing shipped yet." hint="Create your first project." /> : null}
      {projects.map((project) => (
        <Link key={project.id} href={`/(tabs)/projects/${project.id}`} asChild>
          <Pressable><Card style={styles.card}><View style={styles.row}><Text variant="h2">{project.name}</Text><Text variant="caption" color={colors.primary}>{project.status}</Text></View><Text variant="caption" color={colors.textSecondary}>{project.description || 'No description'}</Text><View style={styles.row}>{(project.deployments || []).map((deployment) => <StatusDot key={deployment.id} status={deployment.current_status} />)}</View></Card></Pressable>
        </Link>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  card: { gap: spacing.sm, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
});
