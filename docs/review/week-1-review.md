# Week 1 review — agenda and exit criteria

**When:** Friday 2026-12-18, 45 minutes.
**Where:** call or in person; one screen shared, everyone has the repo open.
**Goal:** close week 1 honestly. The review is not a demo — it decides what "done" means before week 2 starts.

## Pre-read (10 minutes, before the meeting)

- [Wireframes and navigation](../design/wireframes.png) — the six P0 screens
- [Design tokens](../design/tokens.json) and the [token rules](../design/tokens.md)
- [API contract](../api.md) — frozen; changes need a PR
- [States and copy deck](../design/states.md) — empty / loading / error rules
- Week 1 issues: [#1](https://github.com/lichuang1112/fitness-log/issues/1), [#2](https://github.com/lichuang1112/fitness-log/issues/2), [#3](https://github.com/lichuang1112/fitness-log/issues/3), [#13](https://github.com/lichuang1112/fitness-log/issues/13), [#14](https://github.com/lichuang1112/fitness-log/issues/14), [#24](https://github.com/lichuang1112/fitness-log/issues/24), [#25](https://github.com/lichuang1112/fitness-log/issues/25)

## Agenda

| Min | Item | Who |
| --- | --- | --- |
| 0–5 | Acceptance walkthrough: BE-01/02/03 against `api.md` with curl | backend |
| 5–12 | App walkthrough: login → Home → Add → Detail on one real device | mobile |
| 12–20 | Design review: wireframes, tokens, states; objections logged as issues | design |
| 20–32 | Decisions (below) — one line each, recorded in this file | all |
| 32–40 | Risks and schedule: what slipped, what gets cut | all |
| 40–45 | Close the week: close issues, re-assign week 2 | all |

## Decisions needed

1. **Accent discipline.** Lime only for primary CTA, active tab, streak, charts. Recommendation: freeze as written; any second lime surface on a screen is rejected in review.
2. **Empty-state copy.** `No workouts yet.` + `Log your first workout`. Recommendation: accept; this string is the demo's first impression.
3. **Field order on Add.** exercise → date → sets → reps → weight → notes. Recommendation: keep; matches `api.md` and the wireframe.
4. **Delete confirmation.** Bottom sheet with danger button, no undo toast. Recommendation: keep; undo requires soft-delete, which is out of scope.
5. **Token freeze.** `tokens.json` v1.0.0 is frozen at this review; changes go through a PR that updates both `tokens.json` and `tokens.md`.
6. **Week 2 scope.** MO-03 + MO-04 + BE-05 are the only P0 additions; Smart prefill (MO-06) and charts (DQ-03) start only if week 1 closed with zero S1/S2.

## Exit criteria

- [ ] BE-01/02/03 closed, `/health` reachable at the staging URL
- [ ] MO-01/02 closed, a fresh install logs in and survives an app kill
- [ ] DQ-01 closed, DQ-02 token part accepted; component library remains open for week 2
- [ ] Every S1/S2 from the [test plan](../qa/test-plan.md) either fixed or filed with an owner and date
- [ ] Week 2 issues claimed before people leave the call
- [ ] This file updated with the decisions actually taken

## Known risks going in

- Expo environment problems on a teammate's machine — the fallback is Expo Go on the reviewer's phone, not a native build.
- Backend not reachable from the phone (LAN vs localhost) — decide the `EXPO_PUBLIC_API_URL` value during the call, not after.
- Design tokens drifting from the implementation — the mobile dev maps every colour to a token name, never a hex literal.

## After the review

Update [`docs/task-division.md`](../task-division.md) only if scope actually changed. Do not restate the plan in chat; the repo is the plan.
