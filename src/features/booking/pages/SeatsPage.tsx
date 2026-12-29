import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ApiError } from '@/shared/api/errors';
import { formatTime, formatWeekday, formatDayMonth, toCinemaDate } from '@/shared/lib/dates';
import { useIsPhone } from '@/shared/lib/useMediaQuery';
import { CloseIcon } from '@/shared/ui/icons';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useReserveSeats } from '../api/bookingQueries';
import { useBookingBar } from '../components/flow/barContent';
import { useBookingFlow } from '../components/flow/bookingFlow';
import { PeoplePicker } from '../components/seats/PeoplePicker';
import { PhoneSeats } from '../components/seats/PhoneSeats';
import { SeatLegend } from '../components/seats/SeatLegend';
import { SeatMapView } from '../components/seats/SeatMapView';
import { SeatMessage } from '../components/seats/SeatMessage';
import { SeatView } from '../components/seats/SeatView';
import { useSeatChoice } from '../components/seats/useSeatChoice';
import { tellAboutSeats, useSeatNotice } from '../model/seatNotice';
import { lonelySeats, seatsTotal } from '../model/seatRules';

/** Step 1: pick seats on the map, or say how many people come. */
export function SeatsPage() {
  const { t } = useTranslation('booking');
  const navigate = useNavigate();
  const isPhone = useIsPhone();
  const flow = useBookingFlow();
  const { showtime, movie, hold } = flow;
  const reserve = useReserveSeats(showtime.id);
  const { seats, map, chosen, toggle, pickFor } = useSeatChoice(flow, reserve.isPending);
  const [looked, setLooked] = useState<string>();
  const { notice } = useSeatNotice();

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
  useBookingBar({
    summary: chosen.length > 0 ? chosen.join(', ') : t('bar.none'),
    total: map && seatsTotal(map, chosen),
    label: t('seats.next'),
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
  const lonely = map ? lonelySeats(map, chosen) : [];
  const message = (
    <SeatMessage lonely={lonely} error={isExplained ? null : reserve.isError && reserve.error} />
  );
  const change = (id: string) => {
    reserve.reset();
    toggle(id);
  };
  const pick = (count: number) => {
    reserve.reset();
    pickFor(count);
  };

  if (seats.isError && !map) {
    return (
      <div className="side-padding flex-1">
        <PageMeta title={t('seats.meta')} />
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

  const meta = <PageMeta title={`${t('seats.meta')}, ${movie.title}`} />;
  if (isPhone) {
    return (
      <>
        {meta}
        <PhoneSeats
          map={map}
          movie={movie}
          time={when.time}
          chosen={chosen}
          onToggle={change}
          onPick={pick}
          message={message}
        />
      </>
    );
  }

  const view = looked ?? chosen[0];
  return (
    <div className="side-padding flex flex-1 gap-x-[4vw] gap-y-8 pt-6 pb-7 max-[65rem]:flex-col-reverse">
      {meta}
      <div className="relative flex min-w-0 flex-1 flex-col items-center">
        <span
          aria-hidden="true"
          className="absolute inset-x-[8%] top-2.5 h-[46%] bg-radial-[ellipse_50%_100%_at_50%_0] from-text/13 to-text/0"
        />
        <svg
          viewBox="0 0 800 46"
          aria-hidden="true"
          className="motion-seen relative w-[84%] shrink-0"
        >
          <path
            d="M6 40Q400-22 794 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
        <p aria-hidden="true" className="relative text-[0.9375rem] text-mist">
          {t('seats.screen')}
        </p>
        <div className="relative my-auto w-full py-3">
          <SeatMapView
            map={map}
            rows={map.rows}
            chosen={chosen}
            onToggle={change}
            onLook={setLooked}
          />
        </div>
        <SeatLegend map={map} />
      </div>

      <div className="flex shrink-0 flex-col justify-center gap-7 max-[65rem]:grid max-[65rem]:grid-cols-2 max-[65rem]:gap-x-9 min-[65rem]:w-85">
        <div>
          <PageTitle className="text-[2.75rem] leading-none font-medium tracking-[-0.045em]">
            {t('seats.title')}
          </PageTitle>
          <p className="mt-2.5 text-mist">
            {movie.title}
            <br />
            {t('seats.when', when)}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <PeoplePicker count={chosen.length} onPick={pick} />
          {message}
        </div>
        {view && <SeatView map={map} seatId={view} posterUrl={movie.posterUrl} />}
        <div className="min-h-24">
          <p className="mb-2 font-semibold">
            {t(chosen.length > 0 ? 'seats.yours' : 'seats.noneYet')}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {chosen.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  aria-label={t('seats.remove', { seat: id })}
                  onClick={() => change(id)}
                  className="motion-press motion-pop rounded-control flex h-11 items-center gap-2 bg-action px-3.5 font-semibold text-ink hover:bg-action-hover"
                >
                  {id}
                  <CloseIcon width={12} height={12} strokeWidth={2.6} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
