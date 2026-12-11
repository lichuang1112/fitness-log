# Design tokens — v1.0.0

Machine-readable source of truth: [`tokens.json`](tokens.json). This page is the human-readable version for review; if the two disagree, `tokens.json` wins and this page is wrong.

Scope: dark theme is the product default. Light theme values are listed for P2 only — do not implement light mode in v1.

## Color (dark)

| Token | Value | Use |
|---|---|---|
| `color.dark.bg` | `#0E1110` | App background |
| `color.dark.surface` | `#171B19` | Cards, list containers |
| `color.dark.surfaceRaised` | `#212724` | Inputs, stat tiles, pills |
| `color.dark.surfaceSunken` | `#0A0D0C` | Bottom sheets, modals |
| `color.dark.border` | `#2C3531` | 1px dividers and card outlines |
| `color.dark.borderStrong` | `#3A4741` | Focused/hovered outlines |
| `color.dark.text` | `#F3F6F4` | Primary text |
| `color.dark.textMuted` | `#9BA6A1` | Secondary text, meta lines |
| `color.dark.textFaint` | `#6C7772` | Placeholders, disabled |
| `color.dark.accent` | `#C9F45A` | Primary CTA, active tab, streak, charts |
| `color.dark.accentPressed` | `#B4DC46` | Pressed state of any accent surface |
| `color.dark.onAccent` | `#10160B` | Text/icon on accent |
| `color.dark.accentSoft` | `#C9F45A1F` | Tint behind accent icons |
| `color.dark.success` | `#46D39A` | Saved state, PR badge |
| `color.dark.warning` | `#F2C14E` | Unsaved changes |
| `color.dark.danger` | `#FF6B6B` | Delete, validation errors |

Chart series: `series1 #C9F45A`, `series2 #6C8EF5`, `series3 #B58CFF`, `grid #2C3531`.

Rules:

- Accent is not a text color. Use `onAccent` on accent surfaces, `accent` only for icons, labels of 13px+, and chart strokes.
- Never place `textMuted` on `surfaceRaised` for body copy — it is only for meta lines.
- One accent surface per screen. A screen with two lime buttons is a design bug.

## Typography

Family: Inter, falling back to the platform sans. Numbers in stats use tabular figures (`font-variant-numeric: tabular-nums`).

| Style | Size / line | Weight | Use |
|---|---|---|---|
| `display` | 32 / 38 | 700 | Marketing-style headers only |
| `h1` | 24 / 30 | 700 | Screen title (Home "Your week") |
| `h2` | 20 / 26 | 600 | Section headers |
| `title` | 17 / 24 | 600 | Card titles, buttons |
| `body` | 15 / 22 | 400 | Default text |
| `bodyStrong` | 15 / 22 | 600 | List row titles |
| `caption` | 13 / 18 | 400 | Meta lines, helper text |
| `micro` | 11 / 14 | 500 | Uppercase labels (`EMAIL`, `SETS *`) |
| `numeric` | 24 / 28 | 700 | Stat values |

## Spacing

4px base scale: `0 4 8 12 16 20 24 32 40 48 64` (`space.1` … `space.16`).

Layout constants: screen padding `20`, card padding `16`, gap between cards `12`, section gap `24`.

## Radius, size, motion

| Group | Tokens |
|---|---|
| Radius | `xs 8` · `sm 12` · `md 16` · `lg 20` · `xl 28` · `pill 999` |
| Sizes | control `52` · controlSmall `44` · tabBar `64` · avatar `40` · avatarLg `64` · fab `56` · icon `20` |
| Motion | fast `120ms` · base `200ms` · slow `320ms` · ease `cubic-bezier(0.2, 0, 0, 1)` · press scale `0.97` |
| Elevation | `sm 0 1px 2px rgba(0,0,0,.24)` · `md 0 8px 24px rgba(0,0,0,.32)` · `lg 0 16px 48px rgba(0,0,0,.40)` |

## Components

| Component | Spec |
|---|---|
| Button primary | height 52, radius 16, bg `accent`, text `onAccent` at `title`, full width on auth and Add |
| Button secondary | height 52, radius 16, transparent bg, 1.5px `border`, text `text` |
| Input | height 52, radius 12, bg `surfaceRaised`, border `border`, label `micro` above, placeholder `textFaint`, error border `danger` |
| Card | bg `surface`, 1px `border`, radius 20, padding 16 |
| List row | height 56, title `bodyStrong`, meta `caption`, divider `border` at 16px inset |
| Tab bar | height 64 (+ safe area), active `accent`, inactive `textFaint`, label `micro` |
| FAB | 56, radius pill, bg `accent`, icon `onAccent` |
| Stat tile | bg `surfaceRaised`, radius 16, value `title`, label `micro` |
| Streak pill | height 24, radius pill, bg `surfaceRaised`, text `accent` |

## Accessibility

- Minimum touch target 44×44, including icon-only back and overflow.
- Contrast: text on bg ≥ 7:1, muted on bg ≥ 4.5:1; accent is never body text.
- Dynamic type: layout must survive a 130% system scale — no fixed-height text rows.
- Respect reduce-motion: springs become 120ms fades.
- Every destructive action (delete workout, log out) needs a confirm sheet, not a toast-with-undo.

## Not in v1

- Light theme, custom accent colors, and font choices.
- Charts beyond the Home summary tiles (P1).
- Component library beyond the primitives above (built in week 2).
