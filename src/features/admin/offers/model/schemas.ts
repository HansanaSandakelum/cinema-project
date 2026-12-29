import * as z from 'zod';
import { offerSchema } from '@/features/offers';

export const adminOfferSchema = offerSchema.extend({
  /** Worked out from the dates. */
  state: z.enum(['scheduled', 'live', 'ended']),
  timesUsed: z.int().min(0),
});
export const offerInputSchema = offerSchema.omit({ id: true });
export const offerUpdateSchema = offerInputSchema.partial();

export type AdminOffer = z.infer<typeof adminOfferSchema>;
export type OfferInput = z.infer<typeof offerInputSchema>;
export type OfferUpdate = z.infer<typeof offerUpdateSchema>;
