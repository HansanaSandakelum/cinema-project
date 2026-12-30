import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { imageSrcSet } from '@/shared/lib/imageSources';

interface PosterProps {
  title: string;
  src?: string | undefined;
  /** False shows the poster in grey. Changing it to true wipes the colour in. */
  lit?: boolean;
  /** The first posters on a screen load at once. The rest wait until they are near. */
  eager?: boolean;
  /** The largest picture of the first screen. It is downloaded before the others. */
  first?: boolean;
  /** Keeps the frame empty for now. See firstPoster.ts. */
  waits?: boolean;
  onLoad?: (() => void) | undefined;
  sizes?: string;
  /** Empty when the title stands beside the poster, so it is not read twice. */
  alt?: string;
  className?: string;
}

/** A movie poster in a 2:3 frame. It never stretches, and shows the title if it cannot load. */
export function Poster({
  title,
  src,
  lit = true,
  eager = false,
  first = false,
  waits = false,
  onLoad,
  sizes = '(width >= 1000px) 20vw, (width >= 760px) 33vw, 50vw',
  alt,
  className,
}: PosterProps) {
  const { t } = useTranslation();
  const [failedSrc, setFailedSrc] = useState<string>();
  const frame = cx('relative isolate aspect-2/3 w-full overflow-hidden bg-strip', className);

  if (waits) return <div className={frame} />;
  if (!src || failedSrc === src) {
    return (
      <div
        className={cx(frame, 'flex items-end p-4')}
        {...(alt !== '' && { role: 'img', 'aria-label': alt ?? t('posterAlt', { title }) })}
      >
        <span aria-hidden="true" className="text-section leading-tight font-medium text-mist">
          {title}
        </span>
      </div>
    );
  }

  const image = {
    src,
    srcSet: imageSrcSet(src, 'poster'),
    sizes,
    width: 400,
    height: 600,
    loading: eager ? 'eager' : 'lazy',
    fetchPriority: first ? 'high' : 'low',
    decoding: 'async',
    onLoad,
    onError: () => setFailedSrc(src),
  } as const;

  return (
    <div className={frame}>
      <img {...image} alt="" className="unlit absolute inset-0 size-full object-cover" />
      <img
        {...image}
        alt={alt ?? t('posterAlt', { title })}
        data-lit={lit}
        className="motion-light absolute inset-0 size-full object-cover"
      />
    </div>
  );
}
