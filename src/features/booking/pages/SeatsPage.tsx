import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useFood } from '@/features/food';
import { ApiError } from '@/shared/api/errors';
import { formatTime, formatWeekday, formatDayMonth, toCinemaDate } from '@/shared/lib/dates';
import { useIsPhone } from '@/shared/lib/useMediaQuery';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useReserveSeats } from '../api/bookingQueries';
import { useBookingBar } from '../components/flow/barContent';
import { useBookingFlow } from '../components/flow/bookingFlow';
import { PhoneSeats } from '../components/seats/PhoneSeats';
import { SeatMessage } from '../components/seats/SeatMessage';
import { TicketsDialog } from '../components/seats/TicketsDialog';
import { useSeatChoice } from '../components/seats/useSeatChoice';
import { WideSeats } from '../components/seats/WideSeats';
import { tellAboutSeats, useSeatNotice } from '../model/seatNotice';
import { draftQuote, lonelySeats } from '../model/seatRules';

/** Step 2: say how many tickets, then keep the best seats or pick others on the map. */
export function SeatsPage() {
  const { t } = useTranslation('booking');
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const flow = useBookingFlow();
  const { showtime, movie, draft, hold } = flow;
  const reserve = useReserveSeats(showtime.id);
  const { seats, map, chosen, toggle, setCount } = useSeatChoice(flow, reserve.isPending);
  const food = useFood();
  const { notice } = useSeatNotice();
  // Somebody who already has seats, or who moved to another time, has answered this before.
  const [isAsking, setIsAsking] = useState(chosen.length === 0 && draft.tickets === 0);

  const carryOn = () => {
    if (chosen.length === 0) return tellAboutSeats({ kind: 'choose' });
    reserve.mutate(
      { seatIds: chosen, earlier: hold },
      {
        onSuccess: () => {
          tellAboutSeats({ kind: 'hint' });
          void navigate(`/book/${showtime.id}/food`);
        },
      },
    );
  };
  const hasFood = Object.keys(draft.food).length > 0;
  useBookingBar({
    summary: chosen.length > 0 ? chosen.join(', ') : t('bar.none'),
    quote:
      map && (food.data || !hasFood)
        ? draftQuote(map, chosen, draft.food, food.data ?? [])
        : undefined,
    label: t('seats.next'),
    phoneLabel: t('seats.nextShort'),
    dimmed: chosen.length === 0,
    busy: reserve.isPending,
    onPress: carryOn,
  });

  const date = toCinemaDate(showtime.startsAt);
  const when = {
    date: `${formatWeekday(date)} ${formatDayMonth(date)}`,
    time: formatTime(showtime.startsAt),
  };
  // The new map already says which seat is gone.
  const isExplained =
    reserve.error instanceof ApiError &&
    reserve.error.code === 'SEAT_TAKEN' &&
    notice.kind === 'taken';

  if (seats.isError && !map) {
    return (
      <div className="side-padding flex-1">
        <PageMeta title={t('seats.meta')} personal />
        <PageTitle className="sr-only">{t('seats.title')}</PageTitle>
        <ErrorState
          error={seats.error}
          onRetry={() => void seats.refetch()}
          retrying={seats.isFetching}
        />
      </div>
    );
  }
  if (!map) {
    return (
      <SkeletonGroup className="side-padding flex-1 py-8">
        <Skeleton className="h-[60vh]" />
      </SkeletonGroup>
    );
  }

  const View = isPhone ? PhoneSeats : WideSeats;
  return (
    <>
      <PageMeta title={`${t('seats.meta')}, ${movie.title}`} personal />
      <View
        map={map}
        movie={movie}
        when={when}
        chosen={chosen}
        onToggle={(id) => {
          reserve.reset();
          toggle(id);
        }}
        onCount={(count) => {
          reserve.reset();
          setCount(count);
        }}
        message={
          <SeatMessage
            lonely={lonelySeats(map, chosen)}
            error={isExplained ? null : reserve.isError && reserve.error}
          />
        }
      />
      {isAsking && (
        <TicketsDialog
          about={`${movie.title}, ${t('seats.when', when)}`}
          onPick={setCount}
          onClose={() => setIsAsking(false)}
        />
      )}
    </>
  );
}
