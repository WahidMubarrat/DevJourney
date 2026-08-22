import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout } from '@/theme';

/** Page container: background color + safe areas. `padded` adds the DESIGN.md
 *  16px horizontal rhythm; `scroll` wraps content in a ScrollView. */
export function Screen({ scroll = false, padded = true, children, ...rest }) {
  const insets = useSafeAreaInsets();
  const style = [
    styles.base,
    { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, layout.bottomInset / 2) },
    padded && styles.padded,
  ];

  if (scroll) {
    return (
      <ScrollView
        style={styles.flex}
        contentContainerStyle={style}
        keyboardShouldPersistTaps="handled"
        {...rest}>
        {children}
      </ScrollView>
    );
  }
  return (
    <View style={[styles.flex, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  base: { backgroundColor: colors.background },
  padded: { paddingHorizontal: layout.screenPaddingH },
});
