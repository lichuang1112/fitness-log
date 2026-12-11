# Design — wireframes and tokens (v1)

Owner: lichuang1112 (design / QA). Scope: [DQ-01](https://github.com/lichuang1112/fitness-log/issues/24) six wireframes + navigation, [DQ-02](https://github.com/lichuang1112/fitness-log/issues/25) token table. Component library is week 2, not here.

## What is in this folder

| File | What it is |
|---|---|
| `wireframes.png` | Six lo-fi screens (390×844 frames, shown at 380×800) with captions |
| `navigation.png` | Screen graph: solid = P0 paths, dashed = P1 |
| `tokens.json` | Machine-readable tokens, the source of truth for the build |
| `tokens.md` | Human-readable token tables + rules (if they disagree, `tokens.json` wins) |
| `states.md` | Loading / empty / error states and the approved copy deck |
| `prototype.html` | Clickable prototype of the six screens — single file, no build, open it in a browser |
| `preview-*.png` | 1× screenshots of four prototype screens, for the review and the report |
| `make_wireframes.py` | Generator for the two PNGs above |

Open `prototype.html` to click through login, Home, Add, Detail and Profile with the real dark palette and lime accent. It is a design reference, not the deliverable — the app is React Native, and the prototype exists so the Friday review and the usability test have something to tap before the build lands.

Regenerate the images with `make_wireframes.py` in this folder (Python 3 + Pillow + Segoe UI fonts on Windows). The script is the source of truth for the wireframes; edit it and re-run rather than editing the PNG.

## How to read the wireframes

- Frames are deliberately grey. Colour is defined only in `tokens.json` — the dark theme + lime accent is applied at build time.
- Captions under each frame state the rule that screen must satisfy, not just its name.
- Dashed boxes inside a frame are P1 and out of scope for v1 (e.g. the weekly volume chart on Home).
- `*` after a label means required. Add Workout is the only non-auth form in the app; the other screens are read-only in v1.

## Screen map

| # | Screen | Core content | P0 rule |
|---|---|---|---|
| 01 | Login | email + password, forgot link, create account | no social login |
| 02 | Register | name + email + password | routes to Home on success |
| 03 | Home | week tiles, recent three workouts, add FAB | empty state must show a CTA, never a blank list |
| 04 | Add workout | exercise, date, sets, reps, weight, notes | four required fields, notes optional, save disabled until valid |
| 05 | Workout detail | set log, volume, notes, edit/delete | delete needs a confirm sheet |
| 06 | Profile | stats, settings rows, log out | read-mostly in v1 |

## Figma

There is no shared Figma file yet. If you need one, drag `wireframes.png` into a Figma frame and rebuild the six frames at 390×844 — but the PNG is the review artefact for week 1, and the Friday review happens on it. Do not design past the wireframes before the Friday review; the point of the review is to catch layout problems before the build.

## Review checklist (Friday)

- [ ] Every P0 screen is represented and reachable in ≤ 2 taps from Home.
- [ ] Add Workout field order matches the API (`exercise`, `sets`, `reps`, `weight`, `date`, `notes`).
- [ ] Empty states are specified for Home (no workouts) and Profile (no stats).
- [ ] Nothing in the frames needs a colour not present in `tokens.json`.
- [ ] Mobile dev confirms every component is buildable with the token primitives.
