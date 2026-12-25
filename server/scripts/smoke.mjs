/**
 * End-to-end smoke test for the BE-01 … BE-07 contract. Runs against a live server:
 *
 *   npm run dev          # terminal 1
 *   npm run smoke        # terminal 2
 *
 * Set BASE_URL to point at another host. Exit code 1 when anything fails.
 */
const baseUrl = (process.env.BASE_URL ?? 'http://127.0.0.1:4000').replace(/\/$/, '');

let passed = 0;
const failures = [];

function check(name, condition, detail) {
  if (condition) {
    passed += 1;
    console.log(`  ok   ${name}`);
  } else {
    failures.push({ name, detail });
    console.log(`  FAIL ${name}${detail === undefined ? '' : ` — ${JSON.stringify(detail)}`}`);
  }
}

async function call(method, path, { body, token, raw } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
  });
  const text = await response.text();
  let json;
  try {
    json = text.length > 0 ? JSON.parse(text) : undefined;
  } catch {
    json = { unparsable: text.slice(0, 120) };
  }
  return { status: response.status, headers: response.headers, body: json, text };
}

function isErrorShape(body, code) {
  return (
    typeof body === 'object' &&
    body !== null &&
    typeof body.error === 'object' &&
    body.error !== null &&
    body.error.code === code &&
    typeof body.error.message === 'string'
  );
}

