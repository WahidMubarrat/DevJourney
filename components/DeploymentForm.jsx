import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { Button, Input, Text } from '@/components/ui';
import { deploymentSchema } from '@/lib/schemas';
import { colors, spacing } from '@/theme';

export function DeploymentForm({ projectId, onSubmit, busy }) {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(deploymentSchema),
    defaultValues: { project_id: projectId, label: 'production', url: '', provider: '' },
  });
  return (
    <View style={styles.wrap}>
      <Controller control={control} name="label" render={({ field }) => <Input placeholder="Label" value={field.value} onChangeText={field.onChange} />} />
      <Controller control={control} name="url" render={({ field, fieldState }) => <View><Input placeholder="https://example.com" value={field.value} onChangeText={field.onChange} invalid={!!fieldState.error} /><Text variant="caption" color={colors.danger}>{fieldState.error?.message}</Text></View>} />
      <Controller control={control} name="provider" render={({ field }) => <Input placeholder="Provider (Vercel, Netlify...)" value={field.value} onChangeText={field.onChange} />} />
      <Button label="Add deployment" loading={busy} onPress={handleSubmit(onSubmit)} />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { gap: spacing.sm } });
