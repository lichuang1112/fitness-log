import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';

import { useSession } from '../../src/store/session';
import { radius, size } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/ThemeProvider';

/**
 * MO-01 — the tab shell, Editorial styling (tokens v1.1 §components.tabbar):
 * 92 px bar on paper, 1px lineStrong top border, accent for the active tab, faint for
 * the rest, micro uppercase labels.
 */

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const FALLBACK_ICON = { active: 'barbell', inactive: 'barbell-outline' } as const;

const ICONS: Record<string, { active: IconName; inactive: IconName } | undefined> = {
  index: { active: 'home', inactive: 'home-outline' },
  stats: { active: 'stats-chart', inactive: 'stats-chart-outline' },
  profile: { active: 'person', inactive: 'person-outline' },
};

export default function TabsLayout() {
  const { colors, type } = useTheme();
  const { status } = useSession();

  // Tabs are unreachable while logged out (MO-02).
  if (status !== 'signedIn') return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.faint,
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopColor: colors.lineStrong,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: size.tabbar.height + (Platform.OS === 'ios' ? 16 : 0),
          paddingBottom: Platform.OS === 'ios' ? 24 : 12,
          paddingTop: 10,
        },
        tabBarLabelStyle: { ...type.micro, letterSpacing: 1.4 },
        sceneStyle: { backgroundColor: colors.bg },
        tabBarIconStyle: { marginBottom: 2 },
        tabBarItemStyle: { borderRadius: radius.sm },
        tabBarIcon: ({ focused, color }) => {
          const icon = ICONS[route.name] ?? FALLBACK_ICON;
          return (
            <Ionicons
              name={focused ? icon.active : icon.inactive}
              size={size.icon.tab}
              color={color as string}
            />
          );
        },
      })}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'HOME', tabBarAccessibilityLabel: 'Home tab' }}
      />
      <Tabs.Screen
        name="stats"
        options={{ title: 'STATS', tabBarAccessibilityLabel: 'Stats tab' }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'PROFILE', tabBarAccessibilityLabel: 'Profile tab' }}
      />
    </Tabs>
  );
}
