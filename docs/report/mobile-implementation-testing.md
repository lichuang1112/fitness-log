# Mobile application — implementation and testing

**Track:** mobile · **Author:** Huang Zhengqi (ToUrMoon) · **Issue:** MO-11
**Scope:** `mobile/` on `main` (Expo SDK 58 / React Native / TypeScript)

## 1. Implementation

### 1.1 Screens and navigation

The client is an Expo SDK 58 app written in TypeScript with Expo Router's file-based routing.
The signed-in area is a bottom tab navigator with three tabs — **Home**, **Stats**, **Profile** —
and three stack screens above it: **New session** (`app/workout/new.tsx`) and **Edit session**
(`app/workout/edit/[id].tsx`), both modal, and **Workout detail** (`app/workout/[id].tsx`).
`app/index.tsx` redirects to `/(tabs)` or `/(auth)/login` depending on the session, and the
`(tabs)` and `(auth)` layouts each guard their subtree, so a signed-out user cannot reach the
tabs and a signed-in user never sees the login form. Login and Register share one screen with
two modes. In all there are seven screens: Login/Register, Home, Add, Detail, Edit, Stats and
Profile.

The look comes from the frozen Editorial v1.1 tokens (`src/theme/tokens.ts`): paper background,
ink type, one vermilion accent, Instrument Serif for display type. Components take colours and
text styles only from `useTheme()`, so the System / Light / Dark switch re-themes every screen
without a reload.

![Home — weekly summary, volume chart and paginated session list](../../mobile/docs/screenshots/week2/01-home.png)

### 1.2 State management

State is split into four kinds, each kept in the simplest place that works:

- **Server state — TanStack Query.** Keys are shared: `homeKeys.stats = ['workouts', 'stats']`,
  `workoutKeys.detail(id)` and `workoutKeys.last(exercise)`. Invalidating `['workouts']` after a
  create, update or delete refreshes Home, Stats and the detail view at once. The session list
  uses `useInfiniteQuery` at 20 rows per page.
- **Session — React context + SecureStore.** `src/store/session.tsx` owns
  `{ status, user, signIn, signOut }`. The JWT is stored in SecureStore and, on launch, replayed
  against `GET /api/auth/me`.
- **Theme preference — context + AsyncStorage.** `ThemeProvider` resolves `system | light | dark`
  to the token palette and persists the choice across restarts.
- **Forms — React Hook Form + zod.** One `WorkoutForm` serves Add and Edit (`mode='create'|'edit'`).
  Its rules mirror `docs/api.md`: name 1–60, sets 1–20, reps 1–100, weight 0–500 in 0.5 steps,
  notes ≤ 200, no future date.

### 1.3 API client

`src/api/client.ts` is a single axios instance (`baseURL = EXPO_PUBLIC_API_URL + '/api'`, 15 s
timeout). A request interceptor adds `Authorization: Bearer <token>` from the in-memory copy;
the response interceptor turns every failure into an `ApiError` carrying `status`, `code`,
`message` and `details[]`, and calls the registered `onUnauthorized` handler on 401.
`src/api/auth.ts` and `src/api/workouts.ts` add typed endpoint functions on top of it.

### 1.4 Annotated excerpt 1 — one error shape for every request (`src/api/client.ts`)

```ts
// Every failure — network, HTTP or validation — becomes an ApiError.
if (error.response) {
  const { status, data } = error.response;
  const envelope = (data as ApiErrorBody | undefined)?.error;
  const apiError = new ApiError(status, envelope?.code ?? 'HTTP_ERROR', envelope?.message);
  if (status === 401) onUnauthorized?.();   // any 401: drop the session, once
  return Promise.reject(apiError);
}
return Promise.reject(new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the server...'));
```

The `401` branch is why a rotated JWT can never leave a screen spinning: the session provider
clears SecureStore and the root guard returns to Login with the "Your session expired" notice.

### 1.5 Annotated excerpt 2 — optimistic save with rollback (`src/features/workout/WorkoutForm.tsx`)

```ts
onMutate: async (input) => {
  await queryClient.cancelQueries({ queryKey: ['workouts'] });
  const previous = queryClient.getQueryData(['workouts', 'recent']); // rollback snapshot
  const tempId = -Date.now();
  // prepend a temporary Workout row into the cached pages → Home updates at once
  return { previous, tempId };
},
onError: (error, _input, ctx) => {
  queryClient.setQueryData(['workouts', 'recent'], ctx?.previous); // roll back the row
  mapFieldErrors(error);                                          // zod setError per field
  toast.show('Could not save the session');                      // MO-07
},
onSettled: () => queryClient.invalidateQueries({ queryKey: ['workouts'] }),
```

