/**
 * prepare-build.mjs
 * Pre-creates ALL directories that webpack / Next.js will need during the build.
 * This eliminates the Windows NTFS EPERM race condition caused by concurrent mkdir calls.
 *
 * Run as `prebuild` script automatically before `next build`.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

// ─────────────────────────────────────────────────────────────────────────────
// 1. Wipe and recreate the entire .next tree cleanly to avoid stale artefacts.
//    We only delete the sub-dirs that webpack writes to; we keep BUILD_ID and
//    cache if present so incremental builds still work when possible.
// ─────────────────────────────────────────────────────────────────────────────

function rmDir(dirPath) {
  try {
    fs.rmSync(dirPath, { recursive: true, force: true });
  } catch {/* ignore */}
}

function mkDir(...parts) {
  try {
    fs.mkdirSync(path.join(...parts), { recursive: true });
  } catch {/* ignore */}
}

// Always start fresh for these volatile directories
rmDir(path.join(ROOT, '.next', 'server'));
rmDir(path.join(ROOT, '.next', 'static'));
rmDir(path.join(ROOT, '.next', 'types'));

// ─────────────────────────────────────────────────────────────────────────────
// 2. Build the full list of app-route segments we know Next.js will generate.
//    We derive these from src/app + hard-code Next.js internal routes.
// ─────────────────────────────────────────────────────────────────────────────

/** Recursively collect all directories under `dir` relative to `dir` */
function collectRelDirs(dir, base = '') {
  const result = [base];
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return result; }
  for (const e of entries) {
    if (e.isDirectory()) {
      const rel = base ? `${base}/${e.name}` : e.name;
      result.push(...collectRelDirs(path.join(dir, e.name), rel));
    }
  }
  return result;
}

const srcApp = path.join(ROOT, 'src', 'app');
const appSegments = collectRelDirs(srcApp).filter(Boolean);

// Next.js internal virtual routes
const internalRoutes = [
  '_global-error',
  '_not-found',
  'robots.txt',
  'sitemap.xml',
  'favicon.ico',
];

// ─────────────────────────────────────────────────────────────────────────────
// 3. Pre-create ALL required output directories.
// ─────────────────────────────────────────────────────────────────────────────

// Base output dirs
const BASE_DIRS = [
  '.next',
  '.next/server',
  '.next/server/app',
  '.next/server/chunks',
  '.next/server/edge-chunks',
  '.next/server/edge-runtime-webpack',
  '.next/static',
  '.next/static/chunks',
  '.next/static/chunks/app',
  '.next/static/chunks/pages',
  '.next/static/css',
  '.next/static/media',
  '.next/static/webpack',
  '.next/types',
  '.next/types/app',
  '.next/cache',
  '.next/cache/webpack',
  '.next/cache/webpack/client-production',
  '.next/cache/webpack/server-production',
];

for (const d of BASE_DIRS) {
  mkDir(ROOT, d);
}

// For every app route: create server/app/<route>, types/app/<route>, static/chunks/app/<route>
// AND the .segments/<name> pattern that Next.js uses for route segment caching on Windows
for (const seg of appSegments) {
  mkDir(ROOT, '.next', 'server', 'app', seg);
  mkDir(ROOT, '.next', 'types', 'app', seg);
  mkDir(ROOT, '.next', 'static', 'chunks', 'app', seg);

  // segments directory pattern — Next.js creates <name>.segments/<name> on Windows
  const leafName = seg.split('/').pop();
  const parentServerPath = path.join(ROOT, '.next', 'server', 'app', ...seg.split('/').slice(0, -1));
  mkDir(parentServerPath, `${leafName}.segments`, leafName);
  // Also at the root server/app level for top-level routes
  mkDir(ROOT, '.next', 'server', 'app', `${leafName}.segments`, leafName);
}

// Pre-create for internal/virtual routes
for (const r of internalRoutes) {
  mkDir(ROOT, '.next', 'server', 'app', r);
  mkDir(ROOT, '.next', 'types', 'app', r);
  mkDir(ROOT, '.next', 'static', 'chunks', 'app', r);
  mkDir(ROOT, '.next', 'server', 'app', `${r}.segments`, r);
}

// Extra static chunk dirs that Next.js reliably creates for page chunks
const extraStaticChunkDirs = [
  'webpack',
  'framework',
  'main',
  'main-app',
  'polyfills',
];
for (const d of extraStaticChunkDirs) {
  mkDir(ROOT, '.next', 'static', 'chunks', d);
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Ensure node_modules/.bin exists (npm rebuild may have been missed)
// ─────────────────────────────────────────────────────────────────────────────
mkDir(ROOT, 'node_modules', '.bin');

console.log(`✅ Build directories prepared. (${appSegments.length} app route segments + ${internalRoutes.length} internal routes pre-created)`);
