import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

async function getDashboardStats() {
  const { data, error } = await supabase.rpc('get_dashboard_stats');
  if (error) throw error;
  return data || {};
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: getDashboardStats,
    staleTime: 30_000,
  });
}
