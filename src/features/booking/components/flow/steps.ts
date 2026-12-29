export const steps = ['time', 'seats', 'food', 'payment'] as const;
export type Step = (typeof steps)[number];

/** The step in an address such as /book/:showtimeId/food. */
export const stepOf = (pathname: string): Step =>
  steps.find((step) => pathname.replace(/\/$/, '').endsWith(`/${step}`)) ?? 'seats';

interface StepLink {
  to: string;
  state?: ChangingTime;
}

/** Tells the times page which booking is moving to another time. */
export interface ChangingTime {
  changing: string;
}

/** Where each step is. The movie can still be on its way, and then its times have no link yet. */
export const stepLinks = (
  showtimeId: string,
  slug: string | undefined,
): Partial<Record<Step, StepLink>> => ({
  ...(slug && { time: { to: `/movies/${slug}/tickets`, state: { changing: showtimeId } } }),
  seats: { to: `/book/${showtimeId}/seats` },
  food: { to: `/book/${showtimeId}/food` },
  payment: { to: `/book/${showtimeId}/payment` },
});
