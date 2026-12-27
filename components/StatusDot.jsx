import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

const statusColors = { up: colors.statusUp, down: colors.statusDown, unknown: colors.statusUnknown };

export function StatusDot({ status, checking = false }) {
  return <View style={[styles.dot, { backgroundColor: statusColors[status] || statusColors.unknown }, checking && styles.checking]} />;
}

const styles = StyleSheet.create({
  dot: { width: 10, height: 10, borderRadius: 5 },
  checking: { opacity: 0.45 },
});
