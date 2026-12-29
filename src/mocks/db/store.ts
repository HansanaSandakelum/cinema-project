import { toCinemaDate } from '@/shared/lib/dates';
import { createState, STATE_VERSION } from './seed';
import type { MockState } from './types';

/**
 * The mock database. It lives in memory and is copied to sessionStorage, because paying means
 * leaving the app for another page. Closing the tab forgets everything.
 */
const KEY = 'mock-db';

function load(): MockState | undefined {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as MockState | null;
    if (saved?.version === STATE_VERSION && saved.day === toCinemaDate(new Date())) return saved;
  } catch {
    // A damaged copy is the same as no copy.
  }
  return undefined;
}

let state: MockState | undefined;

export function db(): MockState {
  state ??= load() ?? createState();
  return state;
}

export function saveDb() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can be full, for example after a poster upload. Memory still works.
  }
}

export function resetDb() {
  state = createState();
  saveDb();
}

export const nextId = (prefix: string): string => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
