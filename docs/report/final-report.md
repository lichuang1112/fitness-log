# Fitness Log — Final Report (Draft v0.1)

> **Status:** draft frame for the team. Sections marked **[owner]** are to be completed from the
> linked documents and issues before submission: **System Design** and the backend half of
> **Implementation** by BE-12 (#12), the mobile half and **Testing** by MO-11 (#23), and the
> usability numbers in **Evaluation** by DQ-06 (#29). Follow the course brief for the word count
> and formatting; keep one voice across all seven sections when editing.

## Abstract

Fitness Log is a mobile training journal for students who lift two to four times a week. Version 1
pairs an Expo/React Native client with an Express/SQLite API and covers account registration and
login, logging a workout (exercise, sets, reps, weight, date, optional notes), a weekly summary on
Home, a history list, a detail view with edit and delete, and a statistics screen with an eight-week
volume chart, the top five exercises and a weekly streak. The interface follows a token-driven design
system called *Editorial* (v1.1.1) with verified WCAG AA contrast in both light and dark themes. The
API is covered by 35 automated tests and a 43-case manual test matrix. This report describes the
requirements, system design, implementation, testing and evaluation; the evaluation is completed
with a five-to-eight participant usability study and reported in Section 6.

## 1 Introduction

Strength training is easier to sustain when progress is visible, yet many students keep their
workouts in a notes app or a spreadsheet, and existing trackers are either locked behind
subscriptions or built around social feeds and coaching plans. Logging a set in those apps often
takes more than a dozen taps, so people stop after a few weeks. Fitness Log targets one narrow
problem: **log a set in about ten seconds and see your progress after a month.**

Version 1 is deliberately a journal, not a coach. It ships six screens — Login/Register, Home, Add
Workout, Workout Detail, Stats and Profile — with authentication, create/read/update/delete over
each user's own workouts, a weekly overview and a stats page. Charts beyond the eight-week volume
bars, social features, wearable sync, export and unit switching are explicitly out of scope, which
kept the four-week build realistic for a three-person team.

The contribution of this report is a complete account of the project: how the requirements were
scoped and prioritised, how the client, API and data model were designed, what was built, how it
was verified, and what a small usability study shows about whether the logging flow works for real
users. The repository (code, issues, design docs and test evidence) is at
<https://github.com/lichuang1112/fitness-log>.

## 2 Requirements Analysis

### 2.1 Target users and personas

**Alex (21, second-year student, lifts three times a week).** Alex rotates bench, squat and
deadlift, sometimes forgets what weight was used last session, and often logs the previous workout
the same evening. Needs: minimal taps while tired in the gym, the last result of an exercise one tap
away, a weekly view that shows that the week was not wasted, and clear errors when the network is
poor.

**Sam (19, first-year student, restarting after a break).** Sam is less confident about what to
enter (sets, reps, weight in kg) and wants the app to explain itself: inline validation messages,
obvious empty states, readable text in light and dark environments, and an easy way to fix or delete
a mistaken entry.

Both personas share constraints: a mid-range Android phone, short attention span between sets, and
a preference for private data — the app has no social layer and stores only what the user enters.

### 2.2 User stories

| ID | Story (as a user I want …) | Acceptance summary |
| --- | --- | --- |
| US-1 | to register and log in with email and password | bcrypt hash, JWT valid 7 days, session survives app restart, logout clears it |
| US-2 | to log a workout with exercise, sets, reps, weight, date and notes | required fields validated inline; new row appears on Home immediately (optimistic) |
| US-3 | to see my workout history newest first | page size 20, pull-to-refresh, card shows `Bench Press 4 × 12 @ 60 kg` and the date |
| US-4 | to open one workout and see all fields plus its volume | volume = sets × reps × weight; back navigation |
| US-5 | to edit or delete a workout | delete asks for confirmation; list and stats update afterwards |
| US-6 | to see my progress on a stats screen | total sessions, total volume, this week, 8-week volume chart, top-5 exercises, weekly streak |
| US-7 | the app to remember the last result of an exercise | picking an exercise shows `Last time: 4 × 12 @ 60 kg`; one tap reuses it |
| US-8 | to be told when I lift a new personal best | a weight above the exercise's previous best shows a New PR badge; the first record is not a PR |
| US-9 | the app to stay usable when something goes wrong | loading skeletons, empty-state call-to-action, error state with retry, 401 returns to login with a message |
| US-10 | to choose a light or dark appearance | light default; Profile › Appearance offers system / light / dark |

### 2.3 Scope

| Tier | Features shipped in v1 |
| --- | --- |
| **P0** | Register/login; log workout; history list; detail; edit/delete; stats tiles; validation and error handling; loading/empty/error states |
| **P1** | Smart prefill; 8-week volume chart; weekly streak; PR badge; exercise autocomplete; dark theme; top-5 exercises |
| **Beyond the brief** | Momentum insights — 4-week volume trend, top-lift progression and most active weekday on Home (extra feature to show originality) |
| **P2 (not built)** | Share-as-image card; rest timer; offline draft queue; CSV export |

### 2.4 Non-functional requirements

- **Performance:** API answers in under 200 ms locally; debug builds cold-start in under 3 s on a
  mid-range Android device; a 100-row list scrolls smoothly (memoised rows, stable layout).
- **Accessibility:** all text pairs meet WCAG 2.1 AA (≥ 4.5:1 for normal text; ≥ 3:1 for large
  text) in light and dark themes; touch targets at least 44 pt where the design allows; the UI must
  survive a 1.3× font scale without clipped text (to be verified on device in MO-10, #22).
- **Security and privacy:** passwords hashed with bcrypt; short-lived JWT stored in the OS
  keychain (`expo-secure-store`); no third-party analytics; users can only read or modify their own
  workouts (404 outside the owner's scope).
- **Maintainability:** frozen API contract in `docs/api.md`, Zod validation on the server, strict
  TypeScript, token-driven styling, and automated API tests in CI-friendly Jest/Supertest.

## 3 System Design **[owner: BE-12, #12]**

> Fill from `docs/api.md`, `server/` and `docs/design/`. Suggested content:
> - **Architecture**: Expo client ↔ REST API (Express) ↔ SQLite (better-sqlite3); deployment as a
>   single container (Tencent CloudBase / Docker), demo seeding via `SEED_DEMO`.
> - **Data model**: `users(id, email UNIQUE, password_hash, display_name, created_at)` and
>   `workouts(id, user_id FK, exercise_name, sets, reps, weight_kg, performed_at, notes,
>   created_at)` with an index on `(user_id, performed_at)`.
> - **API design**: auth endpoints, workout CRUD, `/workouts/stats`, `/workouts/last`; shared error
>   envelope `{ error: { code, message, details? } }`; pagination, filtering, validation rules.
> - **Authentication flow**: bcrypt cost, HS256 JWT with 7-day expiry, `requireAuth` middleware,
>   rate limiting on auth routes.
> - **Client architecture**: Expo Router tabs, TanStack Query cache keys, SecureStore session,
>   react-hook-form + Zod, optimistic mutations, theme context.
> - **Design system**: Editorial tokens v1.1.1, component library in `docs/design/components.md`.
> - **Deployment**: container, environment variables, persistent disk, seeding.

## 4 Implementation **[owner: BE-12 (backend) + MO-11 (mobile)]**

> Fill from the merged code. Suggested content:
> - **Backend:** Express + TypeScript structure (`routes → controllers → services → db`), SQLite
>   schema and migrations at boot, stats SQL (8 Monday-based weekly buckets, top-5 grouping,
>   weekly streak), Zod schemas, error mapping, health check, seed script.
> - **Backend tests:** Jest + Supertest suite (35 tests), in-memory database per test, ESM Jest
>   config, `tsconfig.build.json` so tests stay out of `dist`, the test-only `node:sqlite` shim
>   used because better-sqlite3 cannot build on the development Windows machine without MSVC.
> - **Mobile:** six screens; WorkoutForm with autocomplete, steppers, validation, prefill chip and
>   live volume; optimistic create/update/delete with rollback and toast; Home week summary and
>   8-week bar chart drawn with plain Views; level-based streak; PR badge; skeleton, empty and
>   error states; theme provider with system/light/dark override.
> - **Notable fixes:** edit mode for WorkoutForm, toast on mutation failure, session-expired
>   redirect with banner, spacing/width fixes found in review.

## 5 Testing **[owner: MO-11, #23]**

> Fill from `docs/qa/test-plan.md`, `docs/qa/test-matrix.md` and the mobile test notes.
> Known evidence to include:
> - **Automated API tests:** 35/35 pass (auth 10, workouts 17, stats 5, contract/health/errors 3);
>   backend typecheck, lint and build clean.
> - **Manual matrix:** 43 cases (auth 10, workouts 14, stats 6, mobile 13) with steps, expected and
>   actual columns in `docs/qa/test-matrix.md`; device execution depends on the public staging URL
>   (#9) — record the final pass/fail counts here.
> - **Mobile checks:** `npm run typecheck` passes; real-device screenshots of the six screens and
>   error/empty/dark states reviewed in PRs #34, #35, #37, #39.
> - **Design QA:** WCAG AA contrast recomputed for every light/dark text pair (see Section 6.2).

## 6 Evaluation

### 6.1 Functional verification

| Area | Evidence | Result |
| --- | --- | --- |
| Auth (register, login, /me, error envelope) | Jest `auth.test.ts` | 10/10 pass |
| Workouts CRUD, ownership, validation | Jest `workouts.test.ts` | 14/14 pass |
| Smart prefill (`/workouts/last`) and stats | Jest `workouts.test.ts`, `stats.test.ts` | 8/8 pass |
| Manual end-to-end matrix | `docs/qa/test-matrix.md` | **[TO FILL after device run]** |

The automated suite runs in memory, so it covers the contract and data rules but not the device
UI; the manual matrix covers the flows a user actually taps.

### 6.2 Accessibility and design QA

Design QA (#27) recomputed WCAG 2.1 contrast for every text pair in the token file. Three pairs
failed AA in v1.1.0 and were fixed in v1.1.1:

| Pair | Before | Ratio | After | Ratio |
| --- | --- | --- | --- | --- |
| Light `faint` on `bg` / `surface` | `#9E8F73` | 2.63 / 2.99 ✗ | `#73654B` | 4.72 / 5.37 ✓ |
| Light `accent` on `bg` / `surface` | `#E23A21` | 3.58 / 4.08 ✗ | `#C82D16` | 4.53 / 5.16 ✓ |
| Dark `faint` on `surface` | `#8A7A61` | 4.19 ✗ | `#928269` | 4.67 ✓ |

The audit also found 8 font-size literals and 9 off-grid spacing literals outside the tokens, and
noted that 1.3× font scaling and a full dark-mode screenshot sweep were not device-tested in this
pass; all are tracked in MO-10 (#22). Details: `docs/design/design-qa.md`.

### 6.3 Usability study **[TO FILL from DQ-06, #29]**

**Protocol.** Five to eight participants who lift at least twice a week complete three tasks on a
debug build: (1) register and log in; (2) log Bench Press 4 × 8 @ 40 kg and open the new record;
(3) find the previous session of the same exercise, reuse it with the prefill chip, then view
Stats. After the tasks they answer five 5-point items (ease of logging, clarity of labels and
errors, speed, visual appeal, would use again) and two open questions (biggest friction; one thing
to change). The questionnaire is in `docs/qa/usability-test.md`.

**Results.** **[TO FILL: N participants; median score per item; task completion rate; median time
to log one set; top three frictions; which fixes were made and their issue numbers.]**

**Discussion.** Aim to connect the scores to the design choices: the prefill chip removing typing,
the optimistic insert giving immediate feedback, and the contrast fix making secondary labels
readable. Compare the measured time-to-log with the ten-second target in the Introduction.

### 6.4 Limitations

- **Single instance:** SQLite on one container is appropriate for a course demo but has no
  horizontal scaling or backup strategy.
- **Deployment:** the CloudBase deployment kit is merged, but a public staging URL was not yet
  recorded in `docs/api.md` when this draft was written (#9), so the manual matrix on real devices
  is pending.
- **Accessibility:** contrast is verified by computation; 1.3× font scaling and iOS rendering were
  not device-tested in this pass (#22).
- **Usability sample:** a small, self-selected student sample cannot generalise to all lifters;
  the study measures first-use speed, not retention over weeks.
- **Scope shortcuts:** "PR" compares weight only, not estimated one-rep max; there is no offline
  queue (network errors offer retry), no unit switch (kg only) and no export.
- **Evidence screenshots:** the archived device screenshots contain a device-level floating
  overlay (not part of the app) and should be retaken before submission (#30).

### 6.5 Future work

The natural next steps follow the P1/P2 backlog: a CSV export and share-as-image card for users
who want their history outside the app, a rest timer and offline draft queue to reduce in-gym
friction, body metrics and unit switching for international users, and an optional social layer
only after the private journal experience is polished.

## 7 Conclusion

Fitness Log delivers the v1 journal experience end to end: a six-screen Expo client, an
Express/SQLite API with 35 automated tests, a documented and contrast-verified design system, and
a test matrix ready for device execution. **[Edit after usability data: restate the two or three
numbers that answer the research goal — e.g. measured time to log a set, completion rate, contrast
compliance — and the most important limitation.]**

## 8 Individual contributions

| Member | Role | Main contributions | Report sections |
| --- | --- | --- | --- |
| Yao Liu (`lichuang1112`) | Design, QA, documentation | Editorial design system v1.1/v1.1.1, wireframes and clickable prototype, Stats screen, test matrix, 35 API tests, design QA, usability kit, README and this report frame | Abstract, Introduction, Requirements, Evaluation, editing |
| Yaozu Liu (`yaozuliu`) | Backend | Express/TypeScript API, SQLite schema, auth, workout CRUD, prefill, stats, deploy kit and seed data | System Design, backend Implementation |
| `[ToUrMoon — full name]` | Mobile | Expo client: auth, logging loop, detail/edit/delete, prefill chip, profile and theme switch; device testing | Mobile Implementation, Testing |

> Add student numbers, contribution percentages and word counts per the course template before
> submission.

## References

1. CS385FZ Mobile Application Development — Final Project brief (2026–27 S1), Maynooth
   International Engineering College (report format and submission rules).
2. Expo documentation — <https://docs.expo.dev/>.
3. React Native documentation — <https://reactnative.dev/>.
4. Express — <https://expressjs.com/>.
5. better-sqlite3 — <https://github.com/WiseLibs/better-sqlite3>.
6. TanStack Query — <https://tanstack.com/query>.
7. Zod — <https://zod.dev/>.
8. W3C, Web Content Accessibility Guidelines (WCAG) 2.1 — <https://www.w3.org/TR/WCAG21/>.
9. Jones, M., Bradley, J. and Sakimura, N. (2015) JSON Web Token (JWT), RFC 7519.
10. Project repository — <https://github.com/lichuang1112/fitness-log>.
