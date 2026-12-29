import { rupees, type Money } from '@/shared/lib/money';

/** 3 points for every whole Rs 100. For display only: the server decides the real number. */
export const pointsForSpend = (spent: Money): number => Math.floor(spent.amount / 10_000) * 3;

/** 1 point is worth Rs 1. */
export const valueOfPoints = (points: number): Money => rupees(points);
