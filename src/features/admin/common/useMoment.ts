import { useTranslation } from 'react-i18next';
import {
  daysBetween,
  formatDayMonth,
  formatTime,
  formatWeekday,
  toCinemaDate,
} from '@/shared/lib/dates';

/** "Today, 7:15 pm", "Tomorrow, 9:30 am" or "Tue 29 December, 9:30 am". */
export function useMoment() {
  const { t } = useTranslation('admin');
  return (at: string): string => {
    const date = toCinemaDate(at);
    const distance = daysBetween(toCinemaDate(new Date()), date);
    const time = formatTime(at);
    if (distance === 0) return t('when.today', { time });
    if (distance === 1) return t('when.tomorrow', { time });
    if (distance === -1) return t('when.yesterday', { time });
    return t('when.other', { day: `${formatWeekday(date)} ${formatDayMonth(date)}`, time });
  };
}
