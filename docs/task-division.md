# Task Division — Fitness Log (3 members)

Scope: a React Native + Expo workout journal with an Express/SQLite API, delivered as the
CS385FZ final project. This document fixes **who owns what**, the **milestones**, and how the
work maps to the grading rubric. Fill in the names in the team table, then mirror each
checkbox group as a GitHub issue / milestone.

## 1. Roles at a glance

| Member | Role | Owns (primary) | Backs up |
| --- | --- | --- | --- |
| **A** | Backend & Data | Express API, SQLite schema, JWT auth, validation, API tests, deployment | API contract questions, seed data |
| **B** | Mobile App | Expo app, navigation, all screens, API client, client-side state | UI component fixes |
| **C** | UI/UX, QA & Documentation | Design system, wireframes, Stats screen, test plan, README, demo video, report | Manual QA of every screen, report editing |

Everyone: writes report sections, reviews PRs, and can run both apps locally (bus factor).

## 2. Product scope (agreed baseline)

- **Screens (6):** Login/Register, Home, Add Workout, Workout Detail, Stats, Profile.
- **API (9 endpoints):** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`,
  `GET|POST /api/workouts`, `GET|PATCH|DELETE /api/workouts/:id`,
  `GET /api/workouts/stats`.
- **Tables:** `users`, `workouts` (fields in the README).
- **Stretch (only after the baseline is green):** streak/PR badges, exercise autocomplete,
  rest timer, share card, offline draft queue.

## 3. Work breakdown

### Member A — Backend & Data (~35–40 h)

- [ ] **W1** Express + TypeScript skeleton: `app.ts`, `server.ts`, config, JSON logging, error
      middleware, `GET /health`; SQLite schema + seed script (`npm run db:seed`); server CI job.
- [ ] **W2** Auth: `POST /register`, `POST /login`, `GET /me`; `bcryptjs` hashing, JWT signing
      (7-day), `requireAuth` middleware; `zod` request schemas; 409 on duplicate email.
- [ ] **W3** Workouts: list (pagination, `from`/`to`, exercise filter), create, get/:id, patch,
      delete — all scoped to `req.user.id`; 404 vs 403 behaviour decided and documented.
- [ ] **W3** `GET /stats`: `totalWorkouts`, `totalVolumeKg`, `thisWeek`, `currentStreak`,
      `weeklyVolume` (last 8 weeks) via SQL aggregation.
- [ ] **W4** API tests: Jest + Supertest for auth and workouts (happy path, validation error,
      401, 403, 404); coverage ≥ 80% of route handlers; `npm test` wired into CI.
- [ ] **W5** Deploy (Render/Railway) + `docs/api.md` kept in sync with the code; CORS, helmet,
      rate limiting on auth routes.
- [ ] **All weeks** Triage API bugs from B and C within one day; never break the contract
      without updating `docs/api.md` and telling B.

**Exit criteria:** `npm run dev` + seeded DB serves all 9 endpoints; `npm test` green in CI;
Postman/cURL collection or `docs/api.md` examples work.

### Member B — Mobile App (~40–45 h)

- [ ] **W1** Expo (TypeScript) + Expo Router skeleton: `(auth)` and `(tabs)` groups, theme
      provider, TanStack Query client, axios instance with JWT interceptor, `EXPO_PUBLIC_API_URL`.
- [ ] **W2** Login / Register screens (react-hook-form + zod, inline errors, loading state);
      token in `expo-secure-store`; auth context + redirect guard; logout.
- [ ] **W3** Home: recent workouts list (FlatList, pull-to-refresh, empty/loading/error states);
      Add Workout form (exercise, sets, reps, weight, date picker, notes) posting to the API and
      updating the cache.
- [ ] **W4** Workout Detail: full record, edit (PATCH) and delete (confirm dialog); Profile
      basics; global error handling (401 → logout, 5xx → retry toast).
- [ ] **W5** Performance/a11y pass: memoised rows, `getItemLayout`, accessibility labels,
      keyboard handling; test on a real Android device (Expo Go).
- [ ] **All weeks** Own the API client; report contract mismatches to A instead of patching
      the server.

**Exit criteria:** every screen works against the deployed API; a new user can register, log a
workout, see it on Home, open it, edit it, delete it, and read Stats without a reload.

### Member C — UI/UX, QA & Documentation (~35–40 h)

- [ ] **W1** Low-fi wireframes for all 6 screens + navigation flow (Figma); design tokens
      (colour, spacing, type scale, radii, shadows); component inventory; GitHub issue
      templates, PR template, project board, `docs/api.md` stub.
- [ ] **W2** Shared components: `Button`, `Input`, `Card`, `StatTile`, `EmptyState`, `Chip`,
      `Screen` wrapper; dark-mode palette; visual QA of auth screens with B.
- [ ] **W3** Stats screen: totals + streak + weekly volume bar chart (View-based or
      `react-native-gifted-charts`); Home visual polish; screenshot set #1.
- [ ] **W4** Test plan: manual matrix (device sizes, invalid input, offline, double submit) and
      bug log; run a 5–8 participant usability test (3 tasks + short questionnaire, e.g. SUS).
- [ ] **W5** README final pass (screenshots, install/run, architecture, API table); script,
      record and edit the 1–3 minute demo video; report sections (Abstract, Introduction,
      Requirements, Evaluation).
- [ ] **W6** Report assembly and formatting; figure/table polish; submission zip and PDF with
      the exact `CS385_final_project_teamX_MU-<student-number>` naming; Moodle upload.

**Exit criteria:** rubric evidence exists for every row in §7; README is accurate on a clean
machine; report reads as one voice.

### Report section ownership

| Section | Lead | Support |
| --- | --- | --- |
| Abstract, Introduction | C | all |
| Requirements Analysis (FR/NFR, user stories) | C | A, B |
| System Design (architecture, navigation, ERD) | A | B, C |
| Implementation (backend / mobile) | A / B | C |
| Testing (strategy, cases, results, bug fixes) | B | A, C |
| Evaluation (performance, UX survey, requirements vs outcome) | C | all |

## 4. Milestones (anchor Week 1 to your kick-off date)

| Week | Theme | Exit criteria |
| --- | --- | --- |
| 1 | Kick-off & skeletons | Repo scaffolded, wireframes approved, API contract frozen in `docs/api.md`, both apps boot |
| 2 | Auth end-to-end | Register → login → protected `GET /me` works from the phone; auth screens styled |
| 3 | Core CRUD | Add + list workouts from the app; 401/validation errors handled |
| 4 | Detail, edit, delete, stats | Full lifecycle works; stats screen renders real data |
| 5 | QA, polish, docs | Tests green in CI; usability test done; README + screenshots ready |
| 6 | Report & submission | Video edited, report final, zip/PDF named correctly and uploaded |

**If the deadline is only ~3 weeks away:** merge W1+W2 (setup + auth), W3+W4 (CRUD + stats),
W5+W6 (QA + docs). Cut the stretch features first — never the auth, CRUD, README or report.

## 5. Collaboration rules

- **Branching:** `main` stays demo-able. Work on `feat/<area>-<topic>` or `fix/<topic>`;
  open a PR, get one approval, squash-merge.
- **Commits:** Conventional Commits with a scope — `feat(api): add stats endpoint`,
  `feat(mobile): add workout form`, `docs: update API contract`. Commit little and often:
  "meaningful commit history, not one giant commit" is graded.
- **Contract first:** any API change lands in `docs/api.md` before the client uses it.
- **Definition of done:** code + validation + tests (where applicable) + PR review + docs
  updated + verified on a device/emulator.
- **Weekly sync (30 min):** demo what runs, re-plan the next week, update the board.
- **Blocked > 1 day?** Say so in the group chat; the backup owner picks it up.

## 6. Risk register

| Risk | Impact | Mitigation |
| --- | --- | --- |
| API contract drift | B blocked, rework | Freeze contract W1; A reviews client PRs |
| Expo Go incompatibility | demo broken | No native modules requiring a dev build; test on device weekly |
| SQLite on free hosting | deploy fails | Local demo is acceptable; Postgres swap path documented |
| Scope creep (stretch features) | baseline unfinished | Stretch only after W4 exit criteria |
| Deadline crunch / late penalty (5 %/day) | grade loss | Submit 48 h early; checklist in §8 |

## 7. Rubric mapping (100 pts)

| Rubric item | Pts | Owner | Evidence |
| --- | --- | --- | --- |
| Multi-page mobile app | 5 | B | 6 screens, tab + stack navigation |
| Registration & login work | 5 | A + B | JWT flow, secure storage, 401 handling |
| Frontend ↔ backend | 5 | B | All screens read/write the deployed API |
| Data persisted | 5 | A | SQLite schema, seed, rows survive restart |
| Core features work | 5 | A + B | Add/list/detail/edit/delete + stats |
| Clean, organised code | 10 | all | `mobile/src`, `server/src` layers, lint, TS |
| Well-structured backend/APIs | 10 | A | routes/controllers/services, 9 endpoints, `docs/api.md` |
| Auth & validation | 10 | A | bcrypt, JWT, zod on every input, error shape |
| Navigation & layout | 10 | B + C | Expo Router flow, consistent spacing |
| Visually coherent UX | 10 | C | design tokens, states, chart, dark mode |
| README + GitHub | 10 | C | screenshots, run steps, commit history, board |
| Idea & creativity | 10 | all | stats/streak/PR extras, coherent concept |
| Polish & completeness | 5 | C | video, edge cases, no dead ends |

## 8. Submission checklist

- [ ] `CS385_final_project_teamX_MU-<student-number>.zip` (code, README, demo video)
- [ ] `CS385_final_project_teamX_MU-<student-number>.pdf` (report, 7 sections)
- [ ] README: description, stack, install/run, screenshots, demo link
- [ ] Demo video 1–3 min, audio optional but recommended
- [ ] Repo public (or access granted), `main` green, commit history shows weekly progress
- [ ] Uploaded to Moodle ≥ 48 h before the deadline
