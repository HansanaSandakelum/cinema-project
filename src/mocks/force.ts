import { useSyncExternalStore } from 'react';

/** What the development panel can make the next request do. */
export const forcedResults = ['none', 'slow', 'fail', 'seatTaken', 'expireHold'] as const;
export type ForcedResult = (typeof forcedResults)[number];

const listeners = new Set<() => void>();
let next: ForcedResult = 'none';

export function forceNext(result: ForcedResult) {
  next = result;
  listeners.forEach((listener) => listener());
}

/** True once, when this result was asked for. After that, requests are normal again. */
export function takeForced(result: ForcedResult): boolean {
  if (next !== result) return false;
  forceNext('none');
  return true;
}

export const useForced = (): ForcedResult =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => next,
  );
