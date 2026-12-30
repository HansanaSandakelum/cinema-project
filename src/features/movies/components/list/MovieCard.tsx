import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { formatDayMonth, formatDuration, type CinemaDate } from '@/shared/lib/dates';
import { useFirstPoster } from '@/shared/ui/firstPoster';
import { Poster } from '@/shared/ui/Poster';
import { rememberPoster, useOpeningPoster } from '@/shared/ui/openingPoster';
import { useSelectThenOpen } from '@/shared/ui/selectThenOpen';
import type { CatalogueItem } from '../../model/catalogue';
import { titleLang } from '../../model/titleLang';
import type { Reminder } from '../useReminder';
import { BuyPanel } from './BuyPanel';
import { CardPanel } from './CardPanel';

interface MovieCardProps {
  item: CatalogueItem;
  today: CinemaDate;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  reminder: Reminder;
  index: number;
  /** How wide the card is. The default fits the grid of the movies page. */
  width?: string;
  /** What comes up over the poster: its days and times, or one button to buy a ticket. */
  panel?: 'times' | 'buy';
}

const gridWidth =
  'w-[calc((100cqw-0.8rem)/2)] min-[760px]:w-[calc((100cqw-2.55rem)/3)] min-[1000px]:w-[calc((100cqw-5.05rem)/5)]';

const FIRST_SCREEN = 5;

/**
 * A poster with its panel. Pointing at it, focusing it or the first tap brings the panel up. A click, Enter or a second tap opens the movie page.
 */
export function MovieCard(props: MovieCardProps) {
  const { item, today, open, onOpen, onClose, reminder, index, width = gridWidth } = props;
  const { panel = 'times' } = props;
  const { movie } = item;
  const { t } = useTranslation('movies');
  const to = `/movies/${movie.slug}`;
  const posterKey = `card ${movie.id}`;
  const remember = () => rememberPoster(posterKey);
  const openingName = useOpeningPoster(to, posterKey);
  // On the home page the cards stand further down, below the poster that matters there.
  const isFirst = panel === 'times' && index === 0;
  const { waits, onLoad } = useFirstPoster(isFirst);
  const { onMouseEnter, ...selecting } = useSelectThenOpen(open, onOpen, remember);

  const when =
    movie.status === 'coming_soon'
      ? formatDayMonth(movie.releaseDate)
      : movie.durationMin && formatDuration(movie.durationMin);
  const style = {
    '--delay': `${Math.min(index, 9) * 70}ms`,
    viewTransitionName: openingName,
  } as CSSProperties;

  return (
    <div
      className={width}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onClose}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
    >
      <div style={style} className="animate-rise motion-delay relative overflow-hidden bg-strip">
        <Link
          to={to}
          viewTransition
          aria-label={t('list.card', { title: movie.title })}
          aria-expanded={open}
          {...selecting}
          className="block -outline-offset-4"
        >
          <Poster
            title={movie.title}
            src={movie.posterUrl}
            alt=""
            eager={panel === 'times' && index < FIRST_SCREEN}
            first={isFirst}
            waits={waits}
            onLoad={onLoad}
            sizes="(width >= 1000px) 20vw, (width >= 760px) 33vw, 50vw"
            className={cx(
              'transition-transform duration-900 ease-out-soft',
              open ? 'scale-105' : 'scale-100',
            )}
          />
        </Link>
        {panel === 'buy' ? (
          <BuyPanel item={item} open={open} reminder={reminder} to={to} onOpen={remember} />
        ) : (
          <CardPanel
            item={item}
            today={today}
            open={open}
            reminder={reminder}
            to={to}
            onOpen={remember}
          />
        )}
      </div>
      <p className="mt-3 leading-[1.3] font-semibold">{movie.title}</p>
      {movie.originalTitle && (
        <p lang={titleLang(movie.language)} className="text-mist">
          {movie.originalTitle}
        </p>
      )}
      <p className="text-[0.9375rem] text-soft">
        {[when, movie.language].filter(Boolean).join(', ')}
      </p>
    </div>
  );
}
