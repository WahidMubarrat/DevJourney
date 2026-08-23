import { useQuery } from '@tanstack/react-query';

import { getCurrentProfile } from '@/lib/api/profiles';

/** Current user's profiles row (auto-created by the signup trigger). */
export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: getCurrentProfile,
  });
}
