import { useSyncExternalStore } from 'react';

/** The others never wait longer than this, for example when the first poster is missing. */
const LONGEST_WAIT = 2000;

const listeners = new Set<() => void>();
let arrived = false;
let timer: number | undefined;

function finish() {
  if (arrived) return;
  arrived = true;
  window.clearTimeout(timer);
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!arrived) timer ??= window.setTimeout(finish, LONGEST_WAIT);
  return () => listeners.delete(listener);
}

/**
 * On a slow connection, posters that load together all appear late. So the main poster of the first
 * screen comes alone, and the rest follow at once. After that, no poster waits until the next visit.
 */
export function useFirstPoster(isFirst: boolean) {
  const canStart = useSyncExternalStore(subscribe, () => arrived);
  return { waits: !isFirst && !canStart, onLoad: isFirst ? finish : undefined };
}
