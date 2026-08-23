import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, TagChip, Text } from '@/components/ui';
import { entryConfig } from '@/lib/entry-config';
import { colors, radius, spacing } from '@/theme';

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function EntryCard({ entry }) {
  const config = entryConfig[entry.type];
  return (
    <Link href={`/entry/${entry.id}/edit`} asChild>
      <Pressable>
        <Card style={styles.card}>
          <View style={styles.header}>
            <View style={[styles.icon, { borderColor: config.color }]}>
              <Text variant="caption" style={{ color: config.color }}>
                {config.icon}
              </Text>
            </View>
            <View style={styles.titleBlock}>
              <Text variant="label" numberOfLines={1}>
                {entry.title}
              </Text>
              <Text variant="caption" color={colors.textSecondary}>
                {config.label} - {formatDate(entry.occurred_on)}
              </Text>
            </View>
            {entry.link ? (
              <Text variant="caption" color={colors.primary}>
                link
              </Text>
            ) : null}
          </View>
          {entry.notes ? (
            <Text variant="caption" color={colors.textSecondary} numberOfLines={2}>
              {entry.notes}
            </Text>
          ) : null}
          {entry.tags?.length ? (
            <View style={styles.tags}>
              {entry.tags.slice(0, 5).map((tag) => (
                <TagChip key={tag} label={tag} />
              ))}
            </View>
          ) : null}
        </Card>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceHover,
  },
  titleBlock: { flex: 1, minWidth: 0 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
