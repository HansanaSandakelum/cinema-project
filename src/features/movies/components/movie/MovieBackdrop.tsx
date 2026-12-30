import { useState } from 'react';
import { imageSrcSet } from '@/shared/lib/imageSources';
import type { Movie } from '../../model/schemas';

const fade =
  'sm:[mask-image:linear-gradient(90deg,transparent_0%,black_26%,black_80%,transparent_100%)]';

/** The blurred picture behind the page, and the sharp poster that fades at its edges. */
export function MovieBackdrop({ movie }: { movie: Movie }) {
  const [failed, setFailed] = useState(false);
  const { posterUrl, backdropUrl } = movie;
  const behind = backdropUrl ?? posterUrl;
  return (
    <div aria-hidden="true" className="motion-sliver absolute inset-0 overflow-hidden">
      {behind && !failed && (
        <img
          src={behind}
          alt=""
          className="absolute -top-[10%] -left-[10%] h-[120%] w-[120%] max-w-none object-cover object-[50%_30%] opacity-62 blur-[46px] saturate-115 max-sm:hidden"
        />
      )}
      <span className="absolute inset-0 bg-linear-to-r from-page/92 via-page/60 via-55% to-page/10 max-lg:to-page/45 max-sm:hidden" />
      {posterUrl && !failed && (
        <img
          src={posterUrl}
          srcSet={imageSrcSet(posterUrl, 'poster')}
          sizes="(width >= 640px) 60vh, 100vw"
          alt=""
          width={400}
          height={600}
          fetchPriority="high"
          onError={() => setFailed(true)}
          style={{ viewTransitionName: 'open-poster' }}
          className={`motion-settle absolute top-0 right-0 aspect-2/3 h-auto w-full object-cover sm:right-[5vw] sm:h-full sm:w-auto ${fade}`}
        />
      )}
      <span className="absolute inset-0 bg-linear-to-r from-page/90 via-page/75 via-50% to-page/0 to-85% max-sm:hidden lg:hidden" />
      <span className="absolute inset-x-0 bottom-0 h-[46%] bg-linear-to-b from-page/0 to-page/94 to-82% max-sm:hidden" />
    </div>
  );
}
