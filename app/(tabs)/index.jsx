import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { MiniBars, MonthlyBars } from '@/components/MiniBars';
import { StatCard } from '@/components/StatCard';
import { Loading, Screen, Text } from '@/components/ui';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { activityStreak, chartItems, monthlyChartItems } from '@/lib/utils/stats';
import { colors } from '@/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { data, isLoading, error } = useDashboardStats();
  if (isLoading) return <Screen><Loading label="Loading dashboard" /></Screen>;
  if (error) return <Screen><Text color={colors.danger}>Could not load dashboard: {error.message}</Text></Screen>;
  const totals = data?.totals || {};
  return (
    <Screen scroll>
      <Text variant="display">Dashboard</Text>
      <Text variant="body" color={colors.textSecondary}>
        Your journey, measured.
      </Text>
      <View style={styles.grid}>
        <StatCard label="All entries" value={totals.all} />
        <StatCard label="This month" value={data?.this_month} />
        <StatCard label="Problems" value={totals.problem} onPress={() => router.push('/(tabs)/timeline?type=problem')} />
        <StatCard label="Projects" value={data?.project_count} onPress={() => router.push('/(tabs)/projects')} />
      </View>
      <Text variant="h2">Streak: {activityStreak(data?.active_dates)} days</Text>
      <MonthlyBars title="Activity by month" items={monthlyChartItems(data?.entries_per_month)} />
      <MiniBars title="Problems by difficulty" items={chartItems(data?.problems_by_difficulty)} />
      <MiniBars title="Problems by platform" items={chartItems(data?.problems_by_platform)} />
    </Screen>
  );
}

const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginVertical: 24 } });
