import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { EntryForm } from '@/components/EntryForm';
import { Loading, Screen, Text } from '@/components/ui';
import { useEntry, useEntryMutations } from '@/hooks/useEntries';
import { valuesFromEntry } from '@/lib/entry-config';

export default function EditEntryScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: entry, isLoading, error } = useEntry(id);
  const { update, remove } = useEntryMutations();

  if (isLoading) {
    return (
      <Screen>
        <Loading label="Loading entry" />
      </Screen>
    );
  }

  if (error || !entry) {
    return (
      <Screen>
        <Text variant="h1">Entry not found</Text>
      </Screen>
    );
  }

  const submit = async (values) => {
    await update.mutateAsync({ id, values });
    router.replace('/(tabs)/timeline');
  };

  const confirmDelete = () => {
    Alert.alert('Delete entry?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await remove.mutateAsync(id);
          router.replace('/(tabs)/timeline');
        },
      },
    ]);
  };

  return (
    <Screen scroll>
      <Text variant="h1">Edit entry</Text>
      <EntryForm
        type={entry.type}
        initialValues={valuesFromEntry(entry)}
        submitLabel="Save changes"
        busy={update.isPending || remove.isPending}
        onSubmit={submit}
        onDelete={confirmDelete}
      />
    </Screen>
  );
}
