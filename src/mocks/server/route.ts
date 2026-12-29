import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type * as z from 'zod';
import { canUse, type AdminArea, type StaffMember } from '@/features/admin';
import type { ErrorBody } from '@/shared/api/errors';
import type { List } from '@/shared/api/list';
import { db, saveDb } from '../db/store';
import type { MockMember } from '../db/types';
import { takeForced } from '../force';
import { MockError } from './MockError';

export interface Call {
  /** A part of the path, for example `:id`. */
  param: (name: string) => string;
  query: (name: string) => string | undefined;
  header: (name: string) => string | undefined;
  /** Reads the JSON body and refuses it when it does not match. */
  body: <Schema extends z.ZodType>(schema: Schema) => Promise<z.output<Schema>>;
  form: () => Promise<FormData>;
}

interface RouteOptions {
  /** Staff only: the part of admin this belongs to. `any` is for every signed-in role. */
  staff?: AdminArea | 'any';
}

type Method = 'get' | 'post' | 'patch' | 'delete';
const newRequestId = () => `mock-${crypto.randomUUID().slice(0, 8)}`;

/**
 * One endpoint of the mock API. Return the answer, or nothing for an empty one.
 * Throw a MockError to answer with an error.
 */
export function route(
  method: Method,
  path: string,
  handle: (call: Call) => unknown,
  options: RouteOptions = {},
) {
  return http[method](`*/api/v1${path}`, async ({ request, params }) => {
    const requestId = newRequestId();
    try {
      await wait();
      if (options.staff) requireStaff(options.staff);
      const url = new URL(request.url);
      const result = await handle({
        param: (name) => String(params[name] ?? ''),
        query: (name) => url.searchParams.get(name) ?? undefined,
        header: (name) => request.headers.get(name) ?? undefined,
        body: async (schema) => check(schema, await request.json().catch(() => undefined)),
        form: () => request.formData(),
      });
      if (method !== 'get') saveDb();
      const headers = { 'X-Request-Id': requestId };
      return result === undefined
        ? new HttpResponse(null, { status: 204, headers })
        : HttpResponse.json(result as object, {
            status: method === 'post' ? 201 : 200,
            headers,
          });
    } catch (error) {
      return toErrorResponse(error, requestId);
    }
  });
}

/** 200 to 600 ms, as on a real connection. Tests do not wait. */
async function wait() {
  if (takeForced('slow')) await delay(5000);
  if (import.meta.env.MODE !== 'test') await delay(200 + Math.random() * 400);
  if (takeForced('fail')) throw new Error('Asked to fail by the development panel');
}

function toErrorResponse(error: unknown, requestId: string) {
  const known = error instanceof MockError;
  const body: ErrorBody = {
    error: {
      code: known ? error.code : 'SERVER_ERROR',
      message: error instanceof Error ? error.message : 'Unknown error',
      requestId,
      fieldErrors: known ? error.fieldErrors : {},
    },
  };
  return HttpResponse.json(body, {
    status: known ? error.status : 500,
    headers: { 'X-Request-Id': requestId },
  });
}

function check<Schema extends z.ZodType>(schema: Schema, value: unknown): z.output<Schema> {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fieldErrors = Object.fromEntries(
    result.error.issues.map((issue) => [issue.path.join('.'), issue.message]),
  );
  throw new MockError('VALIDATION_FAILED', 'Some fields are not right', fieldErrors);
}

function requireStaff(area: AdminArea | 'any'): StaffMember {
  const { staff, session } = db();
  const member = staff.find(({ id }) => id === session.staffId);
  if (!member) throw new MockError('NOT_SIGNED_IN', 'Sign in as staff');
  const allowed = member.status === 'active' && (area === 'any' || canUse(member.role, area));
  if (!allowed) throw new MockError('NOT_ALLOWED', 'Your role cannot do this');
  return member;
}

export const currentStaff = () => requireStaff('any');

export const currentMember = (): MockMember | undefined =>
  db().members.find(({ id }) => id === db().session.memberId);

export function requireMember(): MockMember {
  const member = currentMember();
  if (!member) throw new MockError('NOT_SIGNED_IN', 'Sign in first');
  return member;
}

export function found<Item>(item: Item | undefined, what: string): Item {
  if (item === undefined) throw new MockError('NOT_FOUND', `This ${what} does not exist`);
  return item;
}

export const byId = <Item extends { id: string }>(items: Item[], id: string, what: string): Item =>
  found(
    items.find((item) => item.id === id),
    what,
  );

/** One page of a list, in the shape every list endpoint uses. */
export function toList<Item>(items: Item[], page = '1', pageSize = 20): List<Item> {
  const number = Math.max(1, Number.parseInt(page, 10) || 1);
  return {
    items: items.slice((number - 1) * pageSize, number * pageSize),
    page: number,
    pageSize,
    total: items.length,
  };
}

/** A list that is always short enough for one page. */
export const toFullList = <Item>(items: Item[]): List<Item> =>
  toList(items, '1', Math.max(1, items.length));
