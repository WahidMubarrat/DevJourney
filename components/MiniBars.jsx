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

export function MonthlyBars({ title, items }) {
  const max = Math.max(...(items || []).map((item) => item.count), 1);
  return (
    <View style={styles.monthlyWrap}>
      <Text variant="h2">{title}</Text>
      <View style={styles.monthlyRow}>
        {(items || []).map((item) => (
          <View key={item.label} style={styles.monthColumn}>
            <Text variant="caption">{item.count}</Text>
            <View style={styles.monthTrack}>
              <View style={[styles.monthBar, { height: `${Math.max(item.count ? 8 : 0, (item.count / max) * 100)}%` }]} />
            </View>
            <Text variant="caption">{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { width: 92 },
  track: { flex: 1, height: 8, backgroundColor: colors.surfaceHover, borderRadius: 4, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 4 },
  monthlyWrap: { gap: spacing.sm, marginBottom: spacing.md },
  monthlyRow: { height: 132, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', gap: spacing.xs },
  monthColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  monthTrack: { flex: 1, width: '65%', justifyContent: 'flex-end', backgroundColor: colors.surfaceHover, borderRadius: 4, overflow: 'hidden' },
  monthBar: { width: '100%', backgroundColor: colors.primary, borderRadius: 4 },
});
