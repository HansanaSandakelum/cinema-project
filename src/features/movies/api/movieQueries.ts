import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import type { Movie, ReminderInput } from '../model/schemas';
import { createReminder, getMovie, getMovies } from './moviesApi';

export const movieKeys = {
  all: ['movies'] as const,
  list: () => [...movieKeys.all, 'list'] as const,
  detail: (slug: string) => [...movieKeys.all, 'detail', slug] as const,
  reminders: () => [...movieKeys.all, 'reminders'] as const,
};

const listQuery = queryOptions({
  queryKey: movieKeys.list(),
  queryFn: ({ signal }) => getMovies({}, signal),
});

/** Every movie that is showing or coming soon. The browse pages share this one answer. */
export const useMovies = () => useQuery({ ...listQuery, select: (list) => list.items });

/** Asks for the movies while the code of the page is still loading. */
export const prefetchMovies = (client: QueryClient) => client.prefetchQuery(listQuery);

/** Shows what the list already knows about the movie while the full answer is on its way. */
export function useMovie(slug: string) {
  const client = useQueryClient();
  return useQuery<Movie>({
    queryKey: movieKeys.detail(slug),
    queryFn: ({ signal }) => getMovie(slug, signal),
    placeholderData: () =>
      client
        .getQueryData<Awaited<ReturnType<typeof getMovies>>>(movieKeys.list())
        ?.items.find((movie) => movie.slug === slug),
  });
}

/** Movies this visitor asked about since the page was opened. The API has no list of them. */
export function useReminders(): string[] {
  const { data } = useQuery<string[]>({
    queryKey: movieKeys.reminders(),
    queryFn: () => [],
    initialData: [],
    enabled: false,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  return data;
}

export function useCreateReminder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ReminderInput) => createReminder(input),
    onSuccess: (_, { movieId }) =>
      client.setQueryData<string[]>(movieKeys.reminders(), (ids = []) => [...ids, movieId]),
  });
}
