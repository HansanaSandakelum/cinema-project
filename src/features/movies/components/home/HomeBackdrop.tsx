import { cx } from '@/shared/lib/cx';
import { imageSrcSet } from '@/shared/lib/imageSources';
import type { Movie } from '../../model/schemas';

interface HomeBackdropProps {
  movie: Movie;
  from: Movie | undefined;
  forward: boolean;
}

/** The light of the open poster behind the whole screen. A new one wipes in over the old one. */
export function HomeBackdrop({ movie, from, forward }: HomeBackdropProps) {
  const changes = from !== undefined && from.id !== movie.id;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-(--top) bottom-0 -z-1 overflow-clip"
    >
      {(changes ? [from, movie] : [movie]).map((one) => (
        <div
          key={one.id}
          className={cx(
            'absolute inset-0 overflow-clip bg-page',
            changes && one === movie && (forward ? 'motion-wipe-next' : 'motion-wipe-previous'),
          )}
        >
          {one.posterUrl && (
            <img
              src={one.posterUrl}
              srcSet={imageSrcSet(one.posterUrl, 'poster')}
              sizes="342px"
              alt=""
              className="absolute -top-[10%] -left-[10%] h-[120%] w-[120%] max-w-none object-cover object-[50%_30%] opacity-62 blur-[46px] saturate-115"
            />
          )}
        </div>
      ))}
      <span className="absolute inset-0 bg-linear-to-r from-page/92 via-page/75 to-page/30 max-lg:to-page/75" />
      <span className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-page/0 to-page" />
    </div>
  );
}
