import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

import { DeploymentForm } from '@/components/DeploymentForm';
import { ProjectForm } from '@/components/ProjectForm';
import { StatusDot } from '@/components/StatusDot';
import { Button, Card, Loading, Screen, Text } from '@/components/ui';
import { useDeploymentChecks, useProject, useProjectMutations } from '@/hooks/useProjects';
import { colors, spacing } from '@/theme';

function DeploymentCard({ deployment, mutations }) {
  const { data: checks = [] } = useDeploymentChecks(deployment.id);
  return (
    <Card style={styles.card}>
      <View style={styles.row}><Text variant="h2">{deployment.label}</Text><StatusDot status={deployment.current_status} checking={mutations.check.isPending} /></View>
      <Text variant="caption">{deployment.url}</Text>
      <Text variant="caption" color={colors.textSecondary}>{deployment.uptime_30d == null ? 'No uptime data' : `${deployment.uptime_30d}% uptime`} {deployment.last_latency_ms ? `· ${deployment.last_latency_ms}ms` : ''}</Text>
      {checks.slice(0, 3).map((check) => <Text key={check.id} variant="caption" color={check.ok ? colors.statusUp : colors.statusDown}>{check.ok ? '✓' : '✕'} {new Date(check.checked_at).toLocaleString()}</Text>)}
      <View style={styles.row}><Button label="Check now" loading={mutations.check.isPending} onPress={() => mutations.check.mutate(deployment.id)} /><Button label="Remove" variant="secondary" onPress={() => mutations.removeDeployment.mutate(deployment.id)} /></View>
    </Card>
  );
}

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: project, isLoading } = useProject(id);
  const mutations = useProjectMutations();
  if (isLoading) return <Screen><Loading label="Loading project" /></Screen>;
  if (!project) return <Screen><Text>Project not found.</Text></Screen>;
  const remove = () => Alert.alert('Delete project?', 'Deployments will also be removed.', [{ text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: async () => { await mutations.remove.mutateAsync(id); router.replace('/(tabs)/projects'); } }]);
  return (
    <Screen scroll>
      <Text variant="h1">{project.name}</Text>
      <Text variant="body" color={colors.textSecondary}>{project.description || 'No description'}</Text>
      <ProjectForm
        initialValues={{
          name: project.name,
          description: project.description || '',
          status: project.status,
          repo_url: project.repo_url || '',
          tags: project.tags || [],
          completed_on: project.completed_on,
          related_entry_ids: project.related_entry_ids || [],
        }}
        busy={mutations.update.isPending}
        onSubmit={(values) => mutations.update.mutateAsync({ id, values })}
      />
      <Text variant="label">Deployments</Text>
      {(project.deployments || []).map((deployment) => (
        <DeploymentCard key={deployment.id} deployment={deployment} mutations={mutations} />
      ))}
      <DeploymentForm projectId={id} busy={mutations.addDeployment.isPending} onSubmit={(values) => mutations.addDeployment.mutateAsync(values)} />
      <Button label="Delete project" variant="secondary" onPress={remove} />
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.sm }, row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm } });
