/**
 * `npm run db:reset` — deletes the SQLite file (plus WAL/SHM sidecars) and recreates the schema.
 */
import fs from 'node:fs';
import { config } from '../config.js';
import { closeDb, getDb } from './index.js';

for (const suffix of ['', '-wal', '-shm']) {
  const file = `${config.dbFile}${suffix}`;
  if (fs.existsSync(file)) fs.rmSync(file);
}

closeDb();
getDb();
closeDb();

console.log(`[db] reset complete: ${config.dbFile}`);
