import * as z from 'zod';
import { wholeNumberInput } from '../../common/inputs';

export const directionSchema = z.enum(['add', 'take']);

/** Taking away more than the member has is stopped here, and again by the server. */
export const pointsFormSchema = (balance: number) =>
  z
    .object({
      direction: directionSchema,
      change: wholeNumberInput(1).pipe(z.int()),
      reason: z.string().trim().min(1),
    })
    .refine(({ direction, change }) => direction === 'add' || change <= balance, {
      path: ['change'],
      error: 'balance',
    });
export type PointsOutput = z.output<ReturnType<typeof pointsFormSchema>>;

export const signedChange = ({ direction, change }: PointsOutput): number =>
  direction === 'add' ? change : -change;
