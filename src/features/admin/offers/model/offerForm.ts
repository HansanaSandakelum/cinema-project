import * as z from 'zod';
import { fromCinemaTime, toCinemaDate } from '@/shared/lib/dates';
import type { AdminOffer, OfferInput } from './schemas';

/** A date that may stay empty, unless it was saved before. The API cannot take one away. */
const optionalDate = (before?: string) =>
  before ? z.iso.date() : z.union([z.literal(''), z.iso.date()]);

export const offerFormSchema = (before?: AdminOffer) =>
  z
    .object({
      title: z.string().trim().min(1),
      valueLabel: z.string().trim().min(1),
      description: z.string().trim(),
      howItApplies: z.string().trim().min(1),
      startsAt: optionalDate(before?.startsAt),
      endsAt: optionalDate(before?.endsAt),
      membersOnly: z.boolean(),
    })
    .refine(({ startsAt, endsAt }) => !startsAt || !endsAt || endsAt >= startsAt, {
      path: ['endsAt'],
    });
export type OfferValues = z.input<ReturnType<typeof offerFormSchema>>;

export const offerValues = (offer?: AdminOffer): OfferValues => ({
  title: offer?.title ?? '',
  valueLabel: offer?.valueLabel ?? '',
  description: offer?.description ?? '',
  howItApplies: offer?.howItApplies ?? '',
  startsAt: offer?.startsAt ? toCinemaDate(offer.startsAt) : '',
  endsAt: offer?.endsAt ? toCinemaDate(offer.endsAt) : '',
  membersOnly: offer?.membersOnly ?? false,
});

/**
 * An offer starts at midnight and runs through its last day. A day that did not change keeps its
 * exact moment, so that saving other fields never reopens an offer that was ended today.
 */
export function toOfferInput(
  { startsAt, endsAt, ...rest }: z.output<ReturnType<typeof offerFormSchema>>,
  before?: AdminOffer,
): OfferInput {
  const moment = (day: string, old: string | undefined, minutes: number) => {
    if (!day) return undefined;
    return old && toCinemaDate(old) === day ? old : fromCinemaTime(day, minutes);
  };
  return {
    ...rest,
    startsAt: moment(startsAt, before?.startsAt, 0),
    endsAt: moment(endsAt, before?.endsAt, 23 * 60 + 59),
  };
}
