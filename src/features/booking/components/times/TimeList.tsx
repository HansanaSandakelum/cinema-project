import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { canBook, type Showtime } from '@/features/showtimes';
import { cx } from '@/shared/lib/cx';
import { formatTime } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';

interface TimeListProps {
  showings: readonly Showtime[];
  now: number;
  /** The showing that is being changed for another one. */
  current: string | undefined;
  onPick: (id: string) => void;
}

/** The times of one day as large buttons. A sold-out time stays, so that nobody looks for it. */
export function TimeList({ showings, now, current, onPick }: TimeListProps) {
  const { t } = useTranslation(['booking', 'common']);
  if (showings.length === 0) {
    return (
      <p role="status" className="motion-seen mt-8 text-xl text-mist">
        {t('times.none')}
      </p>
    );
  }
  return (
    <ul aria-label={t('times.list')} className="mt-6 grid gap-2.5 sm:grid-cols-2">
      {showings.map((showing, index) => {
        const { id, startsAt, format, availability, priceFrom } = showing;
        const isOpen = canBook(showing, now);
        const content = (
          <>
            <span className="flex items-baseline justify-between gap-3">
              <span
                className={cx(
                  'text-[2.5rem] leading-none font-medium tracking-[-0.045em] tabular-nums',
                  !isOpen && 'line-through',
                )}
              >
                {formatTime(startsAt)}
              </span>
              <span>{format}</span>
            </span>{' '}
            <span className="mt-3 flex flex-wrap justify-between gap-x-3">
              <span className={cx(isOpen && availability !== 'available' && 'font-semibold')}>
                {id === current ? t('times.yours') : t(`common:availability.${availability}`)}
              </span>{' '}
              {isOpen && <span>{t('times.from', { price: formatMoney(priceFrom) })}</span>}
            </span>
          </>
        );
        return (
          <li
            key={id}
            className="animate-rise motion-delay"
            style={{ '--delay': `${index * 70}ms` } as CSSProperties}
          >
            {isOpen ? (
              <Link
                to={`/book/${id}/seats`}
                onClick={() => onPick(id)}
                className={cx(
                  'motion-press rounded-control block h-full px-5 py-4.5 transition-colors duration-300',
                  id === current ? 'bg-panel ring-1 ring-seat-bright' : 'bg-seat',
                  '[&:hover]:bg-action [&:hover]:text-ink',
                )}
              >
                {content}
              </Link>
            ) : (
              <div className="rounded-control h-full bg-strip px-5 py-4.5 text-mist">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
