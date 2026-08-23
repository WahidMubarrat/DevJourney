import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Input, TagChip, Text } from '@/components/ui';
import { useTags } from '@/hooks/useEntries';
import { colors, spacing } from '@/theme';

function normalizeTag(tag) {
  return tag.trim().toLowerCase();
}

export function TagInput({ label = 'Tags', value = [], onChange, error }) {
  const [draft, setDraft] = useState('');
  const { data: allTags = [] } = useTags();

  const suggestions = useMemo(() => {
    const needle = normalizeTag(draft);
    return allTags
      .filter((tag) => !value.includes(tag))
      .filter((tag) => !needle || tag.includes(needle))
      .slice(0, 6);
  }, [allTags, draft, value]);

  const addTag = (tag) => {
    const next = normalizeTag(tag);
    if (!next || value.includes(next)) return;
    onChange([...value, next]);
    setDraft('');
  };

  const removeTag = (tag) => {
    onChange(value.filter((item) => item !== tag));
  };

  return (
    <View style={styles.wrap}>
      <Text variant="label">{label}</Text>
      <View style={styles.row}>
        {value.map((tag) => (
          <TagChip key={tag} label={`${tag} x`} onPress={() => removeTag(tag)} />
        ))}
      </View>
      <Input
        placeholder="Add tag"
        autoCapitalize="none"
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => addTag(draft)}
        invalid={!!error}
      />
      {suggestions.length ? (
        <View style={styles.row}>
          {suggestions.map((tag) => (
            <TagChip key={tag} label={tag} onPress={() => addTag(tag)} />
          ))}
        </View>
      ) : null}
      {draft.trim() ? (
        <Pressable onPress={() => addTag(draft)} hitSlop={8}>
          <Text variant="caption" color={colors.primary}>
            {`Add "${normalizeTag(draft)}"`}
          </Text>
        </Pressable>
      ) : null}
      {error ? (
        <Text variant="caption" color={colors.danger}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs, marginBottom: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
