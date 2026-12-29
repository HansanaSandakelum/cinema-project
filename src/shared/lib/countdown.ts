/** Whole seconds left, never below zero. */
export const secondsLeft = (until: string, now: number): number =>
  Math.max(0, Math.ceil((new Date(until).getTime() - now) / 1000));

/** "1:05" */
export const formatSeconds = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Moments that are read out. Reading every second would drown out everything else. */
const spoken = [120, 60, 30, 10, 0];
export const spokenSecond = (seconds: number): number | undefined =>
  spoken.filter((mark) => seconds <= mark).at(-1);
