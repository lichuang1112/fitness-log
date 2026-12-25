import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SessionProvider, useSession } from '../src/store/session';
import { ToastProvider } from '../src/components/Toast';
import { ThemeProvider, palette, space, useTheme } from '../src/theme';

/**
 * MO-01 — the app shell.
 *
 * Provider order: query client outermost so the session store can clear the cache on
 * logout; the theme inside it because the palette never depends on the user; then the
 * safe-area provider and the navigator.
 *
 * Server data is fresh for 30 s and retried twice with backoff, which suits a log app
 * used in short bursts on a phone.
 */

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 30_000, gcTime: 5 * 60_000, refetchOnWindowFocus: false },
    mutations: { retry: 0 },
  },
});

function BootSplash() {
  const { colors, type } = useTheme();
  return (
    <View style={[styles.splash, { backgroundColor: colors.bg }]}>
      <Text style={[type.displayXl, { color: colors.ink }]}>Fitness</Text>
      <Text style={[type.displayXl, { color: colors.accent }]}>Log</Text>
      <ActivityIndicator color={colors.accent} style={{ marginTop: space.xxl }} />
    </View>
  );
}

function RootNavigator() {
  const { colors, type } = useTheme();
  const { status } = useSession();

  if (status === 'restoring') return <BootSplash />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerTitleStyle: { ...type.headline },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="workout/new"
        options={{ headerShown: false, presentation: 'modal' }}
      />
      <Stack.Screen
        name="workout/edit/[id]"
        options={{ headerShown: false, presentation: 'modal' }}
      />
      <Stack.Screen name="workout/[id]" options={{ headerShown: true, title: 'Session' }} />
    </Stack>
  );
}

/** Status bar text follows the resolved theme (light text on the dark scheme). */
function AppStatusBar() {
  const { scheme } = useTheme();
  return <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <ThemeProvider>
          <SafeAreaProvider>
            <ToastProvider>
              <AppStatusBar />
              <RootNavigator />
            </ToastProvider>
          </SafeAreaProvider>
        </ThemeProvider>
      </SessionProvider>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
