import { useTranslation } from 'react-i18next';
import { canBook, type Showtime, type ShowingsOfDay } from '@/features/showtimes';
import { cx } from '@/shared/lib/cx';
import { formatTime, type CinemaDate } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { useDayName } from '../useMovieFacts';

interface MovieTimesProps {
  days: ShowingsOfDay[];
  today: CinemaDate;
  now: number;
  selected: Showtime | undefined;
  onSelect: (id: string) => void;
}

/** All days with their times as large words. The chosen one sets the button of the page. */
export function MovieTimes({ days, today, now, selected, onSelect }: MovieTimesProps) {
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
                <TimeWord
                  key={showing.id}
                  showing={showing}
                  bookable={canBook(showing, now)}
                  selected={showing.id === selected?.id}
                  onSelect={() => onSelect(showing.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="mt-1 min-h-6 text-mist">
        {selected
          ? t('common:fromPrice', {
              status: t(`common:availability.${selected.availability}`),
              price: formatMoney(selected.priceFrom),
            })
          : days.length === 0 && t('movie.noTimes')}
      </p>
    </section>
  );
}

const word =
  'min-h-11 px-0.5 text-[1.5625rem] font-medium tracking-[-0.03em] whitespace-nowrap tabular-nums';

interface TimeWordProps {
  showing: Showtime;
  bookable: boolean;
  selected: boolean;
  onSelect: () => void;
}

function TimeWord({ showing, bookable, selected, onSelect }: TimeWordProps) {
  const { t } = useTranslation();
  const time = formatTime(showing.startsAt);
  if (!bookable) {
    return (
      <span className={cx(word, 'flex items-center gap-2 text-mist')}>
        <s>{time}</s>
        <span className="text-[0.9375rem] tracking-normal">{t('availability.sold_out')}</span>
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cx(
        word,
        'text-left transition-colors duration-300',
        selected ? 'text-action' : 'text-text hover:text-action',
      )}
    >
      {time}
    </button>
  );
}
