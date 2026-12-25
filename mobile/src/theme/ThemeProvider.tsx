import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
  useFonts,
} from '@expo-google-fonts/instrument-serif';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';

import {
  palette,
  typeScale,
  type ColorScheme,
  type ThemeColors,
  type TypeName,
} from './tokens';

/**
 * Theme provider — v1.1 Editorial with the MO-08 appearance switch.
 *
 * The preference is 'light' by default (the Editorial direction), and can be
 * changed in Profile to system / dark / light. It is stored in AsyncStorage
 * (a preference, not a credential) and restored on the next launch.
 */

export type ThemeMode = 'system' | 'light' | 'dark';

type TypeStyle = {
  fontFamily?: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontWeight: '400' | '500' | '600' | '700';
};

type ThemeContextValue = {
  colors: ThemeColors;
  scheme: ColorScheme;
  /** The user's choice: system / light / dark. */
  mode: ThemeMode;
  setMode: (next: ThemeMode) => void;
  /** Merged text styles: display/numeric carry the serif, everything else the system sans. */
  type: Record<TypeName, TypeStyle>;
  /** Raw family names, for the few places a style needs italic or a one-off size. */
  fonts: { display: string; displayItalic: string; loaded: boolean };
};

const THEME_KEY = 'fitnesslog.theme';

const FALLBACK_SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });
const FALLBACK_SERIF_ITALIC = Platform.select({
  ios: 'Georgia-Italic',
  android: 'serif',
  default: 'Georgia',
});

const SERIF_TOKENS: TypeName[] = ['displayXl', 'displayL', 'displayM', 'numeric'];

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [loaded] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('light');

  // Restore the saved preference once per launch.
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(THEME_KEY)
      .then((stored) => {
        if (alive && isThemeMode(stored)) setModeState(stored);
      })
      .catch(() => {
        // Storage unavailable: keep the Editorial default.
      });
    return () => {
      alive = false;
    };
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(() => {
      // A failed write only means the choice is not remembered; it still applies now.
    });
  }, []);

  const scheme: ColorScheme =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const fonts = useMemo(
    () => ({
      display: loaded ? 'InstrumentSerif_400Regular' : (FALLBACK_SERIF as string),
      displayItalic: loaded ? 'InstrumentSerif_400Regular_Italic' : (FALLBACK_SERIF_ITALIC as string),
      loaded,
    }),
    [loaded],
  );

  const type = useMemo(() => {
    const built = {} as Record<TypeName, TypeStyle>;
    (Object.keys(typeScale) as TypeName[]).forEach((name) => {
      const { weight, ...rest } = typeScale[name];
      built[name] = {
        ...rest,
        fontWeight: weight,
        ...(SERIF_TOKENS.includes(name) ? { fontFamily: fonts.display } : {}),
      } as TypeStyle;
    });
    return built;
  }, [fonts]);

  const value = useMemo<ThemeContextValue>(
    () => ({ colors: palette[scheme], scheme, mode, setMode, type, fonts }),
    [scheme, mode, setMode, type, fonts],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
