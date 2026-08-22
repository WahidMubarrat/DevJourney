import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { colors, spacing } from '@/theme';

interface EmptyStateProps {
  emoji: string;
  title: string;
  hint?: string;
}

/** DESIGN.md empty-state: one emoji, one playful line, one action hint.
 *  Copy lives with the caller (see DESIGN.md microcopy library). */
export function EmptyState({ emoji, title, hint }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text variant="body" color={colors.textSecondary} style={styles.title}>
        {title}
      </Text>
      {hint ? (
        <Text variant="caption" color={colors.textSecondary}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: spacing.xl * 2, gap: spacing.sm },
  emoji: { fontSize: 40 },
  title: { textAlign: 'center' },
});
