/**
 * Starts Vitest. Editors on Windows can open a terminal in "d:\..." while Node reports
 * "D:\...". Vitest then loads itself twice and finds no tests, so the drive letter is fixed first.
 */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const manifest = createRequire(path.join(cwd, 'package.json')).resolve('vitest/package.json');
const vitest = path.join(path.dirname(manifest), 'vitest.mjs');
const { status } = spawnSync(process.execPath, [vitest, ...process.argv.slice(2)], {
  cwd,
  stdio: 'inherit',
});
process.exit(status ?? 1);
