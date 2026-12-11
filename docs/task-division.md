# Task Division — Four-Week Build

33 tasks, three tracks, **no pre-assigned owners**: every task is a GitHub issue, and you claim the
ones you will do. The tracks below are the recommended skill split, matched to equal workload
(≈61 h each, plus a shared ~10 h innovation reserve).

- Product scope: [`product-spec.md`](product-spec.md)
- API contract: [`api.md`](api.md)
- Issues: <https://github.com/lichuang1112/fitness-log/issues>

## 1. How to claim a task

1. Open **Issues** and filter by week and track, e.g.
   `is:open label:"week:1" label:"track:backend"`.
2. Read the acceptance criteria. If you can do it, comment `taking this` and **assign yourself**.
   One owner per issue; if two people want the same one, the earlier claim wins.
3. Work on a branch, open a PR whose description says `Closes #<issue>`, request one review.
4. Do not hold more than two open issues at a time. Blocked for more than a day? Say so and
   unassign so someone else can pick it up.
5. Finish your track's P0 issues before touching the [innovation list](#5-the-innovation-reserve).

## 2. Workload balance

| Track | Issues | Build | Report chapter | Total | Reserve |
| --- | --- | --- | --- | --- | --- |
| Backend & Data | BE-01 … BE-12 | 53 h | 8 h (BE-12) | **61 h** | ~10 h |
| Mobile App | MO-01 … MO-11 | 56 h | 6 h (MO-11) | **62 h** | ~10 h |
| Design, QA & Docs | DQ-01 … DQ-10 | 50 h | 10 h (DQ-08) | **60 h** | ~10 h |

That is roughly 15–16 h per week per person for four weeks — realistic next to other courses.
The reserve is deliberately unassigned: it is the buffer for slippage **or** for the innovation
features, not both.

## 3. Backend & Data — 61 h

| ID | Task | Est. | Week | Depends on |
| --- | --- | --- | --- | --- |
| BE-01 | Express + TypeScript skeleton, config, `/health`, JSON error middleware | 4 h | 1 | — |
| BE-02 | SQLite schema, connection layer, repositories, seed scaffolding | 4 h | 1 | — |
| BE-03 | Auth endpoints: register / login / me (bcrypt, JWT, zod) | 8 h | 1 | BE-01, BE-02 |
| BE-04 | Auth tests (Jest + Supertest) | 3 h | 2 | BE-03 |
| BE-05 | Workouts CRUD endpoints + ownership checks | 10 h | 2 | BE-02, BE-03 |
| BE-06 | Stats endpoint (totals, 8-week buckets, streak, top 5) | 6 h | 3 | BE-05 |
| BE-07 | Last-workout-by-exercise endpoint (smart prefill) | 3 h | 3 | BE-05 |
| BE-08 | Workout API tests + error contract coverage | 5 h | 3 | BE-05 |
| BE-09 | Deploy the API, env docs, keep `docs/api.md` current | 5 h | 3 | BE-05 |
| BE-10 | Security hardening: helmet, CORS, rate limit, body limits | 2 h | 3 | BE-01 |
| BE-11 | Demo seed data: 20 workouts over 8 weeks, 5 exercises | 3 h | 2 | BE-02 |
| BE-12 | Report: System Design (architecture, ERD) + backend implementation | 8 h | 4 | BE-03 … BE-08 |

## 4. Mobile App — 62 h

| ID | Task | Est. | Week | Depends on |
| --- | --- | --- | --- | --- |
| MO-01 | Expo + TypeScript skeleton, Expo Router tabs, Query client, axios client | 5 h | 1 | — |
| MO-02 | Login / register screens, SecureStore session, auth guard | 8 h | 1 | MO-01 |
| MO-03 | Home: weekly summary, recent list, empty/loading/error, FAB | 7 h | 2 | MO-02, BE-05 |
| MO-04 | Add Workout form: autocomplete, steppers, date, validation, live volume | 10 h | 2 | MO-03 |
| MO-05 | Detail screen, edit, delete with confirmation | 7 h | 3 | MO-04 |
| MO-06 | Smart prefill chip (`Last: 3×10 @ 60 kg — use`) | 3 h | 3 | BE-07, MO-04 |
| MO-07 | Error/loading/optimistic states, 401 handling, retry | 4 h | 3 | MO-03 |
| MO-08 | Profile screen, theme switch, logout | 4 h | 3 | MO-02 |
| MO-09 | Performance + accessibility pass (list, a11y labels, keyboard) | 4 h | 4 | MO-05 |
| MO-10 | Real-device test sweep and bug fixes | 4 h | 4 | all MO |
| MO-11 | Report: mobile implementation + Testing chapter | 6 h | 4 | MO-05 |

## 5. Design, QA & Docs — 60 h

