import { Text as RNText, StyleSheet } from 'react-native';

import { colors, monoFontFamily, typography } from '@/theme';

const stylesByVariant = {
  display: typography.display,
  h1: typography.h1,
  h2: typography.h2,
  body: typography.body,
  label: typography.label,
  caption: typography.caption,
  mono: { ...typography.monoStat, fontFamily: monoFontFamily },
};

/** Typography primitive — every text goes through this so DESIGN.md's
 *  type scale can't drift. `mono` applies the platform monospace face
 *  ("numbers as code" rule). */
export function Text({ variant = 'body', color, style, ...rest }) {
  return (
    <RNText style={[styles.base, stylesByVariant[variant], color ? { color } : null, style]} {...rest} />
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.textPrimary,
  },
});
