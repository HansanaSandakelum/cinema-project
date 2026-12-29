import { setTimeout as sleep } from 'node:timers/promises';
import type * as z from 'zod';
import { tmdbDetailsSchema, tmdbListSchema, type TmdbDetails } from './schemas';

const API = 'https://api.themoviedb.org/3';
const TRIES = 3;

async function get<Schema extends z.ZodType>(
  token: string,
  path: string,
  query: Record<string, string>,
  schema: Schema,
): Promise<z.output<Schema>> {
  const url = `${API}${path}?${new URLSearchParams(query).toString()}`;
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) return schema.parse(await response.json());
    if (response.status !== 429 || attempt === TRIES) {
      throw new Error(`TMDB answered ${response.status} for ${path}`);
    }
    await sleep(1000 * (Number(response.headers.get('Retry-After')) || attempt * 2));
  }
}

export type ListName = 'now_playing' | 'upcoming';

/** Ids from the first two pages of a list. An empty region means the whole world. */
export async function listMovies(token: string, list: ListName, region: string) {
  const pages = await Promise.all(
    ['1', '2'].map((page) =>
      get(token, `/movie/${list}`, { page, ...(region && { region }) }, tmdbListSchema),
    ),
  );
  return pages.flatMap(({ results }) => results).filter((item) => !item.adult && item.poster_path);
}

export const getDetails = (token: string, id: number): Promise<TmdbDetails> =>
  get(
    token,
    `/movie/${id}`,
    { append_to_response: 'credits,videos,release_dates' },
    tmdbDetailsSchema,
  );
