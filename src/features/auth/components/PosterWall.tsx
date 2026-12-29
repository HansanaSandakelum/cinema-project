import type { CSSProperties } from 'react';
import { useMovies } from '@/features/movies';
import { imageSrcSet } from '@/shared/lib/imageSources';

const COLUMNS = 7;

/** Grey posters behind the form. Decoration, so without movies it is simply not there. */
export function PosterWall() {
  const { data: movies = [] } = useMovies();
  const posters = movies.flatMap(({ id, posterUrl }) => (posterUrl ? [{ id, posterUrl }] : []));
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 max-md:hidden">
      <div className="flex h-full gap-2.5 opacity-42 grayscale">
        {posters.slice(0, COLUMNS).map(({ id, posterUrl }, index) => (
          <img
            key={id}
            src={posterUrl}
            srcSet={imageSrcSet(posterUrl, 'poster')}
            sizes="45vh"
            alt=""
            className="animate-rise motion-delay h-full min-w-0 flex-[1_1_0%] object-cover"
            style={{ '--delay': `${index * 70}ms` } as CSSProperties}
          />
        ))}
      </div>
      <span className="absolute inset-0 bg-linear-to-b from-page/45 to-page/88 to-70%" />
    </div>
  );
}
