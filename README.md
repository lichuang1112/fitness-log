# Fitness Log

A minimal weight-training log: record exercise, sets, reps and weight in a few taps, then see your
history and weekly progress. Built for CS385FZ (Mobile Application Development) with **Expo + React
Native** and an **Express + SQLite** API.

**Status:** v1 build complete: the Expo/React Native app (six screens) and the Express/SQLite API (35 automated tests) are merged. Remaining before submission: staging deploy, device sweep, usability test, demo video and final report — see the [task board](https://github.com/lichuang1112/fitness-log/issues).

## Screens

| # | Screen | What it does |
| --- | --- | --- |
| 1 | **Login / Register** | Email + password, one screen, toggle between modes |
| 2 | **Home** | Weekly summary (sessions, volume, streak) and recent workouts |
| 3 | **Add Workout** | Exercise (autocomplete), sets, reps, weight, date, notes; live session volume |
| 4 | **Workout Detail** | One session, edit and delete |
| 5 | **Stats** | Total sessions, total volume, 8-week volume chart, top-5 exercises |
| 6 | **Profile** | Account, lifetime totals, theme switch, logout |

## Screenshots

| Login | Home | Add workout |
|---|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Home](docs/screenshots/02-home.png) | ![Add workout](docs/screenshots/03-add-workout.png) |

| Workout detail | Stats | Profile |
|---|---|---|
| ![Detail](docs/screenshots/04-workout-detail.png) | ![Stats](docs/screenshots/05-stats.png) | ![Profile](docs/screenshots/06-profile.png) |

Dark theme: [docs/screenshots/07-profile-dark.png](docs/screenshots/07-profile-dark.png). Screenshots were taken on an Android phone in Expo Go; the small gear in the corner is a device-level overlay, not part of the app.

## Features

| Area | Status | Notes |
| --- | --- | --- |
| Auth (JWT + bcrypt) | Done | Session persisted in SecureStore |
| Workout logging | Done | Validated form, optimistic insert |
| History list | Done | Paged, pull-to-refresh, empty state |
| Detail / edit / delete | Done | Delete with confirmation |
| Stats | Done | Totals, 8-week buckets, streak, top exercises |
| Momentum insights | Done (server tested; needs device check) | 4-week volume trend, top-lift progression, most active weekday on Home |
| Smart prefill | Done | "Last time: 3×10 @ 60 kg" one tap to reuse |
| PR badge | Done | New personal best highlighted on save |
| Theme switch | Done | Editorial light default + dark; Profile › Appearance (system / light / dark) |

Scope, acceptance criteria and non-goals: [`docs/product-spec.md`](docs/product-spec.md).

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| App | Expo (React Native), Expo Router, TypeScript | Required by the brief; fastest way to a real device build |
| Data fetching | TanStack Query + axios | Caching, refetching, optimistic updates with little code |
| Forms | React Hook Form + zod | One schema validates on client and server |
| Storage | expo-secure-store | JWT out of AsyncStorage |
| API | Node.js + Express + TypeScript | Small, fast to build, easy to deploy |
| Database | SQLite (better-sqlite3) | File-based, no service to provision |
| Auth | JWT + bcrypt | Session tokens, hashed passwords |
| Deployment | Tencent CloudBase / Docker / Render | Single-container API, SQLite on a persistent disk; see `docs/deploy*.md` |

## Repository layout

```
fitness-log/
├─ mobile/            # Expo app (screens, components, api, hooks, theme)
├─ server/            # Express API (routes, controllers, db, middleware)
├─ docs/
│  ├─ product-spec.md
│  ├─ task-division.md
│  └─ api.md
└─ README.md
```

## How to pick up a task

1. Browse the [issues](https://github.com/lichuang1112/fitness-log/issues) and filter what fits:
   `label:"track:backend"`, `label:"week:2"`, `label:"size:S"`.
2. Read the acceptance criteria, then assign yourself and comment `taking this`.
3. Open a PR that says `Closes #<issue>` and request one review from another member.

Full process, workload split and weekly milestones: [`docs/task-division.md`](docs/task-division.md).

## Getting started

```bash
# API
cd server && npm install && cp .env.example .env && npm run dev   # http://localhost:4000
npm run db:seed                                                   # demo account, 20 workouts over 8 weeks
npm test                                                          # Jest + Supertest (35 tests)

# App
cd mobile && npm install && npx expo start                        # scan the QR with Expo Go
```

Demo login: `demo@fitnesslog.app` / `password123`.

The app reads the API base URL from `mobile/.env` (`EXPO_PUBLIC_API_URL`). With Expo Go on a
physical phone use your machine's LAN IP, not `localhost` — or point it at the deployed API.

## Deployment

The API deploys as a single container. For **Tencent CloudBase 云托管** — no server to rent,
automatic HTTPS, SQLite persisted on a CFS disk — follow
[`docs/deploy-cloudbase.md`](docs/deploy-cloudbase.md). Alternatives: Lighthouse/CVM with Docker
Compose in [`docs/deploy-tencent.md`](docs/deploy-tencent.md), and Render/Railway in
[`docs/deploy.md`](docs/deploy.md).

## API

Ten endpoints — auth (`register`, `login`, `me`), workouts (`list`, `create`, `get`, `patch`,
`delete`, `last`), and `stats`. The full contract with request/response examples is in
[`docs/api.md`](docs/api.md).

## Team

| Member | Role |
| --- | --- |
| — | Backend & Data |
| — | Mobile App |
| — | Design, QA & Docs |
