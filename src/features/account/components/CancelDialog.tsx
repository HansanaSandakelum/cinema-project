import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { listOf, type Booking } from '@/features/booking';
import { ApiError } from '@/shared/api/errors';
import { formatTime } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { FormFailure } from '@/shared/ui/FormFailure';
import { useMessages } from '@/shared/ui/messages';
import { useCancelBooking } from '../api/accountQueries';
import { useDayText } from './useDayText';

interface CancelDialogProps {
  booking: Booking;
  now: number;
  onClose: () => void;
}

/** Says exactly what cancelling does. The server decides whether it is still possible. */
export function CancelDialog({ booking, now, onClose }: CancelDialogProps) {
  const { t } = useTranslation('account');
  const { toast } = useMessages();
  const dayText = useDayText();
  const { mutate, isPending, error } = useCancelBooking();
  const { reference, showtime, movie, seats, total } = booking;
  const isTooLate = error instanceof ApiError && error.code === 'NOT_ALLOWED';
  const confirm = () =>
    mutate(reference, {
      onSuccess: () => {
        toast(t('cancel.done'));
        onClose();
      },
    });
  return (
    <Dialog
      open
      onOpenChange={onClose}
      title={t('cancel.title')}
      description={t('cancel.text', {
        count: seats.length,
        movie: movie.title,
        day: dayText(showtime.startsAt, now),
        time: formatTime(showtime.startsAt),
        seats: listOf(seats.map(({ id }) => id)),
      })}
      actions={
        <>
          {!isTooLate && (
            <Button size="large" onClick={confirm} loading={isPending}>
              {t('cancel.action')}
            </Button>
          )}
          <Button look="second" size="large" onClick={onClose}>
            {t('cancel.keep')}
          </Button>
        </>
      }
    >
      <ul className="space-y-1.5">
        {total.amount > 0 && (
          <li className="font-semibold">{t('cancel.refund', { total: formatMoney(total) })}</li>
        )}
        <li>{t('cancel.points')}</li>
        <li>{t('cancel.change')}</li>
        <li>{t('cancel.limit', { limit: site.visit.cancelLimit })}</li>
      </ul>
      {isTooLate ? (
        <p role="alert" className="motion-seen mt-4 text-danger-text">
          {t('cancel.late', { hotline: site.hotline })}
        </p>
      ) : (
        <div className="mt-4">
          <FormFailure error={error} />
        </div>
      )}
    </Dialog>
  );
}
