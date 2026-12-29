import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useReminders } from '../api/movieQueries';
import type { Movie } from '../model/schemas';

const ReminderDialog = lazy(async () => ({
  default: (await import('./ReminderDialog')).ReminderDialog,
}));

/** "Remind me" for a page. The page places `dialog` once and calls `ask` from its buttons. */
export function useReminder() {
  const { t } = useTranslation('movies');
  const reminders = useReminders();
  const [movie, setMovie] = useState<Movie | null>(null);
  const isSet = ({ id }: Movie) => reminders.includes(id);
  return {
    isSet,
    label: (about: Movie) => t(isSet(about) ? 'remind.set' : 'remind.button'),
    ask: (about: Movie) => {
      if (!isSet(about)) setMovie(about);
    },
    isAsking: movie !== null,
    dialog: movie && (
      <Suspense>
        <ReminderDialog movie={movie} onClose={() => setMovie(null)} />
      </Suspense>
    ),
  };
}
export type Reminder = ReturnType<typeof useReminder>;
