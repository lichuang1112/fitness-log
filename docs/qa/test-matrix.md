# Test matrix — DQ-05

Owner: lichuang1112 (QA). Companion to [`test-plan.md`](./test-plan.md) (scope, environments,
severity, entry/exit criteria). This file is the **execution sheet**: every case has steps,
expected result, and columns for actual result and pass/fail. Run a full pass before every demo
and before the 1/8 submission.

## Status

| Field | Value |
| --- | --- |
| Sheet version | 1.1 (2026-12-25) |
| Last full run | API sections 1–3 are covered by the automated Jest suite (section 0, PASS); the end-to-end run on the phone is still pending the staging URL from BE-09 (#9) |
| Environment | `local` (Expo Go on dev phone + API on :4000) until staging exists |
| Contract under test | [`docs/api.md`](../api.md) + [`docs/product-spec.md`](../product-spec.md) |
| Result vocabulary | `PASS` / `FAIL` / `BLOCKED` / `N/A` |

## How to run

1. Fresh database and two accounts: **user A** (`qa.a@example.com`) and **user B** (`qa.b@example.com`), password `secret123`.
2. Run sections in order. Record the actual result and the result token in the row; a `FAIL` must link an issue in the Notes column.
3. Mark a row `BLOCKED` only when a dependency is not deployed yet, and put the blocking issue in Notes.
4. Save the filled sheet as `docs/qa/runs/YYYY-MM-DD.md` (copy of this file) so the Testing chapter has dated evidence.

## 0. Automated API coverage (local, 2026-12-25)

`server/src/__tests__/` (Jest + Supertest, run with `npm test` in `server/`) exercises the merged API
against real Express and real SQLite — **35 tests, all passing**. It uses a test-only `node:sqlite`
shim for `better-sqlite3` so no native build is needed. This proves the API behaviour of the cases
below; the rows themselves stay `BLOCKED` until the same cases are re-run end-to-end against staging
and the phone.

| Matrix cases | Covered by | Result |
| --- | --- | --- |
| AUTH-01 … AUTH-08 | `auth.test.ts` | PASS |
| WO-01 … WO-13 | `workouts.test.ts` | PASS (ST-02's this-week part and ST-04's top-5 also included) |
| ST-01, ST-02 (this week), ST-04, ST-05 API numbers | `workouts.test.ts` | PASS |
| Error envelope / malformed JSON / unknown route (WO-14) | `auth.test.ts` | PASS |
| AUTH-09 (token expiry), AUTH-10 (rate limit 429), ST-03 (9-week boundary) | not automated — run manually once staging is up | — |
| MB-01 … MB-13 | device pass, waits for staging (#9) | BLOCKED |

## 1. Authentication

| ID | Case | Steps | Expected | Actual | Result | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| AUTH-01 | Register happy path | POST `/api/auth/register` with new email, `secret123`, displayName `Alex` | 201, `{ token, user }`, password stored as bcrypt hash | — | BLOCKED | API on feat/be-01-07-api, not deployed (#9) |
| AUTH-02 | Duplicate email | Repeat AUTH-01 with same email | 409 `EMAIL_TAKEN`, no new row | — | BLOCKED | |
| AUTH-03 | Short password | password `short` | 400 `VALIDATION_ERROR`, `details[0].field = "password"` | — | BLOCKED | |
| AUTH-04 | Bad email shape | email `not-an-email` | 400 `VALIDATION_ERROR` | — | BLOCKED | |
| AUTH-05 | Login happy path | POST `/api/auth/login` with valid credentials | 200, same `{ token, user }` shape | — | BLOCKED | |
| AUTH-06 | Wrong password | valid email + wrong password | 401 `INVALID_CREDENTIALS` (not 404, not 400) | — | BLOCKED | |
| AUTH-07 | `me` with token | GET `/api/auth/me` with `Bearer` | 200 `{ user }` | — | BLOCKED | |
| AUTH-08 | `me` without / junk token | omit header, then `Bearer abc` | 401 `UNAUTHORIZED`, no user data leaked | — | BLOCKED | |
| AUTH-09 | Token expiry | set `JWT_EXPIRES_IN=1s`, wait, call `me` | 401; app signs out and returns to Login | — | BLOCKED | needs env with short TTL |
| AUTH-10 | Rate limit | 10 failed logins in a row | 429 `RATE_LIMITED`; app shows retry message, not a spinner | — | BLOCKED | depends on BE-10 (#10) |

## 2. Workouts CRUD

All requests carry `Authorization: Bearer <token>`. Use user A to create, user B to prove isolation.

| ID | Case | Steps | Expected | Actual | Result | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| WO-01 | Create | POST with `exerciseName`, `sets`, `reps`, `weightKg`, `performedAt` | 201, object + `isPersonalRecord`, appears first in GET list | — | BLOCKED | |
| WO-02 | Required field missing | omit `exerciseName` | 400 `VALIDATION_ERROR`, field named | — | BLOCKED | |
| WO-03 | Bounds | `sets: 0`, `reps: 101`, `weightKg: 501`, `notes` 201 chars | 400 each, message names the field | — | BLOCKED | |
| WO-04 | Future date | `performedAt` = tomorrow | 400 | — | BLOCKED | |
| WO-05 | List order | GET `/api/workouts` after 3 creates with different dates | `{ items, total }`, newest `performedAt` first | — | BLOCKED | |
| WO-06 | Pagination | `limit=2&offset=0`, then `offset=2` | no overlap, no duplicates, `total` stable | — | BLOCKED | |
| WO-07 | Filters | `from`/`to` range, then `exercise=bench` | only matching rows, case-insensitive | — | BLOCKED | |
| WO-08 | Detail | GET `/:id` | 200 workout with all fields | — | BLOCKED | |
| WO-09 | Cross-user read | user B GETs user A's id | 404 `NOT_FOUND` (not 403 — don't confirm existence) | — | BLOCKED | |
| WO-10 | Cross-user write | user B PATCH/DELETEs user A's id | 404, row unchanged | — | BLOCKED | |
| WO-11 | Update | PATCH `weightKg` only | 200, other fields untouched, volume recomputed in stats | — | BLOCKED | |
| WO-12 | Delete | DELETE `/:id` | 204, then GET returns 404, stats drop accordingly | — | BLOCKED | |
| WO-13 | Double delete | repeat WO-12 | 404, no 500 | — | BLOCKED | |
| WO-14 | Error envelope | any 4xx from the rows above | body is exactly `{ error: { code, message } }` | — | BLOCKED | |

## 3. Stats endpoint

| ID | Case | Steps | Expected | Actual | Result | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| ST-01 | Fresh account | GET `/api/workouts/stats` with no workouts | all zeros, `weeklyVolume` has 8 entries, `topExercises: []` | — | BLOCKED | |
| ST-02 | Totals and streak | create 2 workouts this week, 1 last week | totals correct, `thisWeek.count = 2`, `currentStreakWeeks >= 2` | — | BLOCKED | |
| ST-03 | Weekly buckets | create workout 9 weeks ago | not in `weeklyVolume`; 8 weeks ago appears oldest | — | BLOCKED | |
| ST-04 | Top exercises | create 3 exercises with different counts | at most 5, ordered by session count | — | BLOCKED | |
| ST-05 | Mobile stats screen | open Stats tab on the same account | four tiles, chart, top exercises match the API numbers | — | BLOCKED | DQ-03 landed; needs build |
| ST-06 | Insights card | create 3 sessions this week and 1 five weeks ago, open Home | MOMENTUM card shows a positive % vs previous 4 weeks, top lift and most active day | — | BLOCKED | server covered by Jest; needs device |

## 4. Mobile UX and states

| ID | Case | Steps | Expected | Actual | Result | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| MB-01 | Login persists | log in, kill the app, reopen | lands on Home without re-entering credentials | — | BLOCKED | needs device + API |
| MB-02 | Route guard | open a deep link to Add while logged out | redirected to Login | — | BLOCKED | |
| MB-03 | Form validation | clear weight, tap Save | inline error under the field, Save stays disabled | — | BLOCKED | |
| MB-04 | Save happy path | fill the four required fields | toast "Workout saved", Home shows the new row on top | — | BLOCKED | |
| MB-05 | Save failure / offline | disable network, tap Save | error banner + Retry, draft preserved | — | BLOCKED | |
| MB-06 | Double submit | tap Save twice quickly | one row created, button shows loading | — | BLOCKED | |
| MB-07 | Empty Home | fresh account, no workouts | empty state with "Log your first workout", no blank list | — | BLOCKED | |
| MB-08 | Empty Stats | fresh account, open Stats | empty card with CTA, no broken chart | — | BLOCKED | DQ-03 |
| MB-09 | Detail delete | delete a workout | confirm sheet, then Home list refreshes without the row | — | BLOCKED | needs MO-05 (#17) |
| MB-10 | 401 during use | expire the token, then pull to refresh | single silent sign-out attempt, back to Login | — | BLOCKED | |
| MB-11 | Stats loading | open Stats on a slow connection | skeleton, then data; no layout jump | — | BLOCKED | DQ-03 |
| MB-12 | Chart tap | tap each bar on Stats | readout updates to that week's volume and session count | — | BLOCKED | DQ-03 |
| MB-13 | Pull to refresh | pull down on Home and Stats | both refresh, spinner stops even on error | — | BLOCKED | |

## Summary

- Cases defined: **42** (AUTH 10, WO 14, ST 5, MB 13).
- Automated API coverage: **35 Jest tests passing** (section 0); backend merged to `main` in PR #38 (`6fc4c2de16`).
- Manual sheet: Passed 0 · Failed 0 · Blocked 42 (awaiting staging, #9).
- **Blocker:** BE-09 (deploy) is not done; once staging answers `GET /health` with 200, run sections 1–3 with curl/Postman, then section 4 on a device.
- Failures found in the first run will be opened as issues with the case ID in the title (`[ST-02] ...`) and linked in the Notes column.
