import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { colors, spacing } from '@/theme';

export function MiniBars({ title, items, color = colors.primary }) {
  const max = Math.max(...(items || []).map((item) => item.count), 1);
  return (
    <View style={styles.wrap}>
      <Text variant="h2">{title}</Text>
      {(items || []).map((item) => (
        <View key={item.label} style={styles.row}>
          <Text variant="caption" style={styles.label} numberOfLines={1}>{item.label}</Text>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(item.count / max) * 100}%`, backgroundColor: color }]} />
          </View>
          <Text variant="caption">{item.count}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { width: 92 },
  track: { flex: 1, height: 8, backgroundColor: colors.surfaceHover, borderRadius: 4, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 4 },
});
