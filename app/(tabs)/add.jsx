import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EntryForm } from '@/components/EntryForm';
import { Screen, TagChip, Text } from '@/components/ui';
import { useEntryMutations } from '@/hooks/useEntries';
import { ENTRY_TYPES, entryConfig, emptyEntryValues } from '@/lib/entry-config';
import { colors, spacing } from '@/theme';

export default function AddEntryScreen() {
  const [type, setType] = useState('problem');
  const router = useRouter();
  const { create } = useEntryMutations();

  const submit = async (values) => {
    await create.mutateAsync(values);
    router.replace('/(tabs)/timeline');
  };

  return (
    <Screen scroll>
      <Text variant="h1">Log entry</Text>
      <Text variant="caption" color={colors.textSecondary} style={styles.subhead}>
        Pick a type, fill the fields, keep moving.
      </Text>
      <View style={styles.typeRow}>
        {ENTRY_TYPES.map((entryType) => (
          <TagChip
            key={entryType}
            label={entryConfig[entryType].label}
            active={type === entryType}
            onPress={() => setType(entryType)}
          />
        ))}
      </View>
      <EntryForm
        key={type}
        type={type}
        initialValues={emptyEntryValues(type)}
        submitLabel="Save entry"
        busy={create.isPending}
        onSubmit={submit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  subhead: { marginTop: spacing.xs, marginBottom: spacing.md },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
});
