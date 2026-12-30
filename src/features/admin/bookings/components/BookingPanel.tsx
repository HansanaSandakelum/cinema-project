import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { listOf } from '@/features/booking';
import { useErrorText } from '@/shared/i18n/useErrorText';
import { addMoney, formatMoney } from '@/shared/lib/money';
import { formatMobile } from '@/shared/lib/phone';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { useMessages } from '@/shared/ui/messages';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { StatusTag } from '@/shared/ui/StatusTag';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { SidePanel } from '../../common/SidePanel';
import { useMoment } from '../../common/useMoment';
import { useAdminBooking, useCheckIn, useRefund } from '../api/adminBookingQueries';
import type { AdminBooking } from '../model/schemas';
import { statusOf, statusTone } from '../model/status';
import { MoveSeatsDialog } from './MoveSeatsDialog';

/** Everything about one booking, and what staff can do with it. */
export function BookingPanel({ reference, onClose }: { reference: string; onClose: () => void }) {
  const { t } = useTranslation('admin');
  const { data, error, refetch, isFetching } = useAdminBooking(reference);
  return (
    <SidePanel title={t('booking.title', { reference })} onClose={onClose}>
      {data ? (
        <Details booking={data} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      ) : (
        <SkeletonGroup className="space-y-4">
          <Skeleton className="h-16 bg-seat" />
          <Skeleton className="h-40 bg-seat" />
        </SkeletonGroup>
      )}
    </SidePanel>
  );
}

const part = 'border-t border-line-quiet pt-3.5';

function Details({ booking }: { booking: AdminBooking }) {
  const { t } = useTranslation('admin');
  const moment = useMoment();
  const { contact, seats, food, movie, showtime } = booking;
  const status = statusOf(booking);
  const seatNames = listOf(seats.map(({ id }) => id));
  const seatsPrice = addMoney(...seats.map(({ price }) => price));
  return (
    <div className="flex flex-col gap-3.5">
      <div>
        <StatusTag tone={statusTone[status]}>{t(`status.${status}`)}</StatusTag>
        {booking.checkedInAt && (
          <p className="mt-2 font-semibold">
            {t('booking.used', { moment: moment(booking.checkedInAt) })}
          </p>
        )}
        {booking.status === 'paid' && booking.refundRequestedAt && (
          <p className="mt-2">
            {t('booking.asked', { moment: moment(booking.refundRequestedAt) })}
          </p>
        )}
      </div>
      <div className={part}>
        <p className="font-bold">
          {booking.isMember ? t('booking.member', { name: contact.name }) : contact.name}
        </p>
        <p>{formatMobile(contact.mobile)}</p>
        <p className="break-all">{contact.email}</p>
        <p className="text-mist">{t('booking.made', { moment: moment(booking.createdAt) })}</p>
      </div>
      <div className={part}>
        <p className="font-bold">{movie.title}</p>
        <p>{moment(showtime.startsAt)}</p>
        <p>{t('booking.seats', { count: seats.length, seats: seatNames })}</p>
      </div>
      <dl className={`${part} flex flex-col gap-1`}>
        <Line
          label={t('booking.seatCount', { count: seats.length })}
          value={formatMoney(seatsPrice)}
        />
        {food.map(({ id, name, quantity, price }) => (
          <Line
            key={id}
            label={`${quantity} × ${name}`}
            value={formatMoney({ ...price, amount: price.amount * quantity })}
          />
        ))}
        <Line
          strong
          label={t(booking.status === 'paid' ? 'booking.paid' : 'booking.total')}
          value={formatMoney(booking.total)}
        />
      </dl>
      {booking.pickup && food.length > 0 && <p>{t(`booking.pickup_${booking.pickup}`)}</p>}
      {booking.status === 'paid' && <Actions booking={booking} seatNames={seatNames} />}
    </div>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? 'flex justify-between gap-4 font-bold' : 'flex justify-between gap-4'}>
      <dt>{label}</dt>
      <dd className="whitespace-nowrap tabular-nums">{value}</dd>
    </div>
  );
}

function Actions({ booking, seatNames }: { booking: AdminBooking; seatNames: string }) {
  const { t } = useTranslation('admin');
  const { toast } = useMessages();
  const errorText = useErrorText();
  const checkIn = useCheckIn();
  const refund = useRefund();
  const [dialog, setDialog] = useState<'move' | 'refund'>();
  const close = () => setDialog(undefined);
  const { reference, contact, seats, total } = booking;
  const count = seats.length;
  const amount = formatMoney(total);

  const letIn = () =>
    checkIn.mutate(reference, {
      onSuccess: () => toast(t('booking.checkedIn', { count, name: contact.name })),
      onError: (error) => toast(errorText(error).message, 'danger'),
    });
  return (
    <div className="flex flex-col gap-2.5 pt-1">
      {!booking.checkedInAt && (
        <Button loading={checkIn.isPending} onClick={letIn}>
          {t('booking.checkIn', { count })}
        </Button>
      )}
      <Button look="second" onClick={() => setDialog('move')}>
        {t('booking.move')}
      </Button>
      <Button look="second" onClick={() => setDialog('refund')}>
        {t('booking.refund')}
      </Button>
      <MoveSeatsDialog booking={booking} open={dialog === 'move'} onClose={close} />
      <ConfirmDialog
        open={dialog === 'refund'}
        onClose={close}
        title={t('booking.refundTitle', { reference })}
        effect={[
          t('booking.refundEffect', { count, amount, name: contact.name, seats: seatNames }),
          booking.isMember && t('booking.refundPoints'),
          booking.checkedInAt && t('booking.refundUsed'),
        ]
          .filter(Boolean)
          .join(' ')}
        action={t('booking.refundAction', { amount })}
        run={async () => {
          await refund.mutateAsync(reference);
          toast(t('booking.refunded', { amount }));
        }}
      />
    </div>
  );
}
