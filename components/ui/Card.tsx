import { View, ViewProps, StyleSheet } from 'react-native';

import { colors, radius, spacing } from '@/theme';

/** DESIGN.md card: surface fill + 1px border hairline. No shadows. */
export function Card({ style, ...rest }: ViewProps) {
  return <View style={[styles.base, style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
});
