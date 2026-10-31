import { useRouter } from 'expo-router';

import { ProjectForm } from '@/components/ProjectForm';
import { Screen, Text } from '@/components/ui';
import { useProjectMutations } from '@/hooks/useProjects';

export default function NewProjectScreen() {
  const router = useRouter();
  const { create } = useProjectMutations();
  return <Screen scroll><Text variant="h1">New project</Text><ProjectForm busy={create.isPending} onSubmit={async (values) => { const project = await create.mutateAsync(values); router.replace(`/(tabs)/projects/${project.id}`); }} /></Screen>;
}
