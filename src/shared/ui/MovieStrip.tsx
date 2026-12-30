import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { imageSrcSet } from '@/shared/lib/imageSources';
import { useFirstPoster } from './firstPoster';
import { rememberPoster, useOpeningPoster } from './openingPoster';
import { useSelectThenOpen } from './selectThenOpen';

interface MovieStripProps {
  title: string;
  /** Language code of the title, when it is not English. */
  titleLang?: string;
  /** "7:15 pm", or a date for coming soon movies. */
  time: string;
  /** Read out for the whole strip: title, time and seat status. */
  name: string;
  to: string;
  /** Passed on to the page that opens. */
  state?: unknown;
  /** Tells this poster apart from others of the same movie. */
  posterKey: string;
  posterUrl?: string | undefined;
  selected: boolean;
  onSelect: () => void;
  /** Already started. */
  dimmed?: boolean;
  /** Called when the line above the selected strip is full. Without it there is no line. */
  onTimeUp?: (() => void) | undefined;
  /** Place in the row. It sets when the strip rises. */
  index?: number;
}

/** The row sets `--open` to the width of a whole poster at its height. */
const openWidth = 'var(--open, 40vw)';

/**
 * One showing on the home page. Pointing, focusing or tapping selects it.
 * Clicking a selected strip opens the movie page.
 */
export function MovieStrip(props: MovieStripProps) {
  const { title, titleLang, time, name, to, posterUrl, selected, onSelect, dimmed } = props;
  const [failed, setFailed] = useState(false);
  const selecting = useSelectThenOpen(selected, onSelect, () => rememberPoster(props.posterKey));
  const openingName = useOpeningPoster(to, props.posterKey);

  const { waits, onLoad } = useFirstPoster(selected);

  const image = posterUrl && !failed && !waits && (
    <PosterLayers src={posterUrl} lit={selected} onLoad={onLoad} onError={() => setFailed(true)} />
  );

  return (
    <div
      className="flex min-w-0 flex-col transition-[flex] duration-850 ease-out-soft"
      style={{ flex: selected ? `0 0 ${openWidth}` : '1 1 0%' }}
    >
      <span
        className={cx(
          'relative h-8.5 font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums transition-colors duration-400',
          selected ? 'text-action' : dimmed ? 'text-soft' : 'text-mist',
        )}
      >
        {time}
        {selected && props.onTimeUp && (
          <span
            aria-hidden="true"
            onAnimationEnd={props.onTimeUp}
            className="motion-fill absolute inset-x-0 bottom-1 h-0.5 bg-action"
          />
        )}
      </span>
      <Link
        to={to}
        viewTransition
        aria-label={name}
        aria-current={selected || undefined}
        state={props.state}
        {...selecting}
        style={
          {
            '--delay': `${(props.index ?? 0) * 90}ms`,
            viewTransitionName: openingName,
          } as CSSProperties
        }
        className={cx(
          'animate-rise motion-delay relative isolate block flex-1 overflow-hidden bg-raised -outline-offset-4',
          dimmed && 'opacity-55',
        )}
      >
        {image}
        <span
          aria-hidden="true"
          lang={titleLang}
          className={cx(
            'absolute bottom-5 left-[min(50%,3.25rem)] -translate-x-1/2 rotate-180 text-[1.5625rem] font-medium tracking-[-0.03em] whitespace-nowrap text-text transition-opacity duration-300 [text-orientation:sideways] [writing-mode:vertical-rl]',
            selected && image && 'opacity-0',
          )}
        >
          {title}
        </span>
      </Link>
    </div>
  );
}

interface PosterLayersProps {
  src: string;
  lit: boolean;
  onLoad: (() => void) | undefined;
  onError: () => void;
}

function PosterLayers({ src, lit, onLoad, onError }: PosterLayersProps) {
  const image = {
    src,
    srcSet: imageSrcSet(src, 'poster'),
    sizes: '40vw',
    width: 400,
    height: 600,
    fetchPriority: lit ? 'high' : 'low',
    alt: '',
    onLoad,
    onError,
    // As wide as an open strip, so that the picture does not change size while the strip opens.
    className:
      'absolute top-0 left-1/2 h-full w-[max(100%,var(--open,40vw))] max-w-none -translate-x-1/2 object-cover',
  } as const;
  return (
    <>
      <img {...image} className={cx(image.className, 'unlit')} />
      <span className="absolute inset-0 bg-linear-to-b from-page/0 from-30% to-page/90" />
      <span data-lit={lit} className="motion-light absolute inset-0">
        <img {...image} />
      </span>
    </>
  );
}
