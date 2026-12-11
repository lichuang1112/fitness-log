# Fitness Log

A mobile workout journal for the **CS385FZ Mobile Application Development** final project
(Maynooth International Engineering College, 2026–27 Semester 1).

Users register, log each training session (exercise, sets, reps, weight, date) and review
their history and simple statistics over time. The app is built with **React Native + Expo**
on the client and **Node.js + Express** with a **SQL database** on the server.

> **Status:** planning / kick-off. Application scaffolding lands in Week 1 of the plan
> ([`docs/task-division.md`](docs/task-division.md)); README sections marked *(planned)*
> describe the agreed design, not shipped code.

## Features

| Area | Feature | Status |
| --- | --- | --- |
| Auth | Register, log in, persistent session, log out | planned |
| Logging | Add a workout: exercise, sets, reps, weight, date, notes | planned |
| History | Reverse-chronological list with search / filter by exercise | planned |
| Detail | Single workout view, edit and delete | planned |
| Stats | Total sessions, total volume, current streak, weekly volume chart | planned |
| Profile | Account info, aggregate stats, sign out | planned |
| Polish | Dark-mode-friendly design system, empty/loading/error states, haptics | planned |

## Screens

1. **Login / Register** — email + password, inline validation.
2. **Home** — greeting, this-week summary, recent workouts, stats entry point.
3. **Add Workout** — the required data-entry form (validated, submits to the API).
4. **Workout Detail** — full record, edit and delete actions.
5. **Stats** — totals, streak and weekly volume.
6. **Profile** — account details and sign out.

## Tech stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Mobile | React Native + Expo (TypeScript), Expo Router | required by the course brief |
| Navigation | Expo Router (file-based, tabs + stack) | at least 4 screens required |
| Server | Node.js 20 + Express + TypeScript | REST/JSON API |
| Database | SQLite via `better-sqlite3` (dev), Postgres optional (deploy) | schema in `server/db/schema.sql` |
| Auth | JWT access token (7-day expiry) + `bcryptjs` password hashing | token kept in `expo-secure-store` |
| Validation | `zod` on both ends | consistent error shape |
| Client data | TanStack Query + axios | caching, retries, refetch on focus |
| Tests | Jest + Supertest (API), React Native Testing Library (forms) | see the test plan |

## Repository layout *(planned)*

```
fitness-log/
├── mobile/            # Expo app (app/, src/, assets/)
├── server/            # Express API (src/, db/, tests/)
├── docs/              # plan, API contract, test plan, screenshots
├── .github/           # issue templates, PR template, CI workflow
└── README.md
```

## API overview *(planned)*

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | — | Create account, return JWT |
| POST | `/api/auth/login` | — | Authenticate, return JWT |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/workouts` | Bearer | List workouts (`limit`, `offset`, `from`, `to`, `exercise`) |
| POST | `/api/workouts` | Bearer | Create a workout |
| GET | `/api/workouts/:id` | Bearer | One workout (owner only) |
| PATCH | `/api/workouts/:id` | Bearer | Update a workout (owner only) |
| DELETE | `/api/workouts/:id` | Bearer | Delete a workout (owner only) |
| GET | `/api/workouts/stats` | Bearer | `totalWorkouts`, `totalVolumeKg`, `thisWeek`, `currentStreak`, `weeklyVolume` |

Errors use one shape: `{ "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [...] } }`.

## Data model *(planned)*

```
users                          workouts
├── id            INTEGER PK   ├── id             INTEGER PK
├── email         TEXT UNIQUE  ├── user_id        INTEGER FK → users.id
├── password_hash TEXT         ├── exercise_name  TEXT
├── display_name  TEXT         ├── sets           INTEGER
└── created_at    TEXT         ├── reps           INTEGER NULL
                               ├── weight_kg      REAL
                               ├── performed_at   TEXT (YYYY-MM-DD)
                               ├── notes          TEXT NULL
                               └── created_at     TEXT
```

## Getting started

Scaffolding is not in place yet. Once it lands, this section will document:

```bash
# server
cd server && npm install && npm run db:seed && npm run dev   # http://localhost:4000

# mobile
cd mobile && npm install && npx expo start                    # press "a" / scan QR
```

## Documentation

- [Task division and 6-week plan](docs/task-division.md) — who owns what, milestones, rubric mapping
- Screenshots and the 1–3 minute demo video — added before submission (required by the brief)

## Team

| Member | Role |
| --- | --- |
| *name* | Backend & Data |
| *name* | Mobile App |
| *name* | UI/UX, QA & Documentation |
