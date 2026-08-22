import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { colors, radius, spacing } from '@/theme';

interface TagChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
}

/** DESIGN.md tag-chip / tag-chip-active: same geometry in both states so
 *  filter rows don't jump when toggled. */
export function TagChip({ label, active = false, onPress }: TagChipProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.base, active ? styles.active : null, pressed && styles.pressed]}>
      <Text variant="caption" style={active ? styles.activeText : styles.text}>
        {label}
      </Text>
    </Pressable>
  );
}

const PAD_V = 6;
const styles = StyleSheet.create({
  base: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm + PAD_V,
    paddingVertical: PAD_V,
    backgroundColor: colors.surfaceHover,
    minHeight: 32,
    justifyContent: 'center',
  },
  active: { backgroundColor: colors.primary },
  pressed: { opacity: 0.85 },
  text: { color: colors.textSecondary },
  activeText: { color: colors.onPrimary, fontWeight: '600' },
});
