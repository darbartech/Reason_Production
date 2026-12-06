import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildManifest = path.join(root, '.next', 'BUILD_ID');

// Never create a live .env from a template: that can silently run with placeholder
// credentials. Next.js loads an existing .env file itself when starting/building.
if (!fs.existsSync(path.join(root, '.env')) && fs.existsSync(path.join(root, '.env.example'))) {
  console.warn('No .env file found. Configure required environment variables before using database-backed features.');
}

if (!fs.existsSync(buildManifest)) {
  console.log('Production build not detected. Building the app before startup...');
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const result = spawnSync(npm, ['run', 'build'], { stdio: 'inherit', cwd: root, shell: process.platform === 'win32' });
  if (result.error) {
    console.error('Could not start the build command:', result.error.message);
    process.exit(1);
  }
  if (result.status !== 0 || !fs.existsSync(buildManifest)) {
    console.error('Production build failed. The server was not started.');
    process.exit(result.status || 1);
  }
}

const port = process.env.PORT || '3000';
const portNumber = Number(port);
if (!Number.isInteger(portNumber) || portNumber < 1 || portNumber > 65535) {
  console.error(`Invalid PORT value: ${port}`);
  process.exit(1);
}
const host = process.env.HOST || '0.0.0.0';

console.log('\n======================================================');
console.log('🚀 REASONS EDUCATION — PRODUCTION SYSTEM READY');
console.log('======================================================');
console.log(`🌐 Server & Frontend: http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
console.log(`🔒 Admin Dashboard:  http://${host === '0.0.0.0' ? 'localhost' : host}:${port}/reasons_portal/admin_1593`);
console.log(`❤️  Health Probe:     http://${host === '0.0.0.0' ? 'localhost' : host}:${port}/healthz`);
console.log(`⏱️  Environment:      ${process.env.NODE_ENV || 'production'}`);
console.log('======================================================\n');

// Start the production Next.js server
const nextCli = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
if (!fs.existsSync(nextCli)) {
  console.error('Next.js is not installed. Run npm ci before starting the application.');
  process.exit(1);
}

const child = spawn(process.execPath, [nextCli, 'start', '-H', host, '-p', String(portNumber)], {
  stdio: 'inherit',
  cwd: root,
  env: {
    ...process.env,
    PORT: String(portNumber),
    HOST: String(host),
    NODE_ENV: 'production',
  },
});

let stopping = false;
const handleSignal = (signal) => {
  if (stopping) return;
  stopping = true;
  console.log(`\nReceived ${signal}. Stopping production server...`);
  if (child.exitCode === null && !child.killed) child.kill(signal);
};

process.on('SIGINT', () => handleSignal('SIGINT'));
process.on('SIGTERM', () => handleSignal('SIGTERM'));
child.on('error', (error) => {
  console.error('Could not start Next.js:', error.message);
  process.exitCode = 1;
});
child.on('exit', (code, signal) => {
  if (signal && !stopping) {
    console.error(`Next.js exited after signal ${signal}.`);
    process.exitCode = 1;
  } else {
    process.exitCode = code ?? 1;
  }
});
