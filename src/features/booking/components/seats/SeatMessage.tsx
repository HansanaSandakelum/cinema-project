import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { useErrorText } from '@/shared/i18n/useErrorText';
import { cx } from '@/shared/lib/cx';
import { listOf } from '../../model/words';
import { useSeatNotice } from '../../model/seatNotice';

interface SeatMessageProps {
  lonely: readonly string[];
  /** Why the seats could not be held. */
  error: unknown;
}

/** The line beside the map that says what just happened. Screen readers hear it too. */
export function SeatMessage({ lonely, error }: SeatMessageProps) {
  const { t } = useTranslation(['booking', 'errors']);
  const errorText = useErrorText();
  const { notice } = useSeatNotice();

  const text = () => {
    switch (notice.kind) {
      case 'taken':
        if (notice.lost.length === 0) return t('errors:SEAT_TAKEN');
        return [
          t('seats.taken', { seats: listOf(notice.lost) }),
          notice.kept.length > 0 &&
            t('seats.still', { count: notice.kept.length, seats: listOf(notice.kept) }),
        ]
          .filter(Boolean)
          .join(' ');
      case 'noneTogether':
        return t('seats.noneTogether', { count: notice.count });
      default:
        return t(`seats.${notice.kind}`, { max: site.maxSeatsPerBooking });
    }
  };
  const isWarning = !['hint', 'best', 'premium'].includes(notice.kind);
  return (
    <div aria-live="polite" className="min-h-6 text-[0.9375rem] text-mist">
      {error ? (
        <p className="text-danger-text">{errorText(error).message}</p>
      ) : (
        <p className={cx(isWarning && 'text-action')}>{text()}</p>
      )}
      {lonely.length > 0 && (
        <p className="mt-1 text-action">
          {t('seats.lonely', { count: lonely.length, seats: listOf(lonely) })}
        </p>
      )}
    </div>
  );
}
