import { Redirect, Stack } from 'expo-router';
import React from 'react';

import { useSession } from '../../src/store/session';

/** Auth screens are unreachable while signed in (MO-02). */
export default function AuthLayout() {
  const { status } = useSession();

  if (status === 'signedIn') return <Redirect href="/(tabs)" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
