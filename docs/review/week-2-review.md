# Week 2 review — status and actions

**When:** Friday 2026-12-25. Written from the repository state, not a meeting recording.
**Goal:** close week 2 honestly and hand week 3 a clean board.

## Merged this week

| PR | What landed | Issues closed | Reviewer |
|---|---|---|---|
| #34 | Mobile skeleton + auth: tokens mirror v1.1 Editorial (`mobile/src/theme/tokens.ts`), SecureStore session with auto-login and single-flight 401 sign-out, one-screen login/register toggle with zod, route guards in both directions | #13, #14 | lichuang1112 |
| #35 | Mobile logging loop: Home from real data (weekly summary via `/workouts/stats`, 20/page infinite list, pull-to-refresh, skeleton / empty CTA / error + retry), Add Workout form (autocomplete ≤ 8 from recent history, steppers, date defaults today and refuses future, notes ≤ 200, live session volume, optimistic save + toast) | #15, #16 | lichuang1112 |

Verified against the acceptance criteria of #13–#16 and the Editorial token mirror. The repo has no CI
checks; review was code + the screenshots attached to the PRs (Pixel 7 / Expo Go per the PR body).

## Design / QA track

| Issue | State | Evidence |
|---|---|---|
| DQ-01 #24 | closed | `wireframes.png`, `navigation.png`, `prototype-v4.html`, `previews/01–06`, design README |
| DQ-02 #25 | closed | tokens v1.1 + `docs/design/components.md` (component library spec) + the React Native implementation (`mobile/src/components/`, `mobile/src/features/`) |

## Not merged / still open

- **Backend branch `feat/be-01-07-api`** carries the Express + SQLite server with BE-01 (skeleton +
  health), BE-02 (schema + repository layer), BE-03 (auth endpoints), BE-05 (workout CRUD), BE-06
  (stats) and BE-07 (last workout by exercise), plus `server/scripts/smoke.mjs`. It has **no PR**
  and **no Jest/Supertest tests (BE-04)** yet. Action (yaozuliu): open the PR for BE-01/02/03/05 now,
  then add BE-04 tests so the frozen contract is guarded. #1/#2/#3/#5 stay open until that PR merges.
- **BE-11 demo seed data** is not started (P1, optional).
- Issues #24 and #25 were closed by hand (no PR references them) with the evidence listed above.

## Decisions recorded

- **D1 — tab bar.** Keep three tabs Home / Stats / Profile (Stats is a P0 screen in
  `docs/product-spec.md` §3). Move the `+` FAB to the bottom-right, floating above the tab bar, and
  give the list ≥ 96 px bottom padding so no row sits under it. `prototype-v4.html`'s centre-FAB,
  two-tab layout is an exploration and is not the implementation reference for the tab bar. Owner:
  mobile, Week 3 (`app/(tabs)/_layout.tsx` + Home). See `docs/design/components.md` §8.
- **D2 — top-right gear on screenshots.** Confirm the translucent gear is a device/Expo overlay; if
  it is shipped UI, remove it (it overlaps the streak pill on Home). Owner: mobile, before the
  Week 3 demo.
- **D3 — reduce motion.** The Skeleton pulse must be a static block when the OS reduce-motion
  setting is on (`AccessibilityInfo.isReduceMotionEnabled`). Owner: mobile, MO-07 (#19).
- **Stale docs fixed:** `docs/product-spec.md` §5.4 and §7 still said "dark + lime" / "dark-first";
  replaced with the frozen Editorial v1.1 reference (design freeze dd075d6). Issue #13's acceptance
  line likewise said "dark palette" and was corrected to the token file.

## Exit criteria check

- [x] MO-01/02 merged; #13/#14 closed; app runs on a real phone.
- [x] MO-03/04 merged; #15/#16 closed.
- [ ] BE-01/02/03/05 closed — code on branch, PR + tests pending (owner: yaozuliu).
- [x] DQ-01 closed; DQ-02 tokens + component library closed.
- [ ] Week 3 issues claimed on Monday: #6 stats (be), #17 detail/edit (mo), #26 stats screen (dq),
      #28 test plan / matrix (dq).

## Week 3 focus (26 Dec – 1 Jan)

| Track | Tasks |
|---|---|
| backend | #4 auth tests, #8 API tests, #9 deploy to staging, #10 hardening; #6/#7 already coded on the branch |
| mobile | #17 detail / edit / delete, #19 loading / error / optimistic states, #20 profile / theme / logout; D1–D3 fixes |
| design / QA | #26 Stats screen (tiles + 8-week bars + top-5), #28 manual test matrix for all screens, adapt the usability scripts to the real build |

Invariant for the week: `mobile/` keeps compiling against the frozen `docs/api.md`; any contract
change is a PR to `docs/api.md` first.