| ID | Task | Est. | Week | Depends on |
| --- | --- | --- | --- | --- |
| DQ-01 | Wireframes for all 6 screens + navigation flow (Figma) | 5 h | 1 | — |
| DQ-02 | Design tokens + component library (Button, Input, Card, StatTile, EmptyState, Chip, Screen) | 8 h | 2 | DQ-01 |
| DQ-03 | Stats screen end-to-end: number tiles, 8-week bar chart, top-5 bars | 9 h | 3 | DQ-02, BE-06 |
| DQ-04 | Design QA across screens: spacing, contrast, dark mode, screenshots | 4 h | 4 | DQ-03, MO-08 |
| DQ-05 | Test plan + manual test matrix (auth, CRUD, validation, offline) | 5 h | 3 | DQ-02 |
| DQ-06 | Usability test with 5–8 users + questionnaire + analysis | 6 h | 4 | MO-10 |
| DQ-07 | README, screenshots, script + record + edit the 1–3 min demo video | 8 h | 4 | MO-10 |
| DQ-08 | Report: Abstract, Introduction, Requirements, Evaluation + editing | 10 h | 4 | all |
| DQ-09 | Board upkeep, PR review rotation, weekly status notes | 3 h | 4 | — |
| DQ-10 | Submission packaging: zip + PDF naming, Moodle upload | 2 h | 4 | DQ-07, DQ-08 |

## 6. Milestones

| Week | Theme | Exit criteria |
| --- | --- | --- |
| **1** | Skeleton & auth | Repo runs; register → login → `GET /me` works from the phone; wireframes approved; API contract frozen |
| **2** | Logging loop | Add a workout from the app and see it on Home; API deployed to a public URL; tests green |
| **3** | Stats & editing | Detail/edit/delete, prefill, Stats with chart and streak; design system applied everywhere |
| **4** | QA, docs & submission | Device sweep clean; usability data analysed; README/screenshots/video done; report final; zip + PDF uploaded 48 h early |

Milestone due dates on GitHub assume a four-week window starting 11 Dec 2026 (18 Dec / 25 Dec /
1 Jan / 8 Jan). Edit them if your deadline differs.

## 7. The innovation reserve

Ten hours per person are held back. Use them for one of the ideas below (or your own) **only if**:

- your week's P0 issues are merged,
- you open an issue with the `innovation` label (3-line pitch + estimate) first,
- anything touching the schema or the API contract is reviewed on the backend track,
- it can be demoed in 60 seconds,
- and it is finished by the end of Week 3 — Week 4 is bug fixing and the report only.

| Idea | Est. | Track | Risk |
| --- | --- | --- | --- |
| Share workout as an image card | 6 h | Mobile | Medium — needs `react-native-view-shot` + sharing |
| Rest timer between sets | 5 h | Mobile | Low |
| Offline draft queue for the Add form | 6 h | Mobile | High — do not start after Week 3 |
| Weekly goal + progress ring | 4 h | Mobile | Low |
| CSV export of all workouts | 3 h | Backend | Low |
| Muscle-group tags + filter | 5 h | Full stack | Medium — schema + API change |
| Per-exercise history sparkline on Detail | 3 h | Full stack | Low |
| Haptic feedback + micro-animations | 2 h | Mobile | Low |
| Light theme polish | 3 h | Design | Low |

## 8. Git workflow

- `main` is always demo-able. Branch `feat/<track>-<topic>` or `fix/<topic>`; PR with one review;
  squash-merge.
- Commits: `feat(api): add stats endpoint`, `feat(mobile): add workout form`, `docs: update api contract`.
  Commit small and often — graded as "meaningful commit history, not one giant commit".
- Every PR says `Closes #<issue>`; keep the board honest.
- Definition of done: acceptance criteria met, validation handled, tested on a device or emulator,
  docs updated, reviewed.

## 9. Rubric coverage

| Rubric item | Pts | Evidence |
| --- | --- | --- |
| Multi-page app | 5 | Six screens, tab + stack navigation |
| Auth works | 5 | JWT flow, SecureStore session, 401 handling |
| Frontend ↔ backend | 5 | Every screen reads/writes the deployed API |
| Data persisted | 5 | SQLite schema + seed, data survives restart |
| Core features | 5 | Log, list, detail, edit, delete, stats |
| Clean code | 10 | `server/src` layers, `mobile/src`, TypeScript, lint |
| Backend structure/APIs | 10 | 10 endpoints, validation, `docs/api.md` |
| Auth & validation | 10 | bcrypt, JWT, zod on every input, one error shape |
| Navigation & layout | 10 | Expo Router, consistent spacing, no dead ends |
| Visual coherence | 10 | Design tokens, dark theme, chart, states |
| README & GitHub | 10 | Screenshots, run steps, issues/milestones, commit history |
| Creativity | 10 | Prefill, streak, PR badge, chart, polish |
| Completeness | 5 | Video, edge cases, seeded demo |

## 10. Risks

| Risk | Mitigation |
| --- | --- |
| Week 3 overloaded (stats + edit + chart) | BE-05/MO-04 must land by end of Week 2; anything slipping moves to Week 4, not the report |
| Expo native modules break Expo Go | Only Expo-Go-compatible libraries; check before adding |
| Bugs only on a real device | One device test every week, not only at the end |
| Report left to the last weekend | BE-12 / MO-11 / DQ-08 draft from Week 3, finalised Week 4 |
| Late penalty (5 %/day) | Submission checklist below; upload 48 h early |

## 11. Submission checklist

- [ ] `CS385_final_project_teamX_MU-<student-number>.zip` (code, README, demo video)
- [ ] `CS385_final_project_teamX_MU-<student-number>.pdf` (report, all 7 sections)
- [ ] README: description, stack, install/run, screenshots, video link
- [ ] Demo video 1–3 minutes
- [ ] `main` green, issues closed, commit history shows weekly progress
- [ ] Uploaded to Moodle at least 48 h before the deadline
