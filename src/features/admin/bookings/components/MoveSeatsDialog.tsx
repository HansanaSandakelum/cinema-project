import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { listOf, seatMapView } from '@/features/booking';
import { useLiveSeatMap, type SeatMap } from '@/features/showtimes';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { ErrorState } from '@/shared/ui/ErrorState';
import { FormFailure } from '@/shared/ui/FormFailure';
import { useMessages } from '@/shared/ui/messages';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useMoveSeats } from '../api/adminBookingQueries';
import { pickSeat, withFreeSeats } from '../model/movingSeats';
import type { AdminBooking } from '../model/schemas';

const SeatMapView = lazy(seatMapView);

interface MoveSeatsDialogProps {
  booking: AdminBooking;
  open: boolean;
  onClose: () => void;
}

export function MoveSeatsDialog({ booking, open, onClose }: MoveSeatsDialogProps) {
  const { t } = useTranslation('admin');
  return (
    <Dialog
      wide
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t('move.title', { name: booking.contact.name })}
      description={t('move.text', { count: booking.seats.length })}
    >
      <Seats booking={booking} onClose={onClose} />
    </Dialog>
  );
}

function Seats({ booking, onClose }: Pick<MoveSeatsDialogProps, 'booking' | 'onClose'>) {
  const { t } = useTranslation('admin');
  const { toast } = useMessages();
  const own = booking.seats.map(({ id }) => id);
  const [chosen, setChosen] = useState(own);
  const { data, error, refetch, isFetching } = useLiveSeatMap(booking.showtime.id);
  const move = useMoveSeats();

  if (!data && error) {
    return <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />;
  }
  const wait = (
    <SkeletonGroup>
      <Skeleton className="h-80" />
    </SkeletonGroup>
  );
  if (!data) return wait;

  const map: SeatMap = withFreeSeats(data, own);
  const isSame = chosen.length === own.length && chosen.every((id) => own.includes(id));
  const missing = own.length - chosen.length;
  const save = () =>
    move.mutate(
      { reference: booking.reference, seatIds: chosen },
      {
        onSuccess: () => {
          toast(t('move.done', { seats: listOf(chosen) }));
          onClose();
        },
      },
    );
  return (
    <div className="space-y-5">
      <Suspense fallback={wait}>
        <SeatMapView
          map={map}
          rows={map.rows}
          chosen={chosen}
          onToggle={(id) => setChosen(pickSeat(chosen, id, own.length))}
          onLook={() => undefined}
        />
      </Suspense>
      <FormFailure error={move.error} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <Button disabled={isSame || missing > 0} loading={move.isPending} onClick={save}>
          {t('move.save')}
        </Button>
        <p role="status">
          {missing > 0
            ? t('move.missing', { count: missing })
            : isSame
              ? t('move.same')
              : t('move.change', { from: listOf(own), to: listOf(chosen) })}
        </p>
      </div>
    </div>
  );
}
