import { TextInput, StyleSheet } from 'react-native';

import { colors, radius, spacing } from '@/theme';

/** DESIGN.md input-field: surface-hover fill, danger outline when invalid. */
export function Input({ style, invalid, ...rest }) {
  return (
    <TextInput
      placeholderTextColor={colors.textSecondary}
      style={[styles.base, invalid && styles.invalid, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surfaceHover,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    height: 48,
    minHeight: 44,
    color: colors.textPrimary,
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  invalid: {
    borderColor: colors.danger,
  },
});
