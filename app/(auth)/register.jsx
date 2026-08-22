import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';

import { OAuthButtons } from '@/components/OAuthButtons';
import { Button, Input, Screen, Text } from '@/components/ui';
import { signUp } from '@/lib/api/auth';
import { registerSchema } from '@/lib/schemas';
import { colors, spacing } from '@/theme';

export default function RegisterScreen() {
  const [submitError, setSubmitError] = useState(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await signUp(values);
      // "Confirm email" is disabled for v1 (HLD M1 pre-flight), so a session
      // is issued immediately and the gate shows the tabs.
    } catch (e) {
      setSubmitError(
        e instanceof Error && /already registered/i.test(e.message)
          ? 'That email already has an account. Try signing in.'
          : e instanceof Error
            ? e.message
            : 'Something broke. Not your fault (probably).',
      );
    }
  });

  return (
    <Screen scroll>
      <View style={styles.lockup}>
        <Text variant="h1">Create account</Text>
        <Text variant="caption" color={colors.textSecondary}>
          _initialize your journey_
        </Text>
      </View>

      <Controller
        control={control}
        name="displayName"
        render={({ field, fieldState }) => (
          <View style={styles.field}>
            <Input
              placeholder="Display name"
              autoCapitalize="words"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              invalid={!!fieldState.error}
            />
            {fieldState.error ? (
              <Text variant="caption" color={colors.danger}>
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <View style={styles.field}>
            <Input
              placeholder="Email"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              invalid={!!fieldState.error}
            />
            {fieldState.error ? (
              <Text variant="caption" color={colors.danger}>
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <View style={styles.field}>
            <Input
              placeholder="Password (6+ characters)"
              secureTextEntry
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              invalid={!!fieldState.error}
            />
            {fieldState.error ? (
              <Text variant="caption" color={colors.danger}>
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        )}
      />

      {submitError ? (
        <Text variant="caption" color={colors.danger} style={styles.submitError}>
          {submitError}
        </Text>
      ) : null}

      <Button label="Create account" onPress={onSubmit} loading={isSubmitting} />
      <OAuthButtons />

      <Link href="/(auth)/login" style={styles.link}>
        <Text variant="label" color={colors.primary}>
          Already have an account? Sign in
        </Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lockup: { marginTop: spacing.xl * 2, marginBottom: spacing.xl, gap: spacing.xs },
  field: { marginBottom: spacing.md, gap: spacing.xs },
  submitError: { marginBottom: spacing.sm },
  link: { alignSelf: 'center', marginTop: spacing.lg, minHeight: 44, justifyContent: 'center' },
});
