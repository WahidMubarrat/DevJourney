import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';

import { OAuthButtons } from '@/components/OAuthButtons';
import { Button, Input, Screen, Text } from '@/components/ui';
import { signIn } from '@/lib/api/auth';
import { loginSchema } from '@/lib/schemas';
import { colors, spacing } from '@/theme';

export default function LoginScreen() {
  const [submitError, setSubmitError] = useState(null);
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await signIn(values);
      // Session gate in app/_layout.jsx picks this up → tabs render.
    } catch (e) {
      setSubmitError(
        e instanceof Error
          ? 'That didn’t work. Check your email/password and retry.'
          : 'Something broke. Not your fault (probably).',
      );
    }
  });

  return (
    <Screen scroll>
      <View style={styles.lockup}>
        <Text variant="h1" style={styles.wordmark} color={colors.primary}>
          $ devjourney
        </Text>
        <Text variant="caption" color={colors.textSecondary}>
          _your journey, version-controlled_
        </Text>
      </View>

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
              placeholder="Password"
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

      <Button label="Sign in" onPress={onSubmit} loading={isSubmitting} />
      <OAuthButtons />

      <Link href="/(auth)/register" style={styles.link}>
        <Text variant="label" color={colors.primary}>
          New here? Create account
        </Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lockup: { marginTop: spacing.xl * 2, marginBottom: spacing.xl, gap: spacing.xs },
  wordmark: { fontFamily: undefined },
  field: { marginBottom: spacing.md, gap: spacing.xs },
  submitError: { marginBottom: spacing.sm },
  link: { alignSelf: 'center', marginTop: spacing.lg, minHeight: 44, justifyContent: 'center' },
});
