import type * as z from 'zod';
import { env } from '@/config/env';
import { createLogger } from '@/shared/lib/logger';
import { ApiError, errorBodySchema, toErrorCode } from './errors';

const log = createLogger('api');

type QueryValue = string | number | boolean | undefined;

interface RequestOptions<Schema extends z.ZodType> {
  /** Checks the answer. Use `z.undefined()` for an endpoint that returns nothing. */
  schema: Schema;
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  query?: Record<string, QueryValue>;
  /** Sent as JSON. A FormData body is sent as it is. */
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal | undefined;
}

function buildUrl(path: string, query: Record<string, QueryValue> = {}): URL {
  const url = new URL(`/api/v1${path}`, env.apiUrl || window.location.origin);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }
  return url;
}

async function send(path: string, options: RequestOptions<z.ZodType>): Promise<Response> {
  const { method = 'GET', query, body, headers, signal } = options;
  const isForm = body instanceof FormData;
  try {
    return await fetch(buildUrl(path, query), {
      method,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      ...(body !== undefined && { body: isForm ? body : JSON.stringify(body) }),
      ...(signal && { signal }),
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new ApiError({ status: 0, code: 'NETWORK', message: 'No connection', cause });
  }
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function toApiError(response: Response, body: unknown): ApiError {
  const parsed = errorBodySchema.safeParse(body);
  if (parsed.success) {
    const { code, ...rest } = parsed.data.error;
    return new ApiError({ ...rest, status: response.status, code: toErrorCode(code) });
  }
  return new ApiError({
    status: response.status,
    code: 'UNKNOWN',
    message: `Request failed with status ${response.status}`,
    requestId: response.headers.get('X-Request-Id') ?? undefined,
  });
}

/** The one door to the server. Only files in an `api/` folder may call it. */
export async function apiRequest<Schema extends z.ZodType>(
  path: string,
  options: RequestOptions<Schema>,
): Promise<z.output<Schema>> {
  const method = options.method ?? 'GET';
  const response = await send(path, options);
  const body = await readBody(response);

  if (!response.ok) {
    const error = toApiError(response, body);
    log.warn(`${method} failed`, { status: error.status, code: error.code, id: error.requestId });
    throw error;
  }

  const result = options.schema.safeParse(body);
  if (!result.success) {
    const requestId = response.headers.get('X-Request-Id') ?? undefined;
    // Only field names are logged, because values can hold personal details.
    log.error(`${method} answer does not match the contract`, {
      requestId,
      fields: result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.code}`),
    });
    throw new ApiError({
      status: response.status,
      code: 'BAD_RESPONSE',
      message: 'The answer does not match the contract',
      requestId,
      cause: result.error,
    });
  }
  log.debug(`${method} ${path.split('?')[0]} ${response.status}`);
  return result.data;
}
