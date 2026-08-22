import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui';
import { signInWithProvider } from '@/lib/oauth';
import { colors, spacing } from '@/theme';

const PROVIDERS = [
  { id: 'google', label: 'Continue with Google', glyph: 'G' },
  { id: 'github', label: 'Continue with GitHub', glyph: '⌨' },
];

/** DESIGN.md button-oauth pair + divider. Cancelled flows stay silent
 *  (DESIGN.md copy table); real errors surface via alert. */
export function OAuthButtons() {
  const [busy, setBusy] = useState(null);

  const onPress = async (provider) => {
    setBusy(provider);
    try {
      await signInWithProvider(provider);
    } catch (e) {
      Alert.alert('Sign-in failed', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <View style={styles.line} />
      </View>
      {PROVIDERS.map(({ id, label, glyph }) => (
        <Button
          key={id}
          label={busy === id ? '…' : `${glyph}  ${label}`}
          variant="secondary"
          disabled={!!busy}
          onPress={() => onPress(id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.md, gap: spacing.sm },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
});
