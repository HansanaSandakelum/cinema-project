export const steps = ['seats', 'food', 'payment'] as const;
export type Step = (typeof steps)[number];

/** The step in an address such as /book/:showtimeId/food. */
export const stepOf = (pathname: string): Step =>
  steps.find((step) => pathname.replace(/\/$/, '').endsWith(`/${step}`)) ?? 'seats';
