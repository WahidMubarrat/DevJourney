import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  checkDeployment,
  createDeployment,
  createProject,
  deleteDeployment,
  deleteProject,
  getProject,
  listDeploymentChecks,
  listProjects,
  updateProject,
  updateDeployment,
} from '@/lib/api/projects';

export function useProjects() {
  return useQuery({ queryKey: ['projects'], queryFn: listProjects });
}

export function useProject(id) {
  return useQuery({ queryKey: ['project', id], queryFn: () => getProject(id), enabled: !!id });
}

export function useDeploymentChecks(id) {
  return useQuery({ queryKey: ['deployment-checks', id], queryFn: () => listDeploymentChecks(id), enabled: !!id });
}

export function useProjectMutations() {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['projects'] });
    queryClient.invalidateQueries({ queryKey: ['project'] });
    queryClient.invalidateQueries({ queryKey: ['stats'] });
  };
  return {
    create: useMutation({ mutationFn: createProject, onSuccess: refresh }),
    update: useMutation({ mutationFn: ({ id, values }) => updateProject(id, values), onSuccess: refresh }),
    remove: useMutation({ mutationFn: deleteProject, onSuccess: refresh }),
    addDeployment: useMutation({ mutationFn: createDeployment, onSuccess: refresh }),
    updateDeployment: useMutation({ mutationFn: ({ id, values }) => updateDeployment(id, values), onSuccess: refresh }),
    removeDeployment: useMutation({ mutationFn: deleteDeployment, onSuccess: refresh }),
    check: useMutation({
      mutationFn: checkDeployment,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['project'] });
        queryClient.invalidateQueries({ queryKey: ['deployment-checks'] });
        queryClient.invalidateQueries({ queryKey: ['stats'] });
      },
    }),
  };
}
