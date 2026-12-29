# Week 4 mobile test sweep — MO-10

**Date:** 29 December 2026 · **Owner:** Huang Zhengqi (mobile)
**Build:** `feat/mobile-week4-polish-report` on top of `main` (`fe39679`)
**Device:** Pixel 7 AVD, API 35 (Android 15), 1080 × 2400, Expo Go (SDK 58)
**API:** local Express + SQLite on `:4000` through `adb reverse` (same database as the demo)

## Result

| Flow | Evidence | Result |
| --- | --- | --- |
| Register / login / restart persists / logout | Week 1 walkthrough, 9 checks | PASS |
| Log a session: FAB → autocomplete → steppers → date → save → Home updates | Week 2 walkthrough, 16 checks | PASS |
| Detail → Edit → Save → Detail fresh; Delete → confirm → Home refreshed | Week 3 walkthrough, 24 checks | PASS |
| Smart prefill chip ("Last: 4×12 @ 60 kg · Use") fills sets / reps / weight | Week 3 walkthrough | PASS |
| Stats, Profile, theme switch (System / Light / Dark persists after restart) | Week 1–3 walkthroughs | PASS |
| 100-workout list: scrolls to the oldest entry, 100 total after paging back up | Week 4 run (`perf@example.com`, 100 seeded workouts) | PASS |
| Font scale 1.3× — Home rows and the Add form are not clipped | screenshots 02, 03 | PASS |
| Keyboard open on Add form — Save session stays visible | screenshot 04 | PASS |
| Accessibility labels on rows, FAB, inputs, tabs | uiautomator dump: "Bench Press, 3 × 8 @ 40 kg, 960 kilograms, 2026-12-29", "Add workout", "Home tab" … | PASS |
| Row tap after the getItemLayout change opens the right Detail | row 89 → "Bench Press · 3 × 8 @ 40 kg · 960 kg" | PASS |

Week 4 also re-ran the P0 happy paths after the MO-09 list changes (row tap → Detail → back)
to make sure the memoised row and the getItemLayout did not break navigation — PASS.

## Issues found in the sweep and how they were handled

| Finding | Severity | State |
| --- | --- | --- |
| Skeleton kept pulsing when the OS reduce-motion setting was on (week-2 design review D3) | minor | **fixed** in `7e135d4` — `Skeleton` reads `AccessibilityInfo.isReduceMotionEnabled()` and watches `reduceMotionChanged` |
| Tab bar accessibility labels included the icon glyph (`\uf383, HOME`) | minor | **fixed** in `6fe1e61` — explicit `tabBarAccessibilityLabel` ("Home tab", "Stats tab", "Profile tab") |
| Segmented controls and the password reveal were 32 px high | minor | **fixed** in `6fe1e61` — 44 px minimum targets, prefill chip too |
| `StatsChart` used `buckets[active]` without a guard under strict TS | build | **fixed** in `e27eaa4` (landed with MO-05..08) |

## Deferred

| Item | Why | Where |
| --- | --- | --- |
| Physical Android device pass | no physical phone was available in the lab this week; only the emulator could be used | MO-10 remains partially open; QA sheet `MB-01…MB-13` is still BLOCKED |
| iOS pass | no macOS / iOS device available | not planned |
| Staging URL pass | QA sheet still points at the local API; staging from BE-09 exists but the sheet has not been re-run against it | DQ-05 |

## Screenshots

In `mobile/docs/screenshots/week4/`:

- `01-home.png` — Home after the MO-09 pass
- `02-home-fontscale-1.3.png` — Home at font scale 1.3
- `03-add-form-fontscale-1.3.png` — Add form at font scale 1.3
- `04-add-form-keyboard-1.3.png` — keyboard open, suggestions and Save visible
- `05-list-100-workouts-bottom.png` — bottom of the 100-workout list
