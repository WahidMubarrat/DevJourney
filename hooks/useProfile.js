import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

/** Current user's profiles row (auto-created by the signup trigger). */
export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error('Not signed in');
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userData.user.id)
        .single();
      if (error) throw error;
      return data;
    },
  });
}
