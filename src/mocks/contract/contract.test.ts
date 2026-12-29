import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { startMockServer } from '@/test/mockServer';
import { groups, type Example } from './examples';
import intro from './intro.md?raw';

/*
 * Writes docs/api-contract.md from real answers of the mock API, and fails when the file is old.
 * After a wanted change, run `npm run docs:api`.
 */
startMockServer();
const saved: Record<string, string> = { seat1: '', seat2: '' };

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T04:30:00Z') });
});
afterAll(() => vi.useRealTimers());

/** Steady ids, so that the file only changes when the contract does. */
function steadyIds() {
  let count = 0;
  vi.spyOn(crypto, 'randomUUID').mockImplementation(() => {
    const id = (++count).toString(16).padStart(8, '0');
    return `${id}-0000-4000-8000-000000000000`;
  });
}

const fill = <Value>(value: Value): Value =>
  JSON.parse(
    JSON.stringify(value).replace(/\{(\w+)\}/g, (all, name: string) => saved[name] ?? all),
  ) as Value;
const pick = (value: unknown, path: string): unknown =>
  path.split('.').reduce<unknown>((part, key) => (part as Record<string, unknown>)[key], value);

/** One item is enough to show the shape of a list. */
function shorten(value: unknown): unknown {
  if (typeof value === 'string' && value.startsWith('data:')) return '/uploads/poster.png';
  if (Array.isArray(value)) {
    const isPlain = value.every((item) => typeof item !== 'object');
    return (isPlain ? value : value.slice(0, 1)).map(shorten);
  }
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shorten(item)]));
}
const json = (value: unknown) => `\`\`\`json\n${JSON.stringify(value, null, 2)}\n\`\`\``;

async function call(example: Example) {
  const path = fill(example.call ?? example.path);
  const headers = fill(example.headers ?? {});
  const body = example.body && fill(example.body);
  const form = new FormData();
  form.set('file', new File(['x'], 'poster.png', { type: 'image/png' }));
  const response = await fetch(new URL(`/api/v1${path}`, window.location.origin), {
    method: example.method,
    headers: { ...headers, ...(body && { 'Content-Type': 'application/json' }) },
    ...(example.upload ? { body: form } : body && { body: JSON.stringify(body) }),
  });
  const text = await response.text();
  expect(response.ok, `${example.method} ${path}: ${text}`).toBe(true);
  const answer: unknown = text ? JSON.parse(text) : undefined;
  for (const [name, field] of Object.entries(example.save ?? {})) {
    saved[name] = String(pick(answer, field));
  }
  if (example.path === '/showtimes/:id/seats') saveFreeSeats(answer);
  return { path, headers, body, answer, status: response.status };
}

function saveFreeSeats(map: unknown) {
  const { rows } = map as {
    rows: { seats: { id: string; status: string; accessible: boolean }[] }[];
  };
  const free = rows
    .flatMap((row) => row.seats)
    .filter((seat) => seat.status === 'free' && !seat.accessible);
  saved.seat1 = free.at(5)?.id ?? '';
  saved.seat2 = free.at(6)?.id ?? '';
}

function describe(example: Example, result: Awaited<ReturnType<typeof call>>): string {
  const headerLines = Object.entries(result.headers).map(([name, value]) => `${name}: ${value}`);
  const request = [`${example.method} /api/v1${result.path}`, ...headerLines].join('\n');
  return [
    `### ${example.method} ${example.path}`,
    example.note,
    ...(example.errors ? [`Errors: ${example.errors}.`] : []),
    `\`\`\`http\n${request}\n\`\`\``,
    ...(result.body ? [json(result.body)] : []),
    result.answer === undefined
      ? 'Returns nothing (204).'
      : `Answer (${result.status}):\n\n${json(shorten(result.answer))}`,
  ].join('\n\n');
}

test('docs/api-contract.md matches the mock API', async () => {
  steadyIds();
  const parts = [intro.trim()];
  for (const { title, examples } of groups) {
    parts.push(`## ${title}`);
    for (const example of examples) {
      const result = await call(example);
      if (!example.hidden) parts.push(describe(example, result));
    }
  }
  parts.push('In the examples, lists of objects are cut to one item.');
  await expect(`${parts.join('\n\n')}\n`).toMatchFileSnapshot('../../../docs/api-contract.md');
});
