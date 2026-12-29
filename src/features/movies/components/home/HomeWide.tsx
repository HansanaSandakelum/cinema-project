import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import type { CinemaDate } from '@/shared/lib/dates';
import { useInView } from '@/shared/lib/useInView';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { DayTiles } from '@/shared/ui/DayTiles';
import { MovieStrip } from '@/shared/ui/MovieStrip';
import { rememberPoster } from '@/shared/ui/openingPoster';
import { WordTabs } from '@/shared/ui/WordTabs';
import type { Slot } from '../../model/homeDays';
import { titleLang } from '../../model/titleLang';
import { movieFacts } from '../useMovieFacts';
import type { Reminder } from '../useReminder';
import { HomeBackdrop } from './HomeBackdrop';
import { HomeEmpty } from './HomeEmpty';
import { SlideButtons } from './SlideButtons';
import { homeKinds, type Home } from './useHome';
import { useTurn } from './useTurn';

/** A whole poster at the height of the row: the screen, less the bars, padding and times. */
export const openStrip = {
  '--open': 'min((max(100dvh, 42.5rem) - var(--top) - 5.875rem) * 0.6667, 40vw)',
} as CSSProperties;

export const homeFrame =
  'side-padding flex flex-col gap-10 pt-6 pb-9 lg:min-h-[calc(max(100dvh,42.5rem)-var(--top))] lg:flex-row lg:gap-12';
export const homeLeft = 'flex min-w-0 flex-col justify-between gap-8 lg:w-[31vw] lg:shrink-0';
export const homeRight = 'flex h-[62vh] min-h-105 min-w-0 gap-2.5 lg:h-auto lg:flex-1';

interface HomeWideProps {
  home: Home;
  today: CinemaDate;
  reminder: Reminder;
}

/** The showings of a day. They change by themselves, and wait for a pointer or the keyboard. */
export function HomeWide({ home, today, reminder }: HomeWideProps) {
  const { t } = useTranslation('movies');
  const { current, slots } = home;
  const [playing, setPlaying] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box);
  const { from, forward } = useTurn(slots, current);
  const hasMore = slots.length > 1;
  return (
    <div
      ref={box}
      data-still={!playing || !inView || reminder.isAsking}
      className={cx('motion-slides relative isolate', homeFrame)}
    >
      {current && <HomeBackdrop movie={current.movie} from={from?.movie} forward={forward} />}
      <div className={homeLeft}>
        <div>
          <DayTiles
            label={t('home.days')}
            days={home.days}
            value={home.day}
            onChange={home.setDay}
          />
          <div className="mt-3.5 pl-1">
            <WordTabs
              label={t('home.kinds')}
              options={homeKinds.map((kind) => ({ value: kind, label: t(`home.${kind}`) }))}
              value={home.kind}
              onChange={home.setKind}
            />
          </div>
        </div>
        {current ? (
          <CurrentMovie
            slot={current}
            home={home}
            reminder={reminder}
            slide={forward ? 'motion-slide-next' : 'motion-slide-previous'}
          >
            {hasMore && (
              <SlideButtons playing={playing} onPlaying={setPlaying} onMove={home.move} />
            )}
          </CurrentMovie>
        ) : (
          <HomeEmpty home={home} today={today} />
        )}
      </div>
      {home.slots.length > 0 && (
        <div
          role="group"
          data-hold
          aria-label={t('home.strips')}
          style={openStrip}
          className={homeRight}
          key={`${home.day}${home.kind}`}
        >
          {home.slots.map((slot, index) => {
            const { time, status, to, started } = home.describe(slot);
            return (
              <MovieStrip
                key={slot.id}
                title={slot.movie.title}
                time={time}
                name={`${slot.movie.title}, ${time}, ${status}`}
                to={to}
                state={{ showtimeId: slot.showing?.id }}
                posterKey={slot.id}
                posterUrl={slot.movie.posterUrl}
                selected={slot.id === current?.id}
                onSelect={() => home.select(slot.id)}
                dimmed={started}
                onTimeUp={hasMore ? () => home.move(1, true) : undefined}
                index={index}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

interface CurrentMovieProps {
  slot: Slot;
  home: Home;
  reminder: Reminder;
  /** The movement of the words when another showing opens. */
  slide: string;
  children: ReactNode;
}

function CurrentMovie({ slot, home, reminder, slide, children }: CurrentMovieProps) {
  const { t } = useTranslation('movies');
  const { movie, showing } = slot;
  const { price, book, to } = home.describe(slot);
  return (
    <div>
      <div className="-mb-[0.14em] overflow-hidden pb-[0.14em] text-title">
        <p key={slot.id} className={cx('display', slide)}>
          {movie.title}
        </p>
      </div>
      {movie.originalTitle && (
        <p
          key={`${slot.id} original`}
          lang={titleLang(movie.language)}
          className={cx('mt-2.5 text-section text-action [--delay:70ms]', slide)}
        >
          {movie.originalTitle}
        </p>
      )}
      <div key={slot.id} className={cx('[--delay:140ms]', slide)}>
        <p className="mt-2.5 text-mist">{movieFacts(movie)}</p>
        <p className="mt-4.5 line-clamp-4 max-w-[26em] text-xl leading-[1.4]">{movie.synopsis}</p>
      </div>
      <div data-hold className="mt-7.5 flex flex-wrap gap-2.5">
        {book && (
          <ButtonLink to={book.to} size="large">
            {book.label}
          </ButtonLink>
        )}
        {!showing && (
          <Button
            size="large"
            aria-disabled={reminder.isSet(movie) || undefined}
            onClick={() => reminder.ask(movie)}
          >
            {reminder.label(movie)}
          </Button>
        )}
        <ButtonLink
          to={to}
          state={{ showtimeId: showing?.id }}
          viewTransition
          onClick={() => rememberPoster(slot.id)}
          look="second"
          size="large"
        >
          {t('details')}
        </ButtonLink>
      </div>
      <div className="mt-4.5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-mist">{price}</p>
        {children}
      </div>
    </div>
  );
}