function dateOnly(offsetDays) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function mondayOfToday() {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

const stamp = Date.now();
const email = `smoke.${stamp}@example.com`;
const password = 'secret123';
const today = dateOnly(0);
const yesterday = dateOnly(-1);
const lastWeek = dateOnly(-8);
const monday = mondayOfToday();

console.log(`Smoke test against ${baseUrl}\n`);

console.log('health');
{
  const res = await call('GET', '/health');
  check('GET /health -> 200 {status:"ok"}', res.status === 200 && res.body?.status === 'ok', res.body);
  check('health is JSON', res.headers.get('content-type')?.includes('application/json') === true);
}

console.log('\nregister');
let token;
{
  const res = await call('POST', '/api/auth/register', {
    body: { email, password, displayName: 'Smoke Tester' },
  });
  token = res.body?.token;
  check('201', res.status === 201, res.status);
  check('token present', typeof token === 'string' && token.split('.').length === 3);
  check('user shape', res.body?.user?.email === email && res.body?.user?.displayName === 'Smoke Tester', res.body?.user);
  check('password hash never returned', res.text.includes('password') === false, res.text);
}
{
  const res = await call('POST', '/api/auth/register', {
    body: { email, password, displayName: 'Someone Else' },
  });
  check('duplicate email -> 409 EMAIL_TAKEN', res.status === 409 && isErrorShape(res.body, 'EMAIL_TAKEN'), res.body);
}
{
  const res = await call('POST', '/api/auth/register', {
    body: { email: 'not-an-email', password: 'short', displayName: '' },
  });
  check('invalid input -> 400 VALIDATION_ERROR', res.status === 400 && isErrorShape(res.body, 'VALIDATION_ERROR'), res.body);
  check('details list fields', Array.isArray(res.body?.error?.details) && res.body.error.details.length >= 3, res.body?.error);
}

console.log('\nlogin');
{
  const res = await call('POST', '/api/auth/login', { body: { email, password } });
  check('200 with token', res.status === 200 && typeof res.body?.token === 'string', res.status);
}
{
  const res = await call('POST', '/api/auth/login', { body: { email, password: 'wrong-password' } });
  check('wrong password -> 401 INVALID_CREDENTIALS', res.status === 401 && isErrorShape(res.body, 'INVALID_CREDENTIALS'), res.body);
}

console.log('\nme');
{
  const res = await call('GET', '/api/auth/me', { token });
  check('200 user', res.status === 200 && res.body?.user?.email === email, res.body);
  check('no hash in response', res.text.includes('password_hash') === false);
}
{
  const res = await call('GET', '/api/auth/me');
  check('missing token -> 401 UNAUTHORIZED', res.status === 401 && isErrorShape(res.body, 'UNAUTHORIZED'), res.body);
}
{
  const res = await call('GET', '/api/auth/me', { token: 'not.a.jwt' });
  check('bad token -> 401 UNAUTHORIZED', res.status === 401 && isErrorShape(res.body, 'UNAUTHORIZED'), res.body);
}

console.log('\nworkouts: create');
let newestId;
let middleId;
{
  const res = await call('POST', '/api/workouts', {
    token,
    body: { exerciseName: 'Bench Press', sets: 3, reps: 10, weightKg: 60, performedAt: today },
  });
  newestId = res.body?.id;
  check('201 + workout fields', res.status === 201 && res.body?.exerciseName === 'Bench Press' && res.body?.weightKg === 60, res.body);
  check('first record is not a PR', res.body?.isPersonalRecord === false, res.body?.isPersonalRecord);
  check('no snake_case leaked', res.text.includes('exercise_name') === false && res.text.includes('created_at') === false);
}
{
  const res = await call('POST', '/api/workouts', {
    token,
    body: { exerciseName: 'Bench Press', sets: 4, reps: 5, weightKg: 65, performedAt: yesterday, notes: 'strong' },
  });
  middleId = res.body?.id;
  check('heavier weight -> isPersonalRecord true', res.status === 201 && res.body?.isPersonalRecord === true, res.body);
}
{
  const res = await call('POST', '/api/workouts', {
    token,
    body: { exerciseName: 'Squat', sets: 3, reps: 8, weightKg: 55, performedAt: lastWeek },
  });
  check('lighter than PR -> false', res.status === 201 && res.body?.isPersonalRecord === false, res.body);
}

console.log('\nworkouts: validation');
for (const [label, body] of [
  ['sets 0', { exerciseName: 'Row', sets: 0, reps: 10, weightKg: 40, performedAt: today }],
  ['sets 21', { exerciseName: 'Row', sets: 21, reps: 10, weightKg: 40, performedAt: today }],
  ['reps 101', { exerciseName: 'Row', sets: 3, reps: 101, weightKg: 40, performedAt: today }],
  ['weight 60.25', { exerciseName: 'Row', sets: 3, reps: 10, weightKg: 60.25, performedAt: today }],
  ['weight 501', { exerciseName: 'Row', sets: 3, reps: 10, weightKg: 501, performedAt: today }],
  ['empty exercise name', { exerciseName: '  ', sets: 3, reps: 10, weightKg: 40, performedAt: today }],
  ['future date', { exerciseName: 'Row', sets: 3, reps: 10, weightKg: 40, performedAt: dateOnly(1) }],
  ['impossible date', { exerciseName: 'Row', sets: 3, reps: 10, weightKg: 40, performedAt: '2026-02-31' }],
  ['notes too long', { exerciseName: 'Row', sets: 3, reps: 10, weightKg: 40, performedAt: today, notes: 'x'.repeat(201) }],
]) {
  const res = await call('POST', '/api/workouts', { token, body });
  check(`${label} -> 400`, res.status === 400 && isErrorShape(res.body, 'VALIDATION_ERROR'), res.body?.error ?? res.status);
}

console.log('\nworkouts: list');
{
  const res = await call('GET', '/api/workouts', { token });
  check('200 with 3 items and total', res.status === 200 && res.body?.total === 3 && res.body.items.length === 3, res.body?.total);
  check('newest performedAt first', res.body?.items?.[0]?.performedAt === today && res.body?.items?.[2]?.performedAt === lastWeek, res.body?.items?.map((item) => item.performedAt));
}
{
  const res = await call('GET', '/api/workouts?limit=1&offset=1', { token });
  check('limit/offset page', res.body?.items?.length === 1 && res.body?.items?.[0]?.id === middleId && res.body?.total === 3, res.body);
}
{
  const res = await call('GET', '/api/workouts?exercise=bench', { token });
  check('exercise filter is case-insensitive contains', res.body?.total === 2, res.body?.total);
}
{
  const res = await call('GET', `/api/workouts?from=${lastWeek}&to=${yesterday}`, { token });
  check('from/to filter', res.body?.total === 2, res.body?.total);
}
{
  const res = await call('GET', '/api/workouts?limit=0', { token });
  check('limit 0 -> 400', res.status === 400 && isErrorShape(res.body, 'VALIDATION_ERROR'), res.body?.error);
}

console.log('\nworkouts: last');
{
  const res = await call('GET', '/api/workouts/last?exercise=bench%20press', { token });
  check('returns most recent session', res.status === 200 && res.body?.workout?.id === newestId, res.body);
  check('summary has no notes', res.body?.workout !== null && 'notes' in (res.body?.workout ?? {}) === false, res.body?.workout);
}
{
  const res = await call('GET', '/api/workouts/last?exercise=Deadlift', { token });
  check('unknown exercise -> {workout:null}', res.status === 200 && res.body?.workout === null, res.body);
}
{
  const res = await call('GET', '/api/workouts/last', { token });
  check('missing exercise -> 400', res.status === 400 && isErrorShape(res.body, 'VALIDATION_ERROR'), res.body?.error);
}

console.log('\nworkouts: stats');
{
  const res = await call('GET', '/api/workouts/stats', { token });
  const body = res.body;
  check('200', res.status === 200, res.status);
  check('totalWorkouts 3', body?.totalWorkouts === 3, body?.totalWorkouts);
  check('totalVolumeKg 4420', body?.totalVolumeKg === 4420, body?.totalVolumeKg);
  check('weeklyVolume has exactly 8 buckets', Array.isArray(body?.weeklyVolume) && body.weeklyVolume.length === 8, body?.weeklyVolume?.length);
  check('last bucket is the current week', body?.weeklyVolume?.[7]?.weekStart === monday, body?.weeklyVolume?.[7]?.weekStart);
  check(
    'buckets are Mondays, oldest first',
    body?.weeklyVolume?.every((bucket, index) => index === 0 || bucket.weekStart > body.weeklyVolume[index - 1].weekStart) === true,
    body?.weeklyVolume?.map((bucket) => bucket.weekStart),
  );
  check(
    'bucket counts add up to 3',
    body?.weeklyVolume?.reduce((sum, bucket) => sum + bucket.count, 0) === 3,
    body?.weeklyVolume?.map((bucket) => bucket.count),
  );
  const expectedThisWeek = [today, yesterday, lastWeek].filter((date) => date >= monday).length;
  check(`thisWeek.count ${expectedThisWeek}`, body?.thisWeek?.count === expectedThisWeek, body?.thisWeek);
  check('currentStreakWeeks >= 1', typeof body?.currentStreakWeeks === 'number' && body.currentStreakWeeks >= 1, body?.currentStreakWeeks);
  check('topExercises at most 5', Array.isArray(body?.topExercises) && body.topExercises.length <= 5, body?.topExercises?.length);
  check('topExercises counts sessions', body?.topExercises?.[0]?.count === 2, body?.topExercises?.[0]);
}

console.log('\nworkouts: get / patch');
{
  const res = await call('GET', `/api/workouts/${newestId}`, { token });
  check('200 own workout', res.status === 200 && res.body?.id === newestId, res.body);
}
{
  const res = await call('GET', '/api/workouts/abc', { token });
  check('non-numeric id -> 400', res.status === 400 && isErrorShape(res.body, 'VALIDATION_ERROR'), res.body?.error);
}
{
  const res = await call('GET', '/api/workouts/999999', { token });
  check('missing id -> 404 NOT_FOUND', res.status === 404 && isErrorShape(res.body, 'NOT_FOUND'), res.body);
}
{
  const res = await call('PATCH', `/api/workouts/${newestId}`, { token, body: { weightKg: 62.5, notes: 'easy' } });
  check('patch returns updated workout', res.status === 200 && res.body?.weightKg === 62.5 && res.body?.notes === 'easy', res.body);
}
{
  const res = await call('PATCH', `/api/workouts/${newestId}`, { token, body: { sets: 0 } });
  check('patch with invalid field -> 400', res.status === 400 && isErrorShape(res.body, 'VALIDATION_ERROR'), res.body?.error);
}
{
  const res = await call('GET', `/api/workouts/${newestId}`, { token });
  check('patch persisted', res.body?.weightKg === 62.5, res.body?.weightKg);
}

console.log('\nworkouts: ownership');
let otherToken;
{
  const other = await call('POST', '/api/auth/register', {
    body: { email: `smoke.other.${stamp}@example.com`, password, displayName: 'Other' },
  });
  otherToken = other.body?.token;
  check('second account created', other.status === 201 && typeof otherToken === 'string');
}
{
  const res = await call('GET', '/api/workouts', { token: otherToken });
  check('other user sees an empty list', res.status === 200 && res.body?.total === 0, res.body);
}
{
  const res = await call('GET', `/api/workouts/${newestId}`, { token: otherToken });
  check("other user's id -> 404 (not 403)", res.status === 404 && isErrorShape(res.body, 'NOT_FOUND'), res.body?.error);
}
{
  const res = await call('PATCH', `/api/workouts/${newestId}`, { token: otherToken, body: { weightKg: 1 } });
  check("cannot patch another user's workout", res.status === 404, res.status);
}
{
  const res = await call('DELETE', `/api/workouts/${newestId}`, { token: otherToken });
  check("cannot delete another user's workout", res.status === 404, res.status);
}

console.log('\nworkouts: delete');
{
  const res = await call('DELETE', `/api/workouts/${newestId}`, { token });
  check('204 with no body', res.status === 204 && res.text === '', { status: res.status, text: res.text });
}
{
  const res = await call('GET', `/api/workouts/${newestId}`, { token });
  check('deleted workout -> 404', res.status === 404, res.status);
}
{
  const res = await call('GET', '/api/workouts/stats', { token });
  check('stats reflect the delete', res.body?.totalWorkouts === 2, res.body?.totalWorkouts);
}
{
  const res = await call('GET', '/api/workouts', {});
  check('no token -> 401 UNAUTHORIZED', res.status === 401 && isErrorShape(res.body, 'UNAUTHORIZED'), res.body?.error);
}

console.log('\nerror contract');
{
  const res = await call('GET', '/api/nope');
  check('unknown route -> 404 JSON, no HTML', res.status === 404 && isErrorShape(res.body, 'NOT_FOUND'), res.body);
}
{
  const res = await call('POST', '/api/auth/login', { body: '{"email": "x", ', raw: true });
  check('malformed JSON -> 400 VALIDATION_ERROR', res.status === 400 && isErrorShape(res.body, 'VALIDATION_ERROR'), res.body);
  check('no stack trace leaked', res.text.includes('at ') === false && res.text.includes('node_modules') === false);
}

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length > 0) process.exit(1);
