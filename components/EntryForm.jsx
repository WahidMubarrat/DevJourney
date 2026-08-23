import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, View } from 'react-native';

import { TagInput } from '@/components/TagInput';
import { Button, Input, TagChip, Text } from '@/components/ui';
import { entryConfig, emptyEntryValues } from '@/lib/entry-config';
import { entrySchemas } from '@/lib/schemas';
import { colors, spacing } from '@/theme';

function FieldError({ message }) {
  if (!message) return null;
  return (
    <Text variant="caption" color={colors.danger}>
      {message}
    </Text>
  );
}

function TextField({ control, name, placeholder, multiline }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={styles.field}>
          <Input
            placeholder={placeholder}
            value={field.value || ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            multiline={multiline}
            textAlignVertical={multiline ? 'top' : 'center'}
            style={multiline && styles.multiline}
            invalid={!!fieldState.error}
          />
          <FieldError message={fieldState.error?.message} />
        </View>
      )}
    />
  );
}

function SelectField({ control, name, options }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={styles.field}>
          <View style={styles.chipRow}>
            {options.map((option) => (
              <TagChip
                key={option}
                label={option}
                active={field.value === option}
                onPress={() => field.onChange(option)}
              />
            ))}
          </View>
          <FieldError message={fieldState.error?.message} />
        </View>
      )}
    />
  );
}

export function EntryForm({ type, initialValues, submitLabel, onSubmit, onDelete, busy }) {
  const config = entryConfig[type];
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(entrySchemas[type]),
    defaultValues: initialValues || emptyEntryValues(type),
  });

  const disabled = busy || isSubmitting;
  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Please try again.');
    }
  });

  return (
    <View>
      <Text variant="caption" color={config.color} style={styles.type}>
        {config.label}
      </Text>
      <TextField control={control} name="title" placeholder={config.titlePlaceholder} />
      <TextField control={control} name="occurred_on" placeholder="YYYY-MM-DD" />
      <Controller
        control={control}
        name="tags"
        render={({ field, fieldState }) => (
          <TagInput
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      {config.metadataFields.map((field) => {
        const name = `metadata.${field.name}`;
        if (field.type === 'select') {
          return (
            <View key={name}>
              <Text variant="label" style={styles.label}>
                {field.label}
              </Text>
              <SelectField control={control} name={name} options={field.options} />
            </View>
          );
        }
        if (field.type === 'tags') {
          return (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field: tagField, fieldState }) => (
                <TagInput
                  label={field.label}
                  value={tagField.value}
                  onChange={tagField.onChange}
                  error={fieldState.error?.message}
                />
              )}
            />
          );
        }
        return (
          <View key={name}>
            <Text variant="label" style={styles.label}>
              {field.label}
            </Text>
            <TextField control={control} name={name} placeholder={field.placeholder} />
          </View>
        );
      })}
      <TextField control={control} name="link" placeholder={config.linkPlaceholder} />
      <TextField control={control} name="notes" placeholder="Notes" multiline />
      <FieldError message={errors.root?.message} />
      <Button label={submitLabel} loading={disabled} onPress={submit} />
      {onDelete ? (
        <Button
          label="Delete"
          variant="secondary"
          disabled={disabled}
          onPress={onDelete}
          style={styles.deleteButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  type: { marginBottom: spacing.sm, textTransform: 'uppercase' },
  field: { marginBottom: spacing.md, gap: spacing.xs },
  label: { marginBottom: spacing.xs },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  multiline: { height: 92, paddingTop: spacing.sm },
  deleteButton: { marginTop: spacing.sm },
});
