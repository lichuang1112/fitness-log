# States and copy deck — v1

Every screen needs four states before it is "done": loading, empty, error, and success feedback. A screen that renders a blank container is a bug. Copy below is the approved English; translate nothing in v1 (the app is English-only for grading).

## Rules

1. **No blank screens.** An empty list shows an illustration slot + one sentence + one action.
2. **Sentence case everywhere**, no exclamation marks, no "Oops", no "Whoops". Buttons say what they do: `Save workout`, not `Submit`.
3. **Skeletons, not spinners**, for content areas on first load. Spinners only for button-level actions.
4. **Drafts are sacred.** A failed save keeps every field value; retry never asks the user to retype.
5. **Errors never leak the transport.** No status codes, no stack traces, no localStorage-style jargon.
6. **One message per cause.** Form errors sit under the field; request errors sit in a banner above the content.
7. Timeout 10s, one automatic retry for GETs, none for POST/PATCH/DELETE.

## Error code → copy

| API code | Where it shows | Copy |
| --- | --- | --- |
| `INVALID_CREDENTIALS` | Login banner | `Email or password is incorrect.` |
| `EMAIL_TAKEN` | Register, under email | `That email already has an account. Sign in instead?` |
| `VALIDATION_ERROR` | Under the offending field | use `details[].message`, rewritten as a sentence: `Weight must be between 0 and 500 kg.` |
| `UNAUTHORIZED` | Banner, then redirect | `Your session expired. Please sign in again.` |
| `FORBIDDEN` / `NOT_FOUND` on a workout | Detail banner | `This workout no longer exists.` + `Back to Home` |
| `RATE_LIMITED` | Banner | `Too many attempts. Try again in a minute.` |
| `INTERNAL` / 500 / network failure | Banner | `Something went wrong. Try again.` + `Retry` |
| offline (no request reaches the server) | Sticky banner | `You're offline. Changes are kept until you reconnect.` |

## Per-screen states

### Login / Register

| State | What shows |
| --- | --- |
| idle | form, primary button enabled |
| submitting | button label becomes `Signing in…` / `Creating account…`, button disabled, no spinner overlay |
| invalid | field-level messages; first invalid field keeps focus |
| server error | banner above the form, form values preserved |
| success | navigate to Home; toast is not needed because the screen changes |

### Home

| State | What shows |
| --- | --- |
| loading | skeleton: 3 stat tiles, 3 list rows, shimmer 1200ms linear |
| empty | `No workouts yet.` · `Log your first workout` (primary button) · illustration slot |
| error | banner `Couldn't load your workouts.` + `Retry`; cached rows stay if present |
| success | tiles + list; new row inserted on top after save |
| pull to refresh | native refresh control; failures do not clear the list |

### Add workout

| State | What shows |
| --- | --- |
| idle | four required fields, notes optional, `Save workout` disabled until valid |
| invalid field | inline message under the field, red border, `VALIDATION_ERROR` copy |
| submitting | button `Saving…`, inputs read-only, back blocked by confirm `Discard this workout?` |
| success | toast `Workout saved` (2000ms) + navigate Home |
| failure | banner + `Retry`; every value kept |

### Workout detail

| State | What shows |
| --- | --- |
| loading | skeleton header + set rows |
| deleted / missing | centered `This workout no longer exists.` + `Back to Home` |
| delete confirm | sheet: `Delete this workout?` · `This can't be undone.` · `Cancel` · `Delete` (danger) |
| deleted | toast `Workout deleted`, return to Home |

### Profile

| State | What shows |
| --- | --- |
| loading | skeleton avatar + 3 tiles |
| stats unavailable | tiles show `—` with caption `Stats unavailable`; menu stays usable |
| log out confirm | sheet: `Log out?` · `You'll need to sign in again.` · `Cancel` · `Log out` (danger) |

## Skeleton spec

- Shape token: radius `sm` (12) for tiles, `xs` (8) for text lines.
- Base `surfaceRaised`; shimmer highlight is `surfaceRaised` at 1.35× lightness, 1200ms linear, no easing.
- Match the real layout's dimensions exactly — a skeleton that jumps is worse than a spinner.
- Respect reduce-motion: static blocks, no shimmer.

## Empty state component (used by Home)

- 96px illustration slot, `textMuted` line at `caption` size, primary button below.
- Copy is one sentence + one CTA. Never "No data".

## Copy deck (all strings)

| Key | String |
| --- | --- |
| `home.empty.title` | `No workouts yet.` |
| `home.empty.cta` | `Log your first workout` |
| `home.error` | `Couldn't load your workouts.` |
| `home.retry` | `Retry` |
| `add.save` | `Save workout` |
| `add.saving` | `Saving…` |
| `add.success` | `Workout saved` |
| `add.discard` | `Discard this workout?` |
| `detail.missing` | `This workout no longer exists.` |
| `detail.delete.title` | `Delete this workout?` |
| `detail.delete.body` | `This can't be undone.` |
| `detail.deleted` | `Workout deleted` |
| `profile.logout.title` | `Log out?` |
| `profile.logout.body` | `You'll need to sign in again.` |
| `common.retry` | `Retry` |
| `common.offline` | `You're offline. Changes are kept until you reconnect.` |
| `common.sessionExpired` | `Your session expired. Please sign in again.` |
| `common.genericError` | `Something went wrong. Try again.` |
