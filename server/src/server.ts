import { createApp } from './app.js';
import { config } from './config.js';
import { closeDb, getDb } from './db/index.js';
import { seedDemo } from './db/seed.js';

// Fail fast: opening the database here creates the file and applies schema.sql.
getDb();

// Platforms without a shell (CloudBase 云托管, some hosted containers) can seed demo data by
// setting SEED_DEMO=true for one deploy; seeding is idempotent and does nothing when it exists.
const seedMode = process.env.SEED_DEMO;
if (seedMode === 'true' || seedMode === 'reset') {
  seedDemo({ reset: seedMode === 'reset' });
}

const app = createApp();
const server = app.listen(config.port, () => {
  console.log(`[api] Fitness Log API listening on http://localhost:${config.port} (${config.env})`);
});

let shuttingDown = false;

function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[api] ${signal} received, shutting down`);

  const force = setTimeout(() => {
    console.error('[api] shutdown timed out, forcing exit');
    process.exit(1);
  }, 5000);
  force.unref();

  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
