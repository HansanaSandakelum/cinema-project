import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { canBook, type Showtime, type ShowingsOfDay } from '@/features/showtimes';
import { cx } from '@/shared/lib/cx';
import { formatTime, type CinemaDate } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { useDayName } from '../useMovieFacts';

interface MovieTimesProps {
  days: ShowingsOfDay[];
  today: CinemaDate;
  now: number;
}

/** All days with their times as large words. One press on a time starts the booking. */
export function MovieTimes({ days, today, now }: MovieTimesProps) {
  const { t } = useTranslation(['movies', 'common']);
  const dayName = useDayName(today);
  return (
    <section aria-label={t('movie.times')}>
      <div className="flex gap-x-9 gap-y-3 max-sm:-mx-4.5 max-sm:gap-x-6.5 max-sm:overflow-x-auto max-sm:px-4.5 sm:flex-wrap">
        {days.map(({ date, showings }) => (
          <div key={date} role="group" aria-label={dayName(date)} className="shrink-0">
            <p aria-hidden="true" className="text-[0.9375rem] text-mist">
              {dayName(date)}
            </p>
            <div className="flex gap-x-4 max-sm:flex-col">
              {showings.map((showing) => (
                <TimeWord key={showing.id} showing={showing} bookable={canBook(showing, now)} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-1 min-h-6 text-mist">
        {t(days.length > 0 ? 'movie.pressTime' : 'movie.noTimes')}
      </p>
    </section>
  );
}

const word =
  'min-h-11 px-0.5 text-[1.5625rem] font-medium tracking-[-0.03em] whitespace-nowrap tabular-nums';

interface TimeWordProps {
  showing: Showtime;
  bookable: boolean;
}

function TimeWord({ showing, bookable }: TimeWordProps) {
  const { t } = useTranslation(['movies', 'common']);
  const time = formatTime(showing.startsAt);
  if (!bookable) {
    return (
      <span className={cx(word, 'flex items-center gap-2 text-mist')}>
        <s>{time}</s>
        <span className="text-[0.9375rem] tracking-normal">
          {t('common:availability.sold_out')}
        </span>
      </span>
    );
  }
  const label = t('common:fromPrice', {
    status: t(`common:availability.${showing.availability}`),
    price: formatMoney(showing.priceFrom),
  });
  return (
    <Link
      to={`/book/${showing.id}/seats`}
      aria-label={`${time}, ${label}`}
      className={cx(
        word,
        'motion-press flex items-center gap-2 underline decoration-text/25 decoration-1 underline-offset-8 transition-colors duration-300 [&:hover]:text-action',
      )}
    >
      {time}
      {showing.availability === 'last_few' && (
        <span className="text-[0.9375rem] tracking-normal text-action">
          {t('common:availability.last_few')}
        </span>
      )}
    </Link>
  );
}
