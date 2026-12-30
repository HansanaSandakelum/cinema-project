import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';

interface QueryOptions {
  enabled?: boolean;
  refetchInterval?: number;
  staleTime?: number;
  /**
   * Keeps the old answer on screen while the next one loads. For lists with filters only: an
   * open booking must never show the details of the one before.
   */
  keepOld?: boolean;
}

/** Reads something for a staff page. */
export const useAdminQuery = <Data>(
  key: QueryKey,
  load: (signal: AbortSignal) => Promise<Data>,
  { keepOld = false, ...options }: QueryOptions = {},
) =>
  useQuery({
    queryKey: ['admin', ...key],
    queryFn: ({ signal }) => load(signal),
    ...(keepOld && { placeholderData: keepPreviousData }),
    ...options,
  });

/**
 * Changes something. A change by staff can touch any page, also the public ones, so everything
 * that was loaded before counts as old. What is on screen loads again at once.
 */
export function useAdminMutation<Input, Data>(send: (input: Input) => Promise<Data>) {
  const client = useQueryClient();
  return useMutation({ mutationFn: send, onSuccess: () => client.invalidateQueries() });
}
