import { Pressable, PressableProps, StyleSheet, ViewStyle } from 'react-native';

import { Text } from '@/components/ui/Text';
import { colors, radius, spacing } from '@/theme';

interface ButtonProps extends PressableProps {
  label: string;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
}

const HEIGHT = 48;

/** DESIGN.md button-primary / button-secondary.
 *  One high-emphasis (primary) action per screen. Emerald text is always
 *  onPrimary — white fails WCAG on emerald. */
export function Button({ label, variant = 'primary', loading, disabled, style, ...rest }: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' ? styles.primary : styles.secondary,
        pressed && !isDisabled && (variant === 'primary' ? styles.primaryPressed : styles.pressed),
        isDisabled && styles.disabled,
        style as ViewStyle,
      ]}
      {...rest}>
      <Text variant="label" style={variant === 'primary' ? styles.primaryText : styles.secondaryText}>
        {loading ? '…' : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: HEIGHT,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  primary: { backgroundColor: colors.primary },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  secondary: { backgroundColor: colors.surfaceHover },
  pressed: { backgroundColor: colors.border },
  disabled: { opacity: 0.6 },
  primaryText: { color: colors.onPrimary, fontWeight: '600' },
  secondaryText: { color: colors.textPrimary },
});
