import { Redirect } from 'expo-router';
import React from 'react';

import { useSession } from '../src/store/session';

/**
 * Single entry point: decide where the app opens.
 *
 * Signed out → auth screen. Signed in → tabs. While the stored token is being
 * replayed against /api/auth/me the root layout shows a splash, so this redirect
 * only runs once the answer is known.
 */
export default function EntryScreen() {
  const { status } = useSession();

  if (status === 'signedIn') return <Redirect href="/(tabs)" />;
  return <Redirect href="/(auth)/login" />;
}
