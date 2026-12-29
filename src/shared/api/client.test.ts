import * as z from 'zod';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { apiRequest } from './client';
import { ApiError } from './errors';
import { shouldRetry } from './queryClient';

const schema = z.object({ id: z.string() });
const answer = (body: BodyInit | null, init?: ResponseInit) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body, init));
const failure = (promise: Promise<unknown>) =>
  promise.then(
    () => expect.unreachable('the request should fail'),
    (error: unknown) => error as ApiError,
  );

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

test('returns checked data, sends cookies and skips empty query values', async () => {
  const fetchSpy = answer('{"id":"a"}');
  await expect(
    apiRequest('/movies', { schema, query: { q: 'king', status: undefined, genre: '' } }),
  ).resolves.toEqual({ id: 'a' });
  const [url, init] = fetchSpy.mock.calls[0]!;
  expect(String(url)).toMatch(/\/api\/v1\/movies\?q=king$/);
  expect(init?.credentials).toBe('include');
});

test('turns an API error into an ApiError with its request number and field errors', async () => {
  answer(
    JSON.stringify({
      error: {
        code: 'VALIDATION_FAILED',
        message: 'No',
        requestId: 'r1',
        fieldErrors: { mobile: 'Enter all 10 digits' },
      },
    }),
    { status: 422 },
  );
  const error = await failure(apiRequest('/auth/code', { schema, method: 'POST', body: {} }));
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({
    status: 422,
    code: 'VALIDATION_FAILED',
    requestId: 'r1',
    fieldErrors: { mobile: 'Enter all 10 digits' },
  });
});

test('an answer that breaks the contract is an error, not bad data', async () => {
  answer('{"id":5}', { headers: { 'X-Request-Id': 'r2' } });
  const error = await failure(apiRequest('/x', { schema }));
  expect(error).toMatchObject({ code: 'BAD_RESPONSE', requestId: 'r2' });
});

test('handles a server that is down and an error page that is not JSON', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
  expect(await failure(apiRequest('/x', { schema }))).toMatchObject({ code: 'NETWORK', status: 0 });
  answer('<h1>Bad gateway</h1>', { status: 502 });
  expect(await failure(apiRequest('/x', { schema }))).toMatchObject({
    code: 'UNKNOWN',
    status: 502,
  });
});

test('tries again only when that can help', () => {
  const error = (status: number, code: ApiError['code']) =>
    new ApiError({ status, code, message: '' });
  expect(shouldRetry(0, error(0, 'NETWORK'))).toBe(true);
  expect(shouldRetry(0, error(503, 'UNKNOWN'))).toBe(true);
  expect(shouldRetry(2, error(503, 'UNKNOWN'))).toBe(false);
  expect(shouldRetry(0, error(409, 'SEAT_TAKEN'))).toBe(false);
});
