import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
  useFonts,
} from '@expo-google-fonts/instrument-serif';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import {
  palette,
  typeScale,
  type ColorScheme,
  type ThemeColors,
  type TypeName,
} from './tokens';

/**
 * Theme provider — v1.1 Editorial.
 *
 * Serif is loaded from @expo-google-fonts/instrument-serif (400 + 400 italic, the
 * only two cuts the design uses). Until the files are ready the provider exposes the
 * documented fallback so the first paint is never blank: the tokens forbid shipping
 * with a system serif, not rendering with one for 200 ms.
 */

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
  /** Merged text styles: display/numeric carry the serif, everything else the system sans. */
  type: Record<TypeName, TypeStyle>;
  /** Raw family names, for the few places a style needs italic or a one-off size. */
  fonts: { display: string; displayItalic: string; loaded: boolean };
  setScheme: (next: ColorScheme) => void;
};

const FALLBACK_SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });
const FALLBACK_SERIF_ITALIC = Platform.select({
  ios: 'Georgia-Italic',
  android: 'serif',
  default: 'Georgia',
});

const SERIF_TOKENS: TypeName[] = ['displayXl', 'displayL', 'displayM', 'numeric'];

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [loaded] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });
  const [override, setOverride] = useState<ColorScheme | null>(null);

  const scheme: ColorScheme = override ?? 'light';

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

  const setScheme = useCallback((next: ColorScheme) => setOverride(next), []);

  const value = useMemo<ThemeContextValue>(
    () => ({ colors: palette[scheme], scheme, type, fonts, setScheme }),
    [scheme, type, fonts, setScheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
