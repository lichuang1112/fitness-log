# Fitness Log · Component library (v1.1 · Editorial)

Companion to [`tokens.json`](tokens.json) (single source of truth) and [`tokens.md`](tokens.md)
(human-readable rules). **DQ-02 (#25)**.

The library has two halves that must stay in sync:

1. this spec — anatomy, states and token bindings;
2. the React Native implementation in `mobile/src/` (PRs #34, #35), which consumes
   `mobile/src/theme/tokens.ts` — a mirror of `tokens.json`. Never write a hex value, font size or
   spacing literal in a component; import it from the token module.

Direction reminder: Editorial — warm paper `bg`, ink text, one vermilion accent, Instrument Serif
only for display and numerals, Inter for everything else, no drop shadows (hairlines carry hierarchy).

## 1. Inventory

| Component | Spec | Mobile implementation (`mobile/`) | Status |
|---|---|---|---|
| Screen | §2 | `src/components/ui.tsx` → `Screen` | built (MO-01) |
| Button | §3 | `src/components/ui.tsx` → `Button` | built (MO-01) |
| TextField | §4 | `src/components/ui.tsx` → `TextField` | built (MO-02) |
| Banner (error/inline notice) | §4.2 | `src/components/ui.tsx` → `Banner` | built (MO-02) |
| Card | §5 | `src/components/ui.tsx` → `Card` (`tone="paper" \| "ink"`) | built (MO-01) |
| Chip (streak / meta pill) | §5.2 | `src/components/ui.tsx` → `Chip` | built (MO-03) |
| Stepper | §6 | `src/features/workout/Stepper.tsx` → `Stepper` | built (MO-04) |
| Toast | §7 | `src/components/Toast.tsx` → `ToastProvider`, `useToast()` | built (MO-03) |
| Skeleton | §7.2 | `src/components/Skeleton.tsx` → `Skeleton`; `features/home/HomeSkeleton.tsx` | built (MO-03) |
| Tab bar + FAB | §8 | `app/(tabs)/_layout.tsx` | built; layout action D1 below |
| VolumeBars (8-week bars) | §9 | `src/features/home/VolumeBars.tsx` → `VolumeBars` | built (MO-03) |
| WorkoutRow | §10 | `src/features/home/WorkoutRow.tsx` → `WorkoutRow` | built (MO-03) |
| WorkoutForm (composition) | §11 | `src/features/workout/WorkoutForm.tsx` → `WorkoutForm` | built (MO-04) |
| Segmented control | §12 | — | spec only (Month is P1) |
| Empty / error patterns | §13 | `app/(tabs)/index.tsx` (Home) | built (MO-03); other screens Week 3 |

## 2. Screen

`Screen({ children, style, padded = true })` — SafeAreaView (`edges={['top']}`), paper `bg`, optional
`size.screenPad` (20) padding. Every top-level screen uses it or the equivalent so the page background
and gutter never drift.

## 3. Button

`Button({ label, onPress, variant = 'primary', loading, disabled, testID, style })`

- `primary` — `btnBg` fill, `btnInk` label, pill radius, min height `size.button.height` (56).
- `secondary` — transparent, `1px lineStrong` border, `ink` label.
- `ghost` — text-only, `muted` label, `type.small`, no min height.
- Pressed `opacity .88`; `disabled || loading` → `opacity .4`, `onPress` ignored,
  `accessibilityState { disabled, busy }`; `loading` swaps the label for an ActivityIndicator.

Rules: one primary button per screen; destructive actions use `Button` with accent text inside the
confirm sheet, never a filled accent button outside it (see Add/Detail spec).

## 4. TextField

`TextField({ label, error, helper, accessory, ...TextInputProps })`

- Label is `type.micro` (uppercase, letter-spaced, `faint`), gap `size.field.labelGap` (8).
- Row min height `size.field.height` (56); only a bottom border: `line` by default, `ink` at 1.5 px on
  focus, `accent` at 1.5 px on error.
- `error` shows `type.small` in `accent`; `helper` shows `muted`. `accessory` renders on the right
  (password reveal).
- Input text `type.body` `ink`; placeholder `faint`.

### 4.2 Banner

`Banner({ message, testID })` — `accentSoft` background, `accent` 1 px border, `ink` `type.small`
text; used for auth and form-level errors. Only one accent surface per screen, so a screen showing a
Banner must not also show a filled accent Chip.

## 5. Card

`Card({ children, tone })` — `surface` fill + `line` hairline + radius `18`, padding `space.lg` (16) /
`space.xl` (20). `tone="ink"` flips to `ink` fill + `btnInk` text (the "Latest session" hero card).
Editorial never uses shadow; a card never floats above another card.

### 5.2 Chip

`Chip({ label, testID })` — `accentSoft` pill, 30 px high, `type.micro` `ink` label (e.g.
`3-DAY STREAK`). A Chip is metadata, never a button; it is not pressable.

## 6. Stepper

`Stepper({ label, value, onChange, min, max, step = 1, format, testID })` — `-` / value / `+` row,
height 56, `stepperBg` fill (`rgba(23,16,6,.05)`), radius 10; label above in `type.micro`. Tap targets
are at least 44 × 44. Pressed state uses `opacity .7`; value uses tabular numerals so it does not
jump when it changes. Out-of-range taps are ignored (no error text), and the boundary button is
disabled.

## 7. Toast

`useToast().show(message)` — a single global toast: `ink` background, `btnInk` text, radius 10,
`type.small`, slides up 12 px in `motion.base` (240 ms), stays 2.4 s. Used after mutations
(`Session saved`, `Session saved · new personal record`). Never for validation errors — those stay
inline (TextField/Banner).

### 7.2 Skeleton

`Skeleton({ width, height, style })` — a `line`-coloured block with radius 10 that pulses
opacity 0.55 ↔ 1 over 700 ms, hidden from accessibility. `HomeSkeleton` composes it to mirror the
Home layout (summary card, two tiles, three rows) so loading does not shift the layout.

**Accessibility gap (Week 3, MO-07/#19):** the pulse currently runs regardless of the OS reduce-motion
setting. Read `AccessibilityInfo.isReduceMotionEnabled` (or `useReducedMotion`) and render a static
block when it is on; `tokens.md` §6 requires no infinite animation under reduced motion.

## 8. Tab bar + FAB

- Three tabs: **Home / Stats / Profile**, `size.tabbar.height` (92) + safe area, 1 px `lineStrong`
  top border, active tab `accent`, inactive `faint`, labels `type.micro` uppercase,
  Ionicons 22 px.
- **Decision D1 (Week 2 review, 2026-12-25):** keep the three tabs (Stats is a P0 screen in
  `docs/product-spec.md` §3), and move the `+` FAB to the **bottom-right**, floating above the tab
  bar, matching `wireframes.png` / `previews/`. `prototype-v4.html`'s two-tab centre-FAB layout is an
  exploration and is **not** the implementation reference for the tab bar.
- FAB: 56 px circle, `ink` background, `btnInk` `+` icon, `accessibilityLabel="Add workout"`; the
  scroll list must have ≥ 96 px bottom padding so no row can sit under it.

**Current gap (owner: mobile, Week 3):** `app/(tabs)/_layout.tsx` + Home render the FAB centred over a
row (see `01-home.png`); apply D1.

## 9. VolumeBars

`VolumeBars({ buckets })` — 8 vertical bars, `accent` fill for weeks with data and `line` track for
empty weeks, radius 3, tabular labels `type.micro` `muted`. Bars are pure `View`s (no chart
dependency). Decorative bars are hidden from screen readers; the numeric summary above them carries
the accessible value.

## 10. WorkoutRow

`WorkoutRow({ workout, onPress })` — 56+ px row: date column (weekday micro + day number
`display.m`-like tight), exercise name `headline` + `sets × reps @ weight kg` `small` muted,
session volume right-aligned tabular, chevron `faint`. Whole row is the touch target
(`accessibilityRole="button"`, label = exercise + summary). Rows separated by `line` hairlines,
not cards.

## 11. WorkoutForm (composition)

`WorkoutForm({ ... })` — the only non-auth form, built from TextField, Stepper, the date field and
Card groups: group 1 exercise (+ autocomplete ≤ 8 suggestions from the 100 most recent sessions),
group 2 date / sets / reps / weight, group 3 notes (≤ 200 chars, counter). Live session volume line
above the sticky primary `Save session` button. Validation on blur and submit (zod); focus moves to
the first invalid field; saving inserts an optimistic row into the Home cache and shows a toast.

## 12. Segmented control (spec only)

`This week | Month` — 32 px high pill row, active = `ink` fill + `btnInk` text, inactive = `lineStrong`
border + `muted` text, radius 999. Month is P1: render it disabled with `accessibilityState
{ disabled: true }`. Reference: `prototype-v4.html`. Not shipped in v1; add when charts land.

## 13. Empty / error patterns

- **Loading** — skeleton mirroring the layout (`HomeSkeleton`); no bare spinner on data screens.
- **Empty** — `display.m` serif title, one `small` muted sentence, one primary Button CTA.
- **Error** — inline Banner/TextField error where actionable, otherwise a retry Button; copy from
  `docs/design/states.md`, error codes from `docs/api.md`.
- **Offline** — thin Banner `Offline — your last session is cached` until refresh succeeds.

## 14. Accessibility checklist for every component

- [ ] Touch target ≥ 44 × 44; whole rows are pressable.
- [ ] `accessibilityRole` / `accessibilityLabel` on every Pressable; icons are not the only label.
- [ ] Text/background contrast meets `tokens.md` §6; accent is never the only signal (PR/涨跌 carry a
      word or symbol too).
- [ ] Dynamic type: 200 % text does not clip or overlap; `micro` uppercase is exempt from auto-capitalisation.
- [ ] Reduce motion: no infinite animation (see §7.2 gap).
- [ ] No colour/size/spacing literal outside `src/theme/tokens.ts`.

## 15. Known deviations from the prototype (tracked, Week 3)

| # | Where | Deviation | Resolution |
|---|---|---|---|
| D1 | Tab bar / Home (`01-home.png`) | FAB centred above bar, overlapping list rows; prototype-v4 had 2 tabs + centre FAB | 3 tabs kept per product spec; FAB → bottom-right, list padding ≥ 96 (owner: mobile) |
| D2 | All screenshots | Translucent gear button at top-right, overlapping the streak pill on Home | Confirm it is a device/Expo overlay, not shipped UI; if shipped, remove (owner: mobile) |
| D3 | Skeleton | Infinite pulse ignores reduce-motion | Static block under reduce motion (owner: mobile, MO-07) |
