/**
 * Tells eslint-plugin-boundaries where an "@/..." or relative import lives.
 * It replaces a resolver package, because this project has only one alias.
 */
const { existsSync, statSync } = require('node:fs');
const path = require('node:path');

const src = path.resolve(__dirname, '../src');
const endings = ['', '.ts', '.tsx', '.js', '.json', '/index.ts'];

exports.interfaceVersion = 2;
exports.resolve = (source, file) => {
  const clean = source.split('?')[0];
  let base;
  if (clean.startsWith('@/')) base = path.join(src, clean.slice(2));
  else if (clean.startsWith('.')) base = path.resolve(path.dirname(file), clean);
  else return { found: false };
  const match = endings.map((end) => base + end).find((p) => existsSync(p) && statSync(p).isFile());
  return match ? { found: true, path: match } : { found: false };
};
