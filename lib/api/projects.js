import { deploymentSchema, projectSchema } from '@/lib/schemas';
import { supabase } from '@/lib/supabase';

async function currentUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Not signed in');
  return data.user.id;
}

export async function listProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*, deployments(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getProject(id) {
  const { data, error } = await supabase
    .from('projects')
    .select('*, deployments(*), related_entry_ids')
    .eq('id', id)
    .single();
  if (error) throw error;
  if (!data.related_entry_ids?.length) return { ...data, related_entries: [] };
  const { data: relatedEntries, error: entriesError } = await supabase
    .from('entries')
    .select('*')
    .in('id', data.related_entry_ids);
  if (entriesError) throw entriesError;
  return { ...data, related_entries: relatedEntries || [] };
}

export async function createProject(values) {
  const user_id = await currentUserId();
  const parsed = projectSchema.parse(values);
  const { data, error } = await supabase.from('projects').insert({ ...parsed, user_id }).select('*').single();
  if (error) throw error;
  return data;
}

export async function updateProject(id, values) {
  const parsed = projectSchema.parse(values);
  const { data, error } = await supabase.from('projects').update(parsed).eq('id', id).select('*').single();
  if (error) throw error;
  return data;
}

export async function deleteProject(id) {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

export async function createDeployment(values) {
  const user_id = await currentUserId();
  const parsed = deploymentSchema.parse(values);
  const { data, error } = await supabase.from('deployments').insert({ ...parsed, user_id }).select('*').single();
  if (error) throw error;
  return data;
}

export async function updateDeployment(id, values) {
  const parsed = deploymentSchema.parse(values);
  const { data, error } = await supabase.from('deployments').update(parsed).eq('id', id).select('*').single();
  if (error) throw error;
  return data;
}

export async function deleteDeployment(id) {
  const { error } = await supabase.from('deployments').delete().eq('id', id);
  if (error) throw error;
}

export async function listDeploymentChecks(deploymentId) {
  const { data, error } = await supabase
    .from('deployment_checks')
    .select('*')
    .eq('deployment_id', deploymentId)
    .order('checked_at', { ascending: false })
    .limit(10);
  if (error) throw error;
  return data || [];
}

export async function checkDeployment(deploymentId) {
  const { data, error } = await supabase.functions.invoke('ping-deployments', {
    body: { deployment_id: deploymentId },
  });
  if (error) throw error;
  return data;
}
