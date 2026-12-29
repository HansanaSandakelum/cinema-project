import type { QueryClient } from '@tanstack/react-query';
import { bookingKeys } from '@/features/booking';
import type { Member } from '../model/schemas';

export const accountKeys = {
  all: ['account'] as const,
  me: ['account', 'me'] as const,
  /** What belongs to the member. It goes away when somebody else signs in, or nobody. */
  own: ['account', 'own'] as const,
  bookings: ['account', 'own', 'bookings'] as const,
  points: ['account', 'own', 'points'] as const,
};

/** After signing in or out. Nothing of the person before stays in memory. */
export function changeMember(client: QueryClient, member: Member | null) {
  client.removeQueries({ queryKey: accountKeys.own });
  client.removeQueries({ queryKey: bookingKeys.details() });
  client.setQueryData(accountKeys.me, member);
}
