import { useTranslation } from 'react-i18next';
import { dayOf } from '../model/visits';

/** "Tonight", "Tomorrow" or "Friday 2 January". */
export function useDayText() {
  const { t } = useTranslation('account');
  return (startsAt: string, now: number): string => {
    const day = dayOf(startsAt, now);
    return 'word' in day ? t(`next.day.${day.word}`) : day.date;
  };
}
