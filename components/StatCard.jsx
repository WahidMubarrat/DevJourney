import { StyleSheet } from 'react-native';

import { Card, Text } from '@/components/ui';
import { colors, spacing } from '@/theme';

export function StatCard({ label, value, onPress }) {
  return (
    <Card onTouchEnd={onPress} style={styles.card}>
      <Text variant="monoStat" color={colors.primary}>{String(value ?? 0)}</Text>
      <Text variant="caption" color={colors.textSecondary}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: '45%', gap: spacing.xs },
});
