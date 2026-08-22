import { Redirect, Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSession } from '@/hooks/useSession';
import { colors, radius } from '@/theme';

function TabIcon({ glyph, focused }) {
  return (
    <Text style={[styles.iconGlyph, { color: focused ? colors.primary : colors.textSecondary }]}>
      {glyph}
    </Text>
  );
}

/** Center ＋ slot rendered as the DESIGN.md fab-add (56px emerald circle). */
function AddIcon() {
  return (
    <View style={styles.fab}>
      <Text style={styles.fabGlyph}>＋</Text>
    </View>
  );
}

const ICONS = {
  index: '⌂',
  timeline: '⌥',
  projects: '⌗',
  profile: '◉',
};

export default function TabsLayout() {
  const { session, loading } = useSession();
  const insets = useSafeAreaInsets();

  // Session gate: signed-out users never see tabs.
  if (!loading && !session) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom,
        },
        tabBarLabelStyle: styles.label,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon glyph={ICONS.index} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="timeline"
        options={{
          title: 'Timeline',
          tabBarIcon: ({ focused }) => <TabIcon glyph={ICONS.timeline} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: '',
          tabBarIcon: () => <AddIcon />,
        }}
      />
      <Tabs.Screen
        name="projects/index"
        options={{
          title: 'Projects',
          tabBarIcon: ({ focused }) => <TabIcon glyph={ICONS.projects} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Me',
          tabBarIcon: ({ focused }) => <TabIcon glyph={ICONS.profile} focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11 },
  iconGlyph: { fontSize: 20, lineHeight: 24 },
  fab: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  fabGlyph: { color: colors.onPrimary, fontSize: 28, lineHeight: 32, fontWeight: '600' },
});
