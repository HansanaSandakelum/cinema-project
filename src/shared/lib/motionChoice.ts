import { useSyncExternalStore } from 'react';

/**
 * "system" follows the device setting (prefers-reduced-motion).
 * "on" and "off" are a choice the person made on this site, and win over the device.
 */
export const motionChoices = ['system', 'on', 'off'] as const;
export type MotionChoice = (typeof motionChoices)[number];

const KEY = 'motion';
const listeners = new Set<() => void>();
let current: MotionChoice = 'system';

function show(choice: MotionChoice) {
  if (choice === 'system') delete document.documentElement.dataset.motion;
  else document.documentElement.dataset.motion = choice;
}

/** Call once, before the first render. */
export function startMotionChoice() {
  const saved = localStorage.getItem(KEY);
  current = motionChoices.find((choice) => choice === saved) ?? 'system';
  show(current);
}

export function setMotionChoice(choice: MotionChoice) {
  current = choice;
  localStorage.setItem(KEY, choice);
  show(choice);
  listeners.forEach((listener) => listener());
}

export const useMotionChoice = (): MotionChoice =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
