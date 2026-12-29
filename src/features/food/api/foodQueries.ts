import { useQuery } from '@tanstack/react-query';
import { getFood } from './foodApi';

export const foodKeys = { list: ['food'] as const };

/** Everything the counter sells. Sold-out items are in the list with `available: false`. */
export const useFood = () =>
  useQuery({
    queryKey: foodKeys.list,
    queryFn: ({ signal }) => getFood(signal),
    select: (list) => list.items,
    staleTime: 0,
  });
