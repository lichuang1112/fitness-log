import type { UserRow } from '../db/users.repo.js';

/** The only user shape that ever reaches a response — `password_hash` stays in the database. */
export interface PublicUser {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
}

export function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at,
  };
}
