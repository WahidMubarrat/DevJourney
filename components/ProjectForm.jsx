import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { Button, Input, TagChip, Text } from '@/components/ui';
import { EntryPicker } from '@/components/EntryPicker';
import { projectSchema } from '@/lib/schemas';
import { colors, spacing } from '@/theme';

const STATUSES = ['idea', 'building', 'shipped', 'archived'];

export function ProjectForm({ initialValues, onSubmit, busy }) {
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: initialValues || {
      name: '', description: '', status: 'building', repo_url: '',
      tags: [], completed_on: null, related_entry_ids: [],
    },
  });
  return (
    <View style={styles.wrap}>
      <Controller control={control} name="name" render={({ field, fieldState }) => (
        <View style={styles.field}><Input placeholder="Project name" value={field.value} onChangeText={field.onChange} invalid={!!fieldState.error} /><Text variant="caption" color={colors.danger}>{fieldState.error?.message}</Text></View>
      )} />
      <Controller control={control} name="description" render={({ field }) => (
        <Input placeholder="Description" value={field.value || ''} onChangeText={field.onChange} multiline style={styles.description} />
      )} />
      <Text variant="label">Status</Text>
      <Controller control={control} name="status" render={({ field }) => (
        <View style={styles.row}>{STATUSES.map((status) => <TagChip key={status} label={status} active={field.value === status} onPress={() => field.onChange(status)} />)}</View>
      )} />
      <Controller control={control} name="repo_url" render={({ field, fieldState }) => (
        <View style={styles.field}><Input placeholder="Repository URL" value={field.value || ''} onChangeText={field.onChange} invalid={!!fieldState.error} /><Text variant="caption" color={colors.danger}>{fieldState.error?.message}</Text></View>
      )} />
      <Controller control={control} name="tags" render={({ field }) => (
        <Input placeholder="Tags (comma separated)" value={(field.value || []).join(', ')} onChangeText={(value) => field.onChange(value.split(',').map((tag) => tag.trim()).filter(Boolean))} />
      )} />
      <Controller control={control} name="related_entry_ids" render={({ field }) => (
        <EntryPicker value={field.value} onChange={field.onChange} />
      )} />
      <Text variant="caption" color={colors.danger}>{errors.root?.message}</Text>
      <Button label="Save project" loading={busy} onPress={handleSubmit(onSubmit)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  field: { gap: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  description: { height: 92, textAlignVertical: 'top' },
});
