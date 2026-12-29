import { movieSchema, type Movie } from '@/features/movies/model/schemas';
import { slugify } from '@/shared/lib/slugify';
import type { TmdbDetails } from './schemas';

const IMAGES = 'https://image.tmdb.org/t/p';
const CAST_SIZE = 6;
const languages = new Intl.DisplayNames('en', { type: 'language' });

function trailerOf({ results }: TmdbDetails['videos']): string | undefined {
  const trailers = results.filter(({ site, type }) => site === 'YouTube' && type === 'Trailer');
  const best = trailers.find(({ official }) => official) ?? trailers[0];
  return best && `https://www.youtube.com/watch?v=${encodeURIComponent(best.key)}`;
}

/** What Sri Lanka says about the movie. Ratings from other countries mean nothing here. */
function inSriLanka({ results }: TmdbDetails['release_dates']) {
  const releases = results.find(({ iso_3166_1 }) => iso_3166_1 === 'LK')?.release_dates ?? [];
  return {
    rating: releases.find(({ certification }) => certification)?.certification,
    date: releases.map(({ release_date }) => release_date.slice(0, 10)).sort()[0],
  };
}

/**
 * Turns a TMDB movie into our own shape. Unknown facts are left out, never invented.
 * Returns undefined when it cannot be used: adult, or without a poster, length or genre.
 */
export function mapMovie(movie: TmdbDetails, status: 'showing' | 'coming_soon'): Movie | undefined {
  const originCountry = movie.origin_country.includes('LK') ? 'LK' : movie.origin_country[0];
  if (movie.adult || !movie.poster_path || !movie.runtime || !originCountry) return undefined;

  const local = inSriLanka(movie.release_dates);
  const directors = movie.credits.crew.filter(({ job }) => job === 'Director');
  const director = directors.map(({ name }) => name).join(', ');
  const trailerUrl = trailerOf(movie.videos);

  const result = movieSchema.safeParse({
    id: `tmdb-${movie.id}`,
    slug: slugify(movie.title) || `movie-${movie.id}`,
    title: movie.title,
    ...(movie.original_title !== movie.title && { originalTitle: movie.original_title }),
    synopsis: movie.overview ?? '',
    genres: movie.genres.map(({ name }) => name),
    language: languages.of(movie.original_language) ?? movie.original_language,
    subtitles: [],
    durationMin: movie.runtime,
    ...(local.rating && { ageRating: local.rating }),
    releaseDate: local.date ?? movie.release_date,
    originCountry,
    status,
    posterUrl: `${IMAGES}/w500${movie.poster_path}`,
    ...(movie.backdrop_path && { backdropUrl: `${IMAGES}/w1280${movie.backdrop_path}` }),
    ...(trailerUrl && { trailerUrl }),
    cast: [...movie.credits.cast]
      .sort((a, b) => a.order - b.order)
      .slice(0, CAST_SIZE)
      .map(({ name, character }) => ({ name, role: character ?? '' })),
    ...(director && { director }),
    featured: false,
  });
  return result.success ? result.data : undefined;
}

/** Two movies can share a title. Their addresses may not be the same. */
export function withUniqueSlugs(movies: Movie[]): Movie[] {
  const used = new Set<string>();
  return movies.map((movie) => {
    const slug = used.has(movie.slug)
      ? `${movie.slug}-${movie.id.replace('tmdb-', '')}`
      : movie.slug;
    used.add(slug);
    return { ...movie, slug };
  });
}
