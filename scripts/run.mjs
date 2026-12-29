/** Runs a TypeScript file in Node through Vite, so that "@/..." imports work as in the app. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const src = fileURLToPath(new URL('../src', import.meta.url));
await runnerImport(path.resolve(process.argv[2]), {
  configFile: false,
  logLevel: 'error',
  resolve: { alias: { '@': src } },
});
