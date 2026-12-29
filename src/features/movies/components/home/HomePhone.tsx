import { useTranslation } from 'react-i18next';
import type { CinemaDate } from '@/shared/lib/dates';
import { useSwipe } from '@/shared/lib/useSwipe';
import { usePageAction } from '@/shared/ui/pageAction';
import { WordTabs } from '@/shared/ui/WordTabs';
import { movieFacts } from '../useMovieFacts';
import type { Reminder } from '../useReminder';
import { HomeEmpty } from './HomeEmpty';
import { PhoneStrip } from './PhoneStrip';
import { homeKinds, type Home } from './useHome';

const UNKNOWN_LENGTH = 120;

interface HomePhoneProps {
  home: Home;
  today: CinemaDate;
  reminder: Reminder;
}

/** The home page below 640px: days as words, then the showings on top of each other. */
export function HomePhone({ home, today, reminder }: HomePhoneProps) {
  const { t } = useTranslation('movies');
  const { current, slots } = home;
  // Showings do not change by themselves here, because the booking button would change under a thumb.
  const swipe = useSwipe((step) => slots.length > 1 && home.move(step));
  const book = current && home.describe(current).book;
  const remind = current &&
    !current.showing && {
      label: reminder.label(current.movie),
      onPress: reminder.isSet(current.movie) ? undefined : () => reminder.ask(current.movie),
    };
  const action = book ?? remind;
  usePageAction(action ? { ...action, phoneOnly: true } : null);

  return (
    <div className="flex min-h-[calc(100dvh-var(--top))] flex-col pb-23">
      <div className="px-4.5 pt-1.5 [&>div]:flex-nowrap [&>div]:gap-x-5 [&>div]:overflow-x-auto [&>div]:whitespace-nowrap [&>div]:[scrollbar-width:none]">
        <WordTabs
          label={t('home.days')}
          options={home.days.map(({ value, word }) => ({ value, label: word }))}
          value={home.day}
          onChange={home.setDay}
          mark="colour"
        />
        <WordTabs
          label={t('home.kinds')}
          options={homeKinds.map((kind) => ({ value: kind, label: t(`home.${kind}`) }))}
          value={home.kind}
          onChange={home.setKind}
        />
      </div>
      {slots.length === 0 && (
        <div className="flex flex-1 items-center px-4.5">
          <HomeEmpty home={home} today={today} />
        </div>
      )}
      <div
        role="group"
        aria-label={t('home.strips')}
        key={`${home.day}${home.kind}`}
        {...swipe}
        className="mt-1 flex flex-1 touch-pan-y flex-col gap-1"
      >
        {slots.map((slot, index) => {
          const { movie } = slot;
          const { time, status, to, started } = home.describe(slot);
          const selected = slot.id === current?.id;
          return (
            <PhoneStrip
              key={slot.id}
              title={movie.title}
              note={selected || started ? status : movieFacts(movie)}
              time={time}
              status={status}
              to={to}
              state={{ showtimeId: slot.showing?.id }}
              posterKey={slot.id}
              posterUrl={movie.posterUrl}
              selected={selected}
              onSelect={() => home.select(slot.id)}
              dimmed={started}
              size={(movie.durationMin ?? UNKNOWN_LENGTH) * 0.62}
              index={index}
            />
          );
        })}
      </div>
    </div>
  );
}
