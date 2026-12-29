import { useEffect, useMemo } from 'react';
import { site } from '@/config/site';
import { useLiveSeatMap } from '@/features/showtimes';
import { pickBestSeats } from '../../model/seatPicking';
import { tellAboutSeats } from '../../model/seatNotice';
import { inHallOrder, lostSeats, seatBeside, withOwnSeats } from '../../model/seatRules';
import { useBookingStore } from '../../model/store';
import type { BookingFlow } from '../flow/bookingFlow';

const nobody: string[] = [];

/**
 * The seat map and the chosen seats. When somebody else takes a chosen seat, it is removed and
 * the person is told. `paused` stops that check while a hold is being made, because the person's
 * own seats look taken for a moment.
 */
export function useSeatChoice(
  { showtime, draft, hold, holdChecked }: BookingFlow,
  paused: boolean,
) {
  const seats = useLiveSeatMap(showtime.id);
  const change = useBookingStore((store) => store.change);
  const own = hold?.seatIds ?? nobody;
  const map = useMemo(() => seats.data && withOwnSeats(seats.data, own), [seats.data, own]);
  const chosen = draft.seatIds;

  useEffect(() => {
    if (!map || !holdChecked || paused) return;
    const lost = lostSeats(map, chosen);
    if (lost.length === 0) return;
    const kept = chosen.filter((id) => !lost.includes(id));
    change(showtime.id, { seatIds: kept });
    tellAboutSeats({ kind: 'taken', lost, kept });
  }, [map, holdChecked, paused, chosen, change, showtime.id]);

  const choose = (ids: string[]) => {
    if (map) change(showtime.id, { seatIds: inHallOrder(map, ids) });
  };

  const toggle = (id: string) => {
    if (chosen.includes(id)) choose(chosen.filter((one) => one !== id));
    else if (chosen.length >= site.maxSeatsPerBooking) return tellAboutSeats({ kind: 'limit' });
    else choose([...chosen, id]);
    tellAboutSeats({ kind: 'hint' });
  };

  const pickFor = (count: number) => {
    const pick = map && pickBestSeats(map, count);
    if (!pick) return tellAboutSeats({ kind: 'noneTogether', count });
    choose(pick.seatIds);
    tellAboutSeats({ kind: pick.isPremium ? 'premium' : 'best' });
  };

  /** One more or one less keeps the other seats where they are, when that is possible. */
  const setCount = (count: number) => {
    const beside = map && count === chosen.length + 1 ? seatBeside(map, chosen) : undefined;
    if (count < chosen.length) {
      choose(chosen.slice(0, count));
      tellAboutSeats({ kind: 'hint' });
    } else if (beside) {
      choose([...chosen, beside]);
      tellAboutSeats({ kind: 'hint' });
    } else pickFor(count);
  };

  // After a change of time, the same number of seats is found again.
  const wanted = draft.tickets;
  useEffect(() => {
    if (!map || wanted === 0) return;
    change(showtime.id, { tickets: 0 });
    pickFor(wanted);
    // Once, as soon as the map is there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, wanted]);

  return { seats, map, chosen, toggle, setCount };
}
