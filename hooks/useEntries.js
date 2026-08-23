import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createEntry,
  deleteEntry,
  getEntry,
  listAllTags,
  listEntries,
  updateEntry,
} from '@/lib/api/entries';

export function useEntries(filters = {}) {
  return useInfiniteQuery({
    queryKey: ['entries', filters],
    initialPageParam: null,
    queryFn: ({ pageParam }) => listEntries({ ...filters, cursor: pageParam || undefined }),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

export function useEntry(id) {
  return useQuery({
    queryKey: ['entry', id],
    queryFn: () => getEntry(id),
    enabled: !!id,
  });
}

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: listAllTags,
  });
}

export function useEntryMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['entries'] });
    queryClient.invalidateQueries({ queryKey: ['tags'] });
    queryClient.invalidateQueries({ queryKey: ['stats'] });
  };

  const create = useMutation({
    mutationFn: createEntry,
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, values }) => updateEntry(id, values),
    onSuccess: (entry) => {
      queryClient.setQueryData(['entry', entry.id], entry);
      invalidate();
    },
  });

  const remove = useMutation({
    mutationFn: deleteEntry,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['entries'] });
      const snapshots = queryClient.getQueriesData({ queryKey: ['entries'] });
      for (const [key, value] of snapshots) {
        if (!value?.pages) continue;
        queryClient.setQueryData(key, {
          ...value,
          pages: value.pages.map((page) => ({
            ...page,
            items: page.items.filter((entry) => entry.id !== id),
          })),
        });
      }
      return { snapshots };
    },
    onError: (_error, _id, context) => {
      for (const [key, value] of context?.snapshots || []) {
        queryClient.setQueryData(key, value);
      }
    },
    onSettled: invalidate,
  });

  return { create, update, remove };
}
