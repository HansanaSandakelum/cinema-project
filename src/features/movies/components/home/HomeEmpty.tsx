import { useTranslation } from 'react-i18next';
import { formatWeekday, type CinemaDate } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/Button';
import { SOON, type HomeDay } from '../../model/homeDays';
import type { Home } from './useHome';

const when = (day: HomeDay, today: CinemaDate) =>
  day === SOON ? 'soon' : day === today ? 'today' : 'day';

/** "No local movies on Saturday", with a way to the next day that has one. */
export function HomeEmpty({ home, today }: { home: Home; today: CinemaDate }) {
  const { t } = useTranslation('movies');
  const { day, kind, nextDay } = home;
  const weekday = (date: HomeDay) => (date === SOON ? '' : formatWeekday(date, 'long'));
  const see = { soon: 'empty.seeSoon', today: 'empty.seeToday', day: 'empty.seeDay' } as const;
  return (
    <div role="status" key={`${day}${kind}`} className="motion-seen">
      <p className="display text-[clamp(2.25rem,min(4.4vw,8vh),6.25rem)]">
        {t(`empty.${when(day, today)}.${kind}`, { day: weekday(day) })}
      </p>
      {nextDay && (
        <Button size="large" className="mt-7" onClick={() => home.setDay(nextDay)}>
          {t(see[when(nextDay, today)], { day: weekday(nextDay) })}
        </Button>
      )}
    </div>
  );
}
