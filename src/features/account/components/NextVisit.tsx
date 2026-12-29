import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { foodReadyAt, listOf, type Booking } from '@/features/booking';
import { formatTime } from '@/shared/lib/dates';
import { useDayText } from './useDayText';

interface NextVisitProps {
  booking: Booking | undefined;
  /** More bookings that are still to come. */
  others: Booking[];
  now: number;
  onPick: (reference: string) => void;
  onCancel: (booking: Booking) => void;
}

/** When the next movie starts, very large, with seats and food. */
export function NextVisit({ booking, others, now, onPick, onCancel }: NextVisitProps) {
  const { t } = useTranslation('account');
  const dayText = useDayText();
  if (!booking) {
    return (
      <div className="motion-seen max-md:pt-8 max-md:pb-6">
        <p className="display text-[clamp(2.75rem,6vw,8rem)]">{t('next.none')}</p>
        <p className="mt-4 text-xl text-mist">{t('next.noneText')}</p>
      </div>
    );
  }
  const { showtime, food, pickup } = booking;
  const seatIds = booking.seats.map(({ id }) => id);
  const foodText =
    food.length === 0
      ? ''
      : pickup === 'interval'
        ? t('next.foodInterval')
        : t('next.foodBefore', { time: foodReadyAt(showtime.startsAt) });
  const line = (one: Booking) =>
    t('next.line', { day: dayText(one.showtime.startsAt, now), movie: one.movie.title });
  return (
    <div className="flex flex-col items-start gap-1.5">
      <p className="-mb-[0.1em] overflow-clip pb-[0.1em] text-[clamp(3.375rem,8.6vw,11.875rem)] max-md:text-[5.25rem]">
        <span key={booking.reference} className="display animate-letters inline-block">
          {formatTime(showtime.startsAt)}
        </span>
      </p>
      <p className="motion-seen text-[1.3125rem] font-medium">{line(booking)}</p>
      <p className="motion-seen text-mist">
        {t('next.seats', { count: seatIds.length, seats: listOf(seatIds) })} {foodText}
      </p>
      {Date.parse(showtime.startsAt) > now && (
        <button
          type="button"
          onClick={() => onCancel(booking)}
          className="motion-press inline-flex min-h-11 items-center underline underline-offset-4 hover:text-action"
        >
          {t('next.cancel')}
        </button>
      )}
      {others.length > 0 && (
        <div className="mt-3 w-full">
          <h2 className="text-soft">{t('next.others')}</h2>
          <ul>
            {others.map((one, index) => (
              <li
                key={one.reference}
                className="motion-seen"
                style={{ '--delay': `${200 + index * 70}ms` } as CSSProperties}
              >
                <button
                  type="button"
                  onClick={() => onPick(one.reference)}
                  className="motion-press min-h-11 text-left hover:text-action"
                >
                  {line(one)}, {formatTime(one.showtime.startsAt)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
