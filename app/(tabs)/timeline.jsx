import { FlashList } from '@shopify/flash-list';
import { useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { EntryCard } from '@/components/EntryCard';
import { EmptyState, Input, Loading, Screen, TagChip, Text } from '@/components/ui';
import { useEntries } from '@/hooks/useEntries';
import { ENTRY_TYPES, entryConfig } from '@/lib/entry-config';
import { colors, spacing } from '@/theme';

const FILTERS = [
  { id: null, label: 'All' },
  ...ENTRY_TYPES.map((type) => ({ id: type, label: entryConfig[type].plural })),
];

export default function TimelineScreen() {
  const [type, setType] = useState(null);
  const [search, setSearch] = useState('');
  const filters = useMemo(
    () => ({ type: type || undefined, search: search.trim() || undefined }),
    [type, search],
  );
  const { data, isLoading, isFetching, refetch, fetchNextPage, hasNextPage } = useEntries(filters);
  const entries = data?.pages.flatMap((page) => page.items) || [];

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text variant="h1">Timeline</Text>
        <Input
          placeholder="Search entries"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          style={styles.search}
        />
        <View style={styles.filters}>
          {FILTERS.map((filter) => (
            <TagChip
              key={filter.label}
              label={filter.label}
              active={type === filter.id}
              onPress={() => setType(filter.id)}
            />
          ))}
        </View>
      </View>

      {isLoading ? (
        <Loading label="Loading entries" />
      ) : (
        <FlashList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <EntryCard entry={item} />}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          onEndReached={() => {
            if (hasNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <EmptyState title="No entries yet" hint="Tap the center add button to log one." />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.md, paddingBottom: spacing.md, gap: spacing.sm },
  search: { marginTop: spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  separator: { height: spacing.sm },
});
