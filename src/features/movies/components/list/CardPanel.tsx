import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { formatDayMonth, formatTime, type CinemaDate } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/Button';
import { ShowtimeChip } from '@/shared/ui/ShowtimeChip';
import type { CatalogueItem } from '../../model/catalogue';
import type { Reminder } from '../useReminder';
import { useDayName } from '../useMovieFacts';

/** More days than this do not fit on a poster. The movie page has them all. */
const MAX_DAYS = 3;

interface CardPanelProps {
  item: CatalogueItem;
  today: CinemaDate;
  open: boolean;
  reminder: Reminder;
  to: string;
  /** The link to the movie page was followed. */
  onOpen: () => void;
}

/** Comes up over the lower part of the poster. While closed, nothing in it can take focus. */
export function CardPanel({ item, today, open, reminder, to, onOpen }: CardPanelProps) {
  const { t } = useTranslation(['movies', 'common']);
  const dayName = useDayName(today);
  const { movie, days } = item;
  return (
    <div
      className={cx(
        'absolute inset-x-0 bottom-0 max-h-full overflow-y-auto bg-page/93 px-2 pt-2.5 pb-1 ease-out-soft sm:px-3.5 sm:pt-3.5',
        'transition-[transform,visibility] duration-500',
        open ? 'visible translate-y-0' : 'invisible translate-y-full',
      )}
    >
      {movie.status === 'coming_soon' ? (
        <>
          <p className="mb-2.5 text-[0.9375rem]">
            {t('inHall', { date: formatDayMonth(movie.releaseDate) })}
          </p>
          <Button
            size="small"
            className="w-full px-2"
            aria-disabled={reminder.isSet(movie) || undefined}
            onClick={() => reminder.ask(movie)}
          >
            {reminder.label(movie)}
          </Button>
        </>
      ) : (
        days.length === 0 && <p className="mb-2.5 text-[0.9375rem]">{t('list.noTimes')}</p>
      )}
      {days.slice(0, MAX_DAYS).map(({ date, showings }) => (
        <div key={date} className="mb-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span className="w-13 shrink-0 text-[0.9375rem] tracking-[-0.02em] whitespace-nowrap">
            {dayName(date)}
          </span>
          {showings.map((showing) => {
            const time = formatTime(showing.startsAt);
            const status = t(`common:availability.${showing.availability}`);
            return (
              <ShowtimeChip
                key={showing.id}
                time={time}
                to={`/book/${showing.id}/seats`}
                status={status}
                name={t('bookName', { title: movie.title, day: dayName(date), time, status })}
                disabled={showing.availability === 'sold_out'}
              />
            );
          })}
        </div>
      ))}
      <Link
        to={to}
        viewTransition
        onClick={onOpen}
        className="flex min-h-11 items-center justify-center text-[0.9375rem] font-medium transition-colors hover:text-action"
      >
        {t('list.movieDetails')}
      </Link>
    </div>
  );
}
