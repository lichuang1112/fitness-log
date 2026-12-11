import { createApp } from './app.js';
import { config } from './config.js';
import { closeDb, getDb } from './db/index.js';

// Fail fast: opening the database here creates the file and applies schema.sql.
getDb();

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
