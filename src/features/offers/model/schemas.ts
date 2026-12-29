import * as z from 'zod';

export const offerSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  description: z.string(),
  /** What people get, "A free popcorn". */
  valueLabel: z.string(),
  howItApplies: z.string(),
  startsAt: z.iso.datetime().optional(),
  endsAt: z.iso.datetime().optional(),
  membersOnly: z.boolean(),
});
export type Offer = z.infer<typeof offerSchema>;
