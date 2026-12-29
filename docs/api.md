# API Contract — v1

Frozen for the four-week build. Any change is a PR that updates this file **and** a message in the
team chat; the mobile track codes against this document, not against the server source.

- Base URL (dev): `http://localhost:4000`
- Base URL (production): `https://<your-domain>` — on CloudBase 云托管 this is the service's default `https://<service>-<random>.ap-shanghai.app.tcloudbase.com`; fill it in after deploying (see [`deploy-cloudbase.md`](deploy-cloudbase.md))
- All requests and responses are JSON (`Content-Type: application/json`).
- Authenticated routes need `Authorization: Bearer <jwt>`.
- Dates: `performed_at` is `YYYY-MM-DD`; timestamps are ISO-8601 UTC.

## Errors

Every non-2xx response has the same shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid input", "details": [{ "field": "weightKg", "message": "must be between 0 and 500" }] } }
```

| Status | Code | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Body/query fails validation |
| 401 | `UNAUTHORIZED` | Missing, expired or invalid token |
| 401 | `INVALID_CREDENTIALS` | Login email/password mismatch |
| 403 | `FORBIDDEN` | Valid token, but the record belongs to someone else |
| 404 | `NOT_FOUND` | Record does not exist (also used when it exists but is not yours) |
| 409 | `EMAIL_TAKEN` | Register with an existing email |
| 429 | `RATE_LIMITED` | Too many auth attempts |
| 500 | `INTERNAL` | Unexpected failure; no stack traces in the body |

## Auth

### `POST /api/auth/register`

```json
{ "email": "alex@example.com", "password": "secret123", "displayName": "Alex" }
```

`201`

```json
{ "token": "eyJhbGciOi...", "user": { "id": 1, "email": "alex@example.com", "displayName": "Alex", "createdAt": "2026-12-11T09:00:00.000Z" } }
```

Rules: email must be valid and unique; password ≥ 8 characters; display name 1–40 characters.

### `POST /api/auth/login`

```json
{ "email": "alex@example.com", "password": "secret123" }
```

`200` — same `{ token, user }` shape. `401 INVALID_CREDENTIALS` on mismatch.

### `GET /api/auth/me`

`200 { "user": { ... } }`

## Workouts

All routes below require a token and only touch the caller's rows.

Exercise names are free text and stored exactly as entered. All matching — the `exercise` list
filter, `/last`, PR detection and `topExercises` grouping — is **case-insensitive**, so
`Bench Press` and `bench press` behave as the same exercise.

### Workout object

```json
{ "id": 7, "exerciseName": "Bench Press", "sets": 3, "reps": 10, "weightKg": 60, "performedAt": "2026-12-10", "notes": null, "createdAt": "2026-12-10T18:21:00.000Z" }
```

Validation: `sets` 1–20 · `reps` 1–100 · `weightKg` 0–500 (0.5 steps allowed) · `exerciseName`
1–60 characters · `notes` ≤ 200 characters · `performedAt` not in the future.

### `GET /api/workouts`

Query: `limit` (default 20, max 100), `offset` (default 0), `from`, `to` (`YYYY-MM-DD`),
`exercise` (case-insensitive contains).

`200`

```json
{ "items": [ { "id": 7, "...": "..." } ], "total": 42 }
```

Newest `performedAt` first, then newest `id`.

### `POST /api/workouts`

```json
{ "exerciseName": "Bench Press", "sets": 3, "reps": 10, "weightKg": 60, "performedAt": "2026-12-10", "notes": "felt strong" }
```

`201` — the workout object plus `"isPersonalRecord": true|false`.

### `GET /api/workouts/:id`

`200` workout · `404 NOT_FOUND` (unowned ids also return 404).

### `PATCH /api/workouts/:id`

Any subset of the writable fields; `200` with the updated workout.

### `DELETE /api/workouts/:id`

`204` no body.

### `GET /api/workouts/last?exercise=Bench%20Press`

Powers smart prefill.

```json
{ "workout": { "id": 7, "exerciseName": "Bench Press", "sets": 3, "reps": 10, "weightKg": 60, "performedAt": "2026-12-10" } }
```

`{ "workout": null }` when the user has no record for that exercise.

### `GET /api/workouts/stats`

```json
{
  "totalWorkouts": 42,
  "totalVolumeKg": 128400,
  "thisWeek": { "count": 3, "volumeKg": 7200 },
  "currentStreakWeeks": 5,
  "weeklyVolume": [ { "weekStart": "2026-10-19", "volumeKg": 6100, "count": 3 } ],
  "topExercises": [ { "exerciseName": "Bench Press", "count": 12, "volumeKg": 32400 } ]
}
```

- `weeklyVolume`: exactly 8 entries, oldest → newest, including empty weeks (`0`).
- `topExercises`: at most 5, ordered by session count.
- `currentStreakWeeks`: consecutive weeks with ≥ 1 workout, ending with the current week (or the
  previous one if the current week is still empty).

### `GET /api/workouts/insights`

A "momentum" summary shown as a card at the top of Home; every field is derived from the
user's own workouts and needs a Bearer token.

```json
{
  "topExercise": {
    "exerciseName": "Bench Press",
    "sessions": 6,
    "firstWeightKg": 55,
    "latestWeightKg": 65,
    "deltaKg": 10
  },
  "favoriteWeekday": { "weekday": 3, "label": "Thursday", "sessions": 12 },
  "momentum": { "recentVolumeKg": 8400, "previousVolumeKg": 7200, "deltaPct": 16.7 }
}
```

- `topExercise`: the exercise with the most sessions (all time, case-insensitive); `null` when
  the user has no sessions. `deltaKg` is latest minus first logged weight.
- `favoriteWeekday`: weekday with the most sessions (Monday = 0 … Sunday = 6; ties → higher
  volume, then earlier weekday); `null` when empty.
- `momentum`: volume of the last 4 Monday-based weeks (including the current one) compared with
  the 4 weeks before that; `deltaPct` is `null` when the previous window has no volume.

## Non-goals for v1

Refresh tokens, password reset, pagination cursors, bulk import, file uploads.
