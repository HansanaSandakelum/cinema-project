import { useState } from 'react';
import type { Movie } from '@/features/movies';
import { cx } from '@/shared/lib/cx';
import { imageSrcSet } from '@/shared/lib/imageSources';

interface NextVisitPosterProps {
  movie: Movie;
  /** Phones show it only above the ticket. */
  phone: boolean;
}

/** The poster of the next visit, fading into the page. Decoration: the title stands beside it. */
export function NextVisitPoster({ movie, phone }: NextVisitPosterProps) {
  const [failed, setFailed] = useState(false);
  if (!movie.posterUrl || failed) return null;
  return (
    <div
      aria-hidden="true"
      className={cx(
        'motion-sliver absolute inset-x-0 top-0 -z-10 overflow-hidden max-md:h-105 md:bottom-0',
        !phone && 'max-md:hidden',
      )}
    >
      <img
        src={movie.posterUrl}
        srcSet={imageSrcSet(movie.posterUrl, 'poster')}
        sizes="(width < 48rem) 100vw, 60vh"
        alt=""
        onError={() => setFailed(true)}
        className="motion-settle absolute inset-0 size-full object-cover object-[50%_35%] md:right-auto md:aspect-2/3 md:w-auto md:max-w-[46vw] md:object-center md:[mask-image:linear-gradient(90deg,black_50%,transparent)]"
      />
      <span className="absolute bottom-0 left-0 h-3/5 w-full bg-linear-to-b from-page/0 to-page/95 to-80% md:w-3/5" />
    </div>
  );
}
