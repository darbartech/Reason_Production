import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const eslintCli = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
const result = spawnSync(
  process.execPath,
  [eslintCli, 'src', 'scripts', '--ext', '.js,.mjs,.ts,.tsx'],
  {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, ESLINT_USE_FLAT_CONFIG: 'true' },
  }
);

if (result.error) {
  console.error('Could not run ESLint:', result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
