import * as z from 'zod';
import { toCinemaDate } from '@/shared/lib/dates';
import type { Member, MemberUpdate } from './schemas';

/**
 * Email and birthday may stay empty. The API has no way to remove one that was saved before,
 * so emptying it is a mistake to correct.
 */
export const detailsSchema = ({ email, birthday }: Pick<Member, 'email' | 'birthday'>) => {
  const emailField = z.string().trim().pipe(z.email());
  const birthdayField = z.iso
    .date()
    .refine((date) => date >= '1900-01-01' && date < toCinemaDate(new Date()));
  return z.object({
    name: z.string().trim().min(1),
    email: email ? emailField : z.union([z.literal(''), emailField]),
    birthday: birthday ? birthdayField : z.union([z.literal(''), birthdayField]),
    notifyNewTickets: z.boolean(),
  });
};

export const toUpdate = ({
  email,
  birthday,
  ...rest
}: Pick<Member, 'name' | 'notifyNewTickets'> & {
  email: string;
  birthday: string;
}): MemberUpdate => ({
  ...rest,
  ...(email && { email }),
  ...(birthday && { birthday }),
});
