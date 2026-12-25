# Test Plan 鈥?v1

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

Owner: lichuang1112 (QA). Status: draft, written ahead of [DQ-05](https://github.com/lichuang1112/fitness-log/issues/28) so the 12/16 integration day has a sheet to run against. Every case below is derived from [`api.md`](../api.md) and [`product-spec.md`](../product-spec.md); if a case and the contract disagree, the contract wins and this file is wrong.

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 1. Scope

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

**In scope (P0):** registration, login, session persistence, workouts CRUD, form validation, error handling, offline behaviour of the app shell.

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

**Out of scope for v1:** load/performance testing, penetration testing beyond the listed auth cases, iOS/Android matrix beyond two devices, P1 features (charts beyond Home tiles, smart prefill chip, export, dark/light switch).

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 2. Environments

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

| Env | API | App | Notes |
| --- | --- | --- | --- |
| `local` | `http://localhost:4000` | Expo Go on the developer's phone | default for case authoring |
| `staging` | URL announced by BE-09 | Expo Go, `EXPO_PUBLIC_API_URL` pointed at staging | required before the 12/16 run |

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

Device matrix (minimum): 1 脳 iPhone (iOS 17+) and 1 脳 Android (13+). Emulator runs do not count as a pass for touch flows.

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 3. Severity

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

| Level | Meaning | Handling |
| --- | --- | --- |
| **S1 blocker** | Cannot register, log in, or save a workout; data loss | Fix before any demo |
| **S2 major** | A P0 flow works only with a workaround; wrong totals | Fix before submission |
| **S3 minor** | Wrong copy, spacing, non-blocking error state | Batch into one polish PR |
| **S4 cosmetic** | Alignment off by a few px | Only if time remains |

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 4. Entry / exit criteria

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

Enter the 12/16 run when: staging `/health` returns 200, `api.md` is current, and demo seed data exists.

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

Exit (week 1) when: every S1/S2 case passes, every failure has an issue, and [#24](https://github.com/lichuang1112/fitness-log/issues/24) is closed.

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 5. Auth matrix

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

| ID | Case | Steps | Expected |
| --- | --- | --- | --- |
| AUTH-01 | Register happy path | POST `/api/auth/register` with new email, `secret123`, "Alex" | 201, `token` + `user`, bcrypt hash stored (never plaintext) |
| AUTH-02 | Duplicate email | Repeat AUTH-01 with the same email | 409 `EMAIL_TAKEN`, no new row |
| AUTH-03 | Password too short | password `short` | 400 `VALIDATION_ERROR`, `details[0].field == "password"` |
| AUTH-04 | Bad email shape | email `not-an-email` | 400 `VALIDATION_ERROR` |
| AUTH-05 | Login happy path | POST `/api/auth/login` | 200, same `{ token, user }` shape |
| AUTH-06 | Wrong password | valid email + wrong password | 401 `INVALID_CREDENTIALS` (not 404, not 400) |
| AUTH-07 | `me` with token | GET `/api/auth/me` with `Bearer` | 200 `{ user }` |
| AUTH-08 | `me` without / with junk token | omit header, then `Bearer abc` | 401 `UNAUTHORIZED`, no user data leaked |
| AUTH-09 | Token expiry | set `JWT_EXPIRES_IN=1s`, wait, call `me` | 401 `UNAUTHORIZED`; app logs out and returns to Login |
| AUTH-10 | Rate limit | 10 failed logins in a row | 429 `RATE_LIMITED`; app shows the retry message, not a spinner |

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 6. Workouts matrix

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

Auth for all: `Authorization: Bearer <token>` from AUTH-05. Use user A for creation, user B to prove isolation.

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

| ID | Case | Steps | Expected |
| --- | --- | --- | --- |
| WO-01 | Create | POST with `exerciseName`, `sets`, `reps`, `weightKg`, `performedAt` | 201, object + `isPersonalRecord`, appears first in GET list |
| WO-02 | Required fields | omit `exerciseName` | 400 `VALIDATION_ERROR` pointing at the field |
| WO-03 | Bounds | `sets: 0`, `reps: 101`, `weightKg: 501`, `notes` 201 chars | 400 each, message names the field |
| WO-04 | Future date | `performedAt` tomorrow | 400 |
| WO-05 | List | GET `/api/workouts` | `{ items, total }`, newest `performedAt` first |
| WO-06 | Pagination | `limit=2&offset=0`, then `offset=2` | no overlap, no duplicates, `total` stable |
| WO-07 | Filter | `from`/`to` range, `exercise=bench` | only matching rows, case-insensitive |
| WO-08 | Detail | GET `/:id` | 200 workout |
| WO-09 | Cross-user read | user B GETs user A's id | 404 `NOT_FOUND` (not 403 鈥?do not confirm existence) |
| WO-10 | Cross-user write | user B PATCH/DELETEs user A's id | 404, row unchanged |
| WO-11 | Update | PATCH `weightKg` only | 200, other fields untouched, volume recalculated on next stats call |
| WO-12 | Delete | DELETE `/:id` | 204, then GET returns 404, stats drop accordingly |

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 7. Mobile UX matrix

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

| ID | Case | Steps | Expected |
| --- | --- | --- | --- |
| MB-01 | Login persists | log in, kill the app, reopen | lands on Home without re-entering credentials |
| MB-02 | Guard | open a deep link to Add while logged out | redirected to Login |
| MB-03 | Add form validation | clear weight, tap Save | inline error under the field, Save stays disabled |
| MB-04 | Save happy path | fill the four required fields | toast "Workout saved", Home shows the new row on top |
| MB-05 | Save failure | stop the API, tap Save | error banner + Retry, draft preserved |
| MB-06 | Detail delete | delete a workout | confirm sheet, then list refreshes without the row |
| MB-07 | 401 during use | expire the token, then pull to refresh | one silent re-auth attempt, otherwise back to Login |
| MB-08 | Empty Home | fresh account, no workouts | empty state with "Log your first workout", no blank list |

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 8. Offline / degraded

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

| ID | Case | Expected |
| --- | --- | --- |
| OFF-01 | Airplane mode on Home | offline banner, cached list stays, no crash |
| OFF-02 | Airplane mode, Save | draft kept, retry available after reconnect |
| OFF-03 | Slow network (throttle 3G) | skeletons, no spinner longer than 10s, no double submit |
| OFF-04 | API 500 | generic "Something went wrong. Try again." 鈥?never the raw body |

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 9. API smoke block (copy-paste)

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

```bash
API=http://localhost:4000
curl -s $API/health
TOKEN=$(curl -s -X POST $API/api/auth/register -H 'Content-Type: application/json' \
  -d '{"email":"qa+'$(date +%s)'@example.com","password":"secret123","displayName":"QA"}' | jq -r .token)
curl -s $API/api/auth/me -H "Authorization: Bearer $TOKEN" | jq
curl -s -X POST $API/api/workouts -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"exerciseName":"Bench Press","sets":3,"reps":10,"weightKg":60,"performedAt":"2026-12-10"}' | jq
curl -s $API/api/workouts -H "Authorization: Bearer $TOKEN" | jq '.total'
```

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 10. 12/16 integration run (30 minutes)

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

1. `/health` on staging 鈥?10s.
2. AUTH-01 鈫?AUTH-07 against staging 鈥?5 min.
3. MB-01 鈫?MB-04 on both devices 鈥?10 min.
4. WO-01 鈫?WO-12, one pass 鈥?10 min.
5. File every failure as an issue with the ID in the title 鈥?5 min.

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 11. Bug reports

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

Title: `[AUTH-06] Wrong password returns 400 instead of 401`. Body: environment, device, steps, expected, actual, screenshot/log, severity. Issues without a test ID get closed with "cannot reproduce" 鈥?that rule keeps the matrix honest.

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

## 12. Regression pack

> Execution sheet: [test-matrix.md](./test-matrix.md) (DQ-05, case-by-case actual/result columns).

Re-run AUTH-01, AUTH-06, AUTH-09, WO-01, WO-09, MB-01, MB-04, OFF-02 before every demo and before submission. That is 8 cases, ~10 minutes.
