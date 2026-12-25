/**
 * The only place that opens SQLite. Repositories import `getDb()`; nothing else does.
 */
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { config } from '../config.js';

const schemaFile = new URL('./schema.sql', import.meta.url);

let connection: Database.Database | null = null;

export function getDb(): Database.Database {
  if (connection) return connection;

  fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });
  const db = new Database(config.dbFile);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  db.exec(fs.readFileSync(schemaFile, 'utf8'));
  connection = db;
  return db;
}

export function closeDb(): void {
  connection?.close();
  connection = null;
}
