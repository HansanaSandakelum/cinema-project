import { useQuery } from '@tanstack/react-query';
import { getOffers } from './offersApi';

export const offerKeys = { all: ['offers'] as const };

export function useOffers() {
  return useQuery({
    queryKey: offerKeys.all,
    queryFn: ({ signal }) => getOffers(signal),
    select: (list) => list.items,
  });
}
