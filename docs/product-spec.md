# Product Spec — Fitness Log

Agreed scope for the **4-week** final sprint. Everything not listed here is deliberately out of
scope (see §8), so the team can say no without debate.

## 1. Positioning

A training log for students who lift 2–4 times a week: **log a set in about ten seconds, and see
your progress after a month.** The app is a journal, not a coach: no plans, no social feed, no AI.

## 2. Scope tiers

| Tier | Meaning | Items |
| --- | --- | --- |
| **P0** | Must ship; the app is incomplete without it | 8 features |
| **P1** | Differentiators; this is where the creativity marks come from | 7 features |
| **P2** | Only if everything above is green | 4 features |

### P0 — must ship

| # | Feature | Acceptance |
| --- | --- | --- |
| 1 | Register / login | Email + password (≥ 8 chars); bcrypt hash; JWT valid 7 days; session survives app restart; logout clears it |
| 2 | Log a workout | Exercise, sets, reps, weight (kg), date, optional notes; saved record appears on Home immediately |
| 3 | History list | Newest first, page size 20, pull-to-refresh; card shows `Bench Press 3×10 @ 60 kg` and the date |
| 4 | Workout detail | All fields plus the session volume; reachable from the list and back |
| 5 | Edit / delete | Delete asks for confirmation; list and stats reflect the change |
| 6 | Stats | Total workouts, total volume (kg), workouts this week, volume this week |
| 7 | Validation & errors | Empty/invalid numbers/long text show inline messages; 401 logs out; network failure offers retry |
| 8 | UI states | Loading skeletons, empty-state CTA, error state with retry |

### P1 — differentiators

| # | Feature | Why it is worth it | Effort |
| --- | --- | --- | --- |
| 9 | **Smart prefill** | Picking an exercise shows the last result (`Last: 3×10 @ 60 kg`) with one tap to reuse. It is what real lifting apps do, and it is one query | 3 h |
| 10 | **8-week volume chart** | The most visual screen; bars drawn with plain `View`s, no chart dependency | 5 h |
| 11 | **Weekly streak** | Counted in weeks, not days, so two sessions a week keep it alive; friendlier than a daily streak | 2 h |
| 12 | **PR badge** | A weight above the exercise's previous best shows `New PR` and haptics; the most memorable demo moment | 3 h |
| 13 | **Exercise autocomplete** | Suggestions from the user's own history (max 8); no exercise catalogue to maintain | 2 h |
| 14 | **Dark-first theme** | System-aware plus a manual switch; high-contrast dark UI looks premium with little effort | 3 h |
| 15 | **Top 5 exercises** | Horizontal bars on Stats, fills the page and explains what the user actually trains | 2 h |

### P2 — only if everything else is green

Share-as-image workout card · rest timer · offline draft queue · CSV export.

## 3. Screens

| Screen | Content | Interactions | States |
| --- | --- | --- | --- |
| **Auth** | Brand panel, login/register toggle, email, password | Inline validation, password reveal, submit spinner | error banner, loading |
| **Home** | Greeting, weekly summary (count / volume / streak), recent workouts, FAB `+` | Pull-to-refresh, tap card → detail | skeleton, empty CTA, error |
| **Add Workout** | Exercise (autocomplete), sets/reps steppers, weight stepper, date (today, no future), notes ≤ 200 | Prefill chip, live session volume, save | field errors, saving |
| **Detail** | Every field, session volume, PR flag, last 3 records of the same exercise | Edit, delete with confirm | loading, deleted |
| **Stats** | Four number tiles, 8-week bar chart, top-5 exercises | Scroll | empty, loading |
| **Profile** | Name, email, member since, lifetime totals, theme switch, logout, version | Theme change applies instantly | — |

## 4. Data & metrics

```sql
users(id, email UNIQUE, password_hash, display_name, created_at)
workouts(id, user_id FK, exercise_name, sets, reps, weight_kg,
         performed_at DATE, notes, created_at)
```

- **Session volume** = `sets × reps × weight_kg`
- **Total volume** = sum of all session volumes (kg)
- **This week** = Monday 00:00 → Sunday 23:59, local time
- **Streak** = consecutive weeks with at least one workout; the current week counts if it already
  has one, and the value does not reset on Monday morning
- **PR** = the exercise's highest `weight_kg`; the first record of an exercise is not a PR

The endpoint contract lives in [`docs/api.md`](api.md).

## 5. UX characteristics

1. **Three taps to log**: `+` → pick exercise (prefilled) → save. Usually only the weight changes.
2. **Numbers are the hero**: 32–40 pt stat numerals, tabular figures; list values right-aligned so
   sessions are easy to compare at a glance.
3. **Fast feedback**: a new row appears within ~300 ms (optimistic update); rollback plus toast on
   failure; a light haptic on save and on a PR.
4. **Editorial visual system**: warm paper `#F2E9D7`, ink `#171006`, one vermilion accent `#C82D16`
   — full values, type scale and rules in [`docs/design/tokens.json`](design/tokens.json) (v1.1.1).
   (The earlier dark + lime direction is superseded; a dark theme is available in Profile &#8250; Appearance since MO-08.)
5. **No dead ends**: every empty list has a CTA, every error has a retry, deleting always confirms.
6. **Performance floor**: `getItemLayout` + memoised rows, 100-record list scrolls smoothly, cold
   start under 3 s on a mid-range Android device.

## 6. Acceptance demo (90 seconds)

Register a new account → log three sessions on different dates → Home shows the weekly summary →
Stats shows the chart and streak → edit one session, delete another → show smart prefill and a
`New PR` → disable the network and submit to show the error path.

## 7. Decisions locked

- Editorial light UI (warm paper + ink + vermilion; dark theme deferred to P2), English copy
  (the report and demo are in English).
- Streak counted in weeks.
- Exercises are free text with autocomplete — no catalogue table.
- Kilograms only; no unit switcher.

## 8. Non-goals

Password reset (needs an email service) · social/friends · AI coaching · workout plans · wearable
sync · push notifications · lb/kg switching · localisation · offline sync engine.
