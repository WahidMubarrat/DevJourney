import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { useEntries } from '@/hooks/useEntries';
import { colors, spacing } from '@/theme';

export function EntryPicker({ value = [], onChange }) {
  const { data } = useEntries();
  const entries = data?.pages.flatMap((page) => page.items) || [];
  const toggle = (id) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  return (
    <View style={styles.wrap}>
      <Text variant="label">Related entries</Text>
      {entries.slice(0, 20).map((entry) => (
        <Pressable key={entry.id} onPress={() => toggle(entry.id)} style={styles.row}>
          <Text color={value.includes(entry.id) ? colors.primary : colors.textSecondary}>{value.includes(entry.id) ? '[x]' : '[ ]'}</Text>
          <Text numberOfLines={1} style={styles.title}>{entry.title}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 40 },
  title: { flex: 1 },
});
