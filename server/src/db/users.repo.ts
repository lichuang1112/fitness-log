import { getDb } from './index.js';

export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  display_name: string;
  created_at: string;
}

export interface NewUser {
  email: string;
  passwordHash: string;
  displayName: string;
}

export function create(input: NewUser): UserRow {
  const statement = getDb().prepare(
    `INSERT INTO users (email, password_hash, display_name)
     VALUES (@email, @passwordHash, @displayName)
     RETURNING *`,
  );
  return statement.get({
    email: input.email.toLowerCase(),
    passwordHash: input.passwordHash,
    displayName: input.displayName,
  }) as UserRow;
}

export function findByEmail(email: string): UserRow | undefined {
  return getDb()
    .prepare('SELECT * FROM users WHERE email = @email')
    .get({ email: email.toLowerCase() }) as UserRow | undefined;
}

export function findById(id: number): UserRow | undefined {
  return getDb().prepare('SELECT * FROM users WHERE id = @id').get({ id }) as UserRow | undefined;
}
