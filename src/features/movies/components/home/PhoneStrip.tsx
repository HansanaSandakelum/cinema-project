import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { imageSrcSet } from '@/shared/lib/imageSources';
import { useFirstPoster } from '@/shared/ui/firstPoster';
import { rememberPoster, useOpeningPoster } from '@/shared/ui/openingPoster';
import { useSelectThenOpen } from '@/shared/ui/selectThenOpen';

interface PhoneStripProps {
  title: string;
  note: string;
  time: string;
  /** Seat status, read out when the note does not say it. */
  status: string;
  to: string;
  state?: unknown;
  /** Tells this poster apart from others of the same movie. */
  posterKey: string;
  posterUrl?: string | undefined;
  selected: boolean;
  onSelect: () => void;
  dimmed: boolean;
  /** How tall the strip is beside the others. A long movie gets a tall strip. */
  size: number;
  index: number;
}

/** One showing on a phone. The strips lie on top of each other and the selected one opens. */
export function PhoneStrip(props: PhoneStripProps) {
  const { title, note, status, time, to, posterUrl, selected, dimmed } = props;
  const [failed, setFailed] = useState(false);
  const selecting = useSelectThenOpen(selected, props.onSelect, () =>
    rememberPoster(props.posterKey),
  );
  const openingName = useOpeningPoster(to, props.posterKey);
  const { waits, onLoad } = useFirstPoster(selected);
  const style = {
    '--delay': `${props.index * 80}ms`,
    flex: `${selected ? 430 : props.size} 1 0%`,
    viewTransitionName: openingName,
  } as CSSProperties;
  const image = posterUrl && {
    src: posterUrl,
    srcSet: imageSrcSet(posterUrl, 'poster'),
    sizes: '100vw',
    width: 400,
    height: 600,
    fetchPriority: selected ? ('high' as const) : ('low' as const),
    alt: '',
    onLoad,
    onError: () => setFailed(true),
    className: 'absolute top-[38%] left-0 aspect-2/3 h-auto w-full -translate-y-[42%] object-cover',
  };
  return (
    <Link
      to={to}
      state={props.state}
      viewTransition
      aria-current={selected || undefined}
      {...selecting}
      style={style}
      className={cx(
        'animate-rise motion-delay relative isolate block min-h-14 overflow-hidden bg-raised -outline-offset-4 transition-[flex] duration-800 ease-out-soft',
        selected && 'min-h-60',
      )}
    >
      {image && !failed && !waits && (
        <>
          <img {...image} className={cx(image.className, 'unlit')} />
          <span className="absolute inset-0 bg-page/70" />
          <span data-lit={selected} className="motion-light absolute inset-0">
            <img {...image} />
            <span className="absolute inset-0 bg-linear-to-b from-page/0 from-30% to-page/92 to-85%" />
          </span>
        </>
      )}
      <span
        className={cx(
          'absolute bottom-2.5 left-4.5 leading-tight',
          selected ? 'right-52' : 'right-26',
        )}
      >
        <span className="line-clamp-2 font-semibold">{title}</span>
        <span className="sr-only">, </span>
        <span
          className={cx(
            'block truncate text-[0.9375rem]',
            selected ? 'text-action' : 'text-mist',
            selected && 'whitespace-normal',
          )}
        >
          {note}
        </span>
        <span className="sr-only">, {note !== status && `${status}, `}</span>
      </span>
      <span
        className={cx(
          'absolute right-4.5 bottom-2.5 origin-bottom-right text-[3.25rem] leading-[0.9] font-medium tracking-[-0.05em] whitespace-nowrap tabular-nums transition-transform duration-600 ease-out-soft',
          selected ? 'scale-100' : 'scale-[0.4]',
          dimmed && 'text-mist',
        )}
      >
        {time}
      </span>
    </Link>
  );
}
