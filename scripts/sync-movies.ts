/**
 * Loads real movies from TMDB into src/mocks/generated/movies.json.
 * Run it with `npm run movies:sync`. TMDB data may be kept for six months at most,
 * and is for non-commercial use only.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import * as z from 'zod';
import type { Movie } from '@/features/movies/model/schemas';
import { getDetails, listMovies, type ListName } from './tmdb/client';
import { mapMovie, withUniqueSlugs } from './tmdb/mapMovie';

const FOLDER = 'src/mocks/generated';
const CHOSEN = 'config/test-movies.json';
/** Sri Lanka first, then India, then everywhere. */
const REGIONS = ['LK', 'IN', ''];
const ENOUGH = 6;
const FEATURED = 3;
const today = new Date().toISOString().slice(0, 10);

const isUpcoming = (movie: Movie) => movie.releaseDate > today;

async function collect(
  token: string,
  list: ListName,
  wanted: number,
  taken: Set<string>,
): Promise<Movie[]> {
  const status = list === 'upcoming' ? 'coming_soon' : 'showing';
  const movies: Movie[] = [];
  for (const region of REGIONS) {
    if (movies.length >= Math.min(ENOUGH, wanted)) break;
    for (const { id } of await listMovies(token, list, region)) {
      if (movies.length === wanted) break;
      if (taken.has(`tmdb-${id}`)) continue;
      taken.add(`tmdb-${id}`);
      const movie = mapMovie(await getDetails(token, id), status);
      if (movie && (list === 'now_playing' || isUpcoming(movie))) movies.push(movie);
    }
  }
  return movies;
}

async function loadChosen(token: string, ids: number[]): Promise<Movie[]> {
  const movies: Movie[] = [];
  for (const id of ids) {
    const movie = mapMovie(await getDetails(token, id), 'showing');
    if (movie) movies.push({ ...movie, status: isUpcoming(movie) ? 'coming_soon' : 'showing' });
    else console.warn(`Skipped ${id}: it has no poster, length, genre, country or date.`);
  }
  return movies;
}

async function load(token: string): Promise<Movie[]> {
  const ids = z.array(z.int()).parse(JSON.parse(await readFile(CHOSEN, 'utf8')));
  if (ids.length > 0) return loadChosen(token, ids);
  const taken = new Set<string>();
  const showing = await collect(token, 'now_playing', 8, taken);
  return [...showing, ...(await collect(token, 'upcoming', 4, taken))];
}

async function main() {
  const token = process.env.TMDB_TOKEN;
  if (!token) {
    console.warn('TMDB_TOKEN is empty, so no movies were loaded. Add it to .env.local.');
    return;
  }
  const movies = withUniqueSlugs(await load(token)).map((movie, index) => ({
    ...movie,
    featured: index < FEATURED,
  }));
  const showing = movies.filter(({ status }) => status === 'showing').length;
  if (showing === 0) throw new Error('TMDB gave no movie that is showing now');
  await mkdir(FOLDER, { recursive: true });
  await writeFile(`${FOLDER}/movies.json`, `${JSON.stringify(movies, null, 2)}\n`);
  console.log(`Saved ${showing} movies now showing and ${movies.length - showing} coming soon.`);
}

try {
  await main();
} catch (error) {
  // Never a failed build: the site keeps its last movies, or the seven supplied ones.
  console.warn(`Movies were not loaded. ${error instanceof Error ? error.message : ''}`);
  console.warn('The site uses the last loaded movies, or the seven supplied ones.');
}
