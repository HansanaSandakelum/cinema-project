import { useQuery } from '@tanstack/react-query';
import { getHalls } from './hallApi';

export const hallKeys = { all: ['halls'] as const };

/** The one hall. A second hall would come in the same answer. */
export function useHall() {
  return useQuery({
    queryKey: hallKeys.all,
    queryFn: ({ signal }) => getHalls(signal),
    select: (list) => list.items[0],
  });
}