The temporary row has a negative id and is replaced by the server's workout (with its
`isPersonalRecord` flag) on success. A failure restores the snapshot so Home is byte-for-byte
what it was before the tap.

![Smart prefill chip: "Last: 4×12 @ 60 kg · Use"](../../mobile/docs/screenshots/week3/04-prefill-chip.png)

### 1.6 Detail, edit and the prefill chip

Detail shows every field, the session volume and a **NEW PR** badge when the weight is above
every earlier session of the same exercise (the first record is never a PR, matching the server).
Edit reuses `WorkoutForm` prefilled, PATCHes the workout and writes the response into the
detail cache before navigating back. After an exercise is chosen, a debounced (350 ms) query to
`GET /api/workouts/last` shows the prefill chip; tapping it fills sets, reps and weight. With no
history nothing is rendered.

### 1.7 Performance and accessibility

The session row is `React.memo`'d, and the list gets a `getItemLayout` whose offsets include the
measured header plus `initialNumToRender` / `windowSize` / `removeClippedSubviews` tuning, so a
100-workout list scrolls to its oldest entry without measuring on scroll. Every button and
input has an accessibility label (tab bar, suggestion rows and the prefill chip included),
touch targets are at least 44 px, the row grows with the system font scale up to 1.3×, and the
skeleton stops pulsing when reduce motion is on.

## 2. Testing

### 2.1 Automated

`server/src/__tests__` — Jest + Supertest against the real Express app and SQLite: **32 tests,
all passing** (AUTH-01…08, WO-01…13, ST-01/02/04/05 and the error envelope). On the client,
`npx tsc --noEmit` is clean under the strict config (`noUncheckedIndexedAccess` included).

### 2.2 Manual matrix (DQ-05) and the emulator runs

`docs/qa/test-matrix.md` holds **43 cases**: AUTH 10, WO 14, ST 5, MB 13 and DQ 1. The API rows
are covered by the Jest suite; the mobile rows (MB-01…13) are the device pass.

Alongside the QA sheet I ran my own scripted walkthroughs on the emulator, one per week:

| Week | Checks | Examples |
| --- | --- | --- |
| 1 | 9 | register → auto-login after a restart → logout → wrong-password banner → tab guards |
| 2 | 16 | summary 11,760 kg / 5 sessions; autocomplete; live volume 3,000 kg; save; pull-to-refresh; offline → retry |
| 3 | 24 | NEW PR badge; edit 62.5 → 67.5 kg gives 3,240 kg; delete → Home at 8,760 kg / 4 sessions; prefill fills 4/12/60; dark theme survives a restart; 401 → Login; failed save toast + rollback |
| 4 | 7 | 100-workout list scrolls to the oldest entry; font scale 1.3 without clipped labels; keyboard keeps Save visible; accessibility labels present |

Screenshots live in `mobile/docs/screenshots/week2/` and `week3/`.

![Failed save: banner and toast, Home unchanged after Cancel](../../mobile/docs/screenshots/week3/08-save-failure-toast.png)

### 2.3 Device matrix

| Device | OS | Build | Result |
| --- | --- | --- | --- |
| Pixel 7 AVD (API 35, x86_64, 1080 × 2400) | Android 15 | Expo Go, SDK 58 | all walkthroughs above pass |
| iPhone / iOS simulator | — | no macOS in the lab | not run |
| Physical Android phone | — | none available while testing | **deferred** (MO-10 open) |

So the evidence is emulator-only for now; the real-device sweep (MO-10) is explicitly deferred
until a phone is available.

### 2.4 What changed after the design review and walkthroughs

No formal usability sessions have been run yet — the DQ-06 kit (`docs/qa/usability-test.md`)
is ready and the sessions are pending. The findings that did change the app came from the
week-2 design review and our own walks:

- **D1 (tab bar)** kept three tabs Home / Stats / Profile per the frozen design.
- **D2 (gear in screenshots)** confirmed as Expo Go's own dev overlay — not shipped UI.
- **D3 (reduce motion)** `Skeleton` now reads `AccessibilityInfo.isReduceMotionEnabled()` and
  stays static when the OS setting is on, watching `reduceMotionChanged`.
- **Offline launch** used to sign the user out; now only a real 401 ends the session and the
  cached profile lets Home show its retry state.
- **Retry missed a query** — Try again refetched stats and the recent list but not the
  "this week's sessions" query, so Working sets stayed 0; all three are refetched now.

![Workout detail with the NEW PR badge](../../mobile/docs/screenshots/week3/01-detail-pr.png)
