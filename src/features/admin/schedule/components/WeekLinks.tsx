import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { BackIcon } from '@/shared/ui/icons';

const look =
  'motion-press rounded-control flex size-12 items-center justify-center bg-strip hover:bg-seat';

/** To the week before and the week after. */
export function WeekLinks({ previous, next }: { previous: string; next: string }) {
  const { t } = useTranslation('admin');
  return (
    <div className="flex gap-1.5">
      <Link to={previous} preventScrollReset aria-label={t('schedule.previous')} className={look}>
        <BackIcon />
      </Link>
      <Link to={next} preventScrollReset aria-label={t('schedule.next')} className={look}>
        <BackIcon className="rotate-180" />
      </Link>
    </div>
  );
}
