/**
 * Copies non-TypeScript assets into dist/ after `tsc` (schema.sql is read at runtime).
 */
import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const assets = [join('src', 'db', 'schema.sql')];

for (const asset of assets) {
  const target = join(root, 'dist', asset.replace(/^src[\\/]/, ''));
  mkdirSync(dirname(target), { recursive: true });
  cpSync(join(root, asset), target);
  console.log(`[build] ${asset} -> dist/${asset.replace(/^src[\\/]/, '')}`);
}
