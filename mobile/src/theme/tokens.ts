/**
 * Design tokens — v1.1.0 "Editorial"
 *
 * Mirrors docs/design/tokens.json, which is frozen for the build and is the source
 * of truth. v1.0 (dark + lime) is dead: the only direction is warm paper, ink and
 * vermilion, with Instrument Serif for display type and Inter for everything else.
 *
 * Never write a colour, size or spacing literal in a screen — import it from here.
 */

export const palette = {
  /** Editorial light — the product default. */
  light: {
    bg: '#F2E9D7',
    surface: '#FDF8EC',
    surfaceAlt: '#FBF5E7',
    ink: '#171006',
    inkOnPaper: '#F2E9D7',
    muted: '#6C5D45',
    faint: '#73654B',
    line: '#E4D7BE',
    lineStrong: '#C6B594',
    accent: '#C82D16',
    accentInk: '#FDF8EC',
    accentSoft: 'rgba(200, 45, 22, 0.12)',
    info: '#1B2FA8',
    ok: '#0B6B43',
    okBg: '#E4EFE3',
    btnBg: '#171006',
    btnInk: '#F2E9D7',
    stepperBg: 'rgba(23, 16, 6, 0.05)',
  },
  /** Dark theme — implemented in MO-08 (Profile > Appearance: system / light / dark). */
  dark: {
    bg: '#14110C',
    surface: '#1E1912',
    surfaceAlt: '#191510',
    ink: '#F2E9D7',
    inkOnPaper: '#14110C',
    muted: '#B6A588',
    faint: '#928269',
    line: '#3A3226',
    lineStrong: '#4A4030',
    accent: '#FF5A3C',
    accentInk: '#14110C',
    accentSoft: 'rgba(255, 90, 60, 0.14)',
    info: '#8FA0FF',
    ok: '#7ED9AC',
    okBg: '#1B2B22',
    btnBg: '#F2E9D7',
    btnInk: '#14110C',
    stepperBg: 'rgba(242, 233, 215, 0.08)',
  },
} as const;

export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 48,
  massive: 64,
} as const;

export const radius = {
  none: 0,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const size = {
  screen: { width: 390, height: 844 },
  screenPad: 20,
  hitTargetMin: 44,
  field: { height: 56, labelGap: 8 },
  button: { height: 56 },
  tabbar: { height: 92, fab: 56 },
  icon: { default: 24, tab: 22 },
  avatar: { md: 56, lg: 72 },
} as const;

/**
 * Type scale without families: the provider merges in the right family once the
 * Instrument Serif files finish loading (tokens §platform: fall back while loading,
 * never approximate with the system serif).
 */
export const typeScale = {
  displayXl: { fontSize: 52, lineHeight: 52, letterSpacing: -1.0, weight: '400' },
  displayL: { fontSize: 40, lineHeight: 42, letterSpacing: -0.8, weight: '400' },
  displayM: { fontSize: 30, lineHeight: 35, letterSpacing: -0.6, weight: '400' },
  numeric: { fontSize: 34, lineHeight: 34, letterSpacing: 0, weight: '400' },
  title: { fontSize: 26, lineHeight: 31, letterSpacing: -0.4, weight: '700' },
  headline: { fontSize: 20, lineHeight: 26, letterSpacing: -0.2, weight: '600' },
  body: { fontSize: 16, lineHeight: 24, letterSpacing: 0, weight: '400' },
  small: { fontSize: 13, lineHeight: 19, letterSpacing: 0, weight: '500' },
  micro: { fontSize: 11, lineHeight: 13, letterSpacing: 1.8, weight: '600' },
} as const;

export const motion = {
  fast: 140,
  base: 240,
  slow: 380,
  pressScale: 0.97,
} as const;

export type ColorScheme = keyof Pick<typeof palette, 'light' | 'dark'>;
export type ThemeColors = { [K in keyof (typeof palette)['light']]: string };
export type TypeName = keyof typeof typeScale;
