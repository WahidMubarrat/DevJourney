import { FlashList } from '@shopify/flash-list';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { EntryCard } from '@/components/EntryCard';
import { EmptyState, Input, Loading, Screen, TagChip, Text } from '@/components/ui';
import { useEntries, useTags } from '@/hooks/useEntries';
import { useDebounce } from '@/hooks/useDebounce';
import { ENTRY_TYPES, entryConfig } from '@/lib/entry-config';
import { colors, spacing } from '@/theme';

const FILTERS = [
  { id: null, label: 'All' },
  ...ENTRY_TYPES.map((type) => ({ id: type, label: entryConfig[type].plural })),
];

export default function TimelineScreen() {
  const { type: routeType } = useLocalSearchParams();
  const [type, setType] = useState(Array.isArray(routeType) ? routeType[0] : routeType || null);
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const debouncedSearch = useDebounce(search);
  const { data: tags = [] } = useTags();
  const filters = useMemo(
    () => ({ type: type || undefined, search: debouncedSearch.trim() || undefined, tag: tag || undefined, from: from || undefined, to: to || undefined }),
    [type, debouncedSearch, tag, from, to],
  );
  const { data, isLoading, isFetching, refetch, fetchNextPage, hasNextPage } = useEntries(filters);
  const entries = data?.pages.flatMap((page) => page.items) || [];
  const rows = [];
  let previousMonth = null;
  for (const entry of entries) {
    const month = (entry.occurred_on || entry.created_at || '').slice(0, 7);
    if (month && month !== previousMonth) {
      rows.push({ id: `month-${month}`, kind: 'month', month });
      previousMonth = month;
    }
    rows.push({ ...entry, kind: 'entry' });
  }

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
        <View style={styles.filters}>
          {tags.slice(0, 12).map((item) => <TagChip key={item} label={`#${item}`} active={tag === item} onPress={() => setTag(tag === item ? null : item)} />)}
        </View>
        <View style={styles.dateRow}>
          <Input placeholder="From YYYY-MM-DD" value={from} onChangeText={setFrom} style={styles.dateInput} />
          <Input placeholder="To YYYY-MM-DD" value={to} onChangeText={setTo} style={styles.dateInput} />
        </View>
      </View>

      {isLoading ? (
        <Loading label="Loading entries" />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => item.kind === 'month' ? (
            <View style={styles.monthHeader}><Text variant="label">{new Date(`${item.month}-01T12:00:00`).toLocaleString(undefined, { month: 'long', year: 'numeric' })}</Text></View>
          ) : <EntryCard entry={item} />}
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
  dateRow: { flexDirection: 'row', gap: spacing.sm },
  dateInput: { flex: 1 },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  separator: { height: spacing.sm },
  monthHeader: { backgroundColor: colors.background, paddingVertical: spacing.sm },
});
