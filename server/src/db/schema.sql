-- Fitness Log schema, frozen by docs/product-spec.md §4.
-- Everything is created with IF NOT EXISTS so booting the API twice is harmless.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  display_name  TEXT    NOT NULL,
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS workouts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  exercise_name TEXT    NOT NULL,
  sets          INTEGER NOT NULL CHECK (sets BETWEEN 1 AND 20),
  reps          INTEGER NOT NULL CHECK (reps BETWEEN 1 AND 100),
  weight_kg     REAL    NOT NULL CHECK (weight_kg >= 0 AND weight_kg <= 500),
  performed_at  TEXT    NOT NULL,
  notes         TEXT,
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- The two access paths: the history list / stats (user + date) and smart prefill (user + exercise).
CREATE INDEX IF NOT EXISTS idx_workouts_user_performed
  ON workouts (user_id, performed_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_workouts_user_exercise
  ON workouts (user_id, exercise_name);
