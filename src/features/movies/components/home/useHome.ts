import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { canBook, hasStarted, type Showtime } from '@/features/showtimes';
import {
  formatDayMonth,
  formatLongDate,
  formatShortDate,
  formatShortDay,
  formatTime,
  formatWeekday,
  type CinemaDate,
} from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import {
  firstSlot,
  homeDays,
  nextDayWith,
  openingDay,
  slotsOf,
  SOON,
  type HomeDay,
  type Slot,
} from '../../model/homeDays';
import type { Movie, MovieOrigin } from '../../model/schemas';

export const homeKinds = ['all', 'local', 'international'] as const;
type Kind = (typeof homeKinds)[number];

const setParam = { replace: true, preventScrollReset: true };

/** Everything the home page shows, for the wide layout and the phone layout. */
export function useHome(movies: Movie[], showings: Showtime[], today: CinemaDate, now: number) {
  const { t } = useTranslation(['movies', 'common']);
  const [params, setParams] = useSearchParams();
  const [picked, setPicked] = useState<string>();

  const days = homeDays(today);
  const kind = homeKinds.find((one) => one === params.get('show')) ?? 'all';
  const day = days.find((one) => one === params.get('date')) ?? openingDay(today, showings, now);
  const strips = (on: HomeDay, of: Kind = kind) =>
    slotsOf(on, movies, showings, of === 'all' ? undefined : (of satisfies MovieOrigin));
  const slots = strips(day);
  const next = nextDayWith(days, day, (one) => strips(one).length > 0);

  const change = (key: 'date' | 'show', value: string) =>
    setParams((old) => {
      old.set(key, value);
      return old;
    }, setParam);

  const dayTile = (one: HomeDay) => {
    const dimmed = strips(one).length === 0;
    if (one !== SOON) {
      const top = one === today ? t('common:today') : formatWeekday(one);
      const word = one === today ? top : formatShortDay(one);
      const main = String(Number(one.slice(8)));
      return { value: one, top, main, word, name: formatLongDate(one), dimmed };
    }
    const first = strips(SOON, 'all')[0]?.movie.releaseDate;
    const main = first ? formatShortDate(first).split(' ')[1] : undefined;
    const name = t('home.comingSoon');
    return { value: one, top: t('home.soon'), main: main ?? '–', word: name, name, dimmed };
  };

  const current = slots.find(({ id }) => id === picked) ?? firstSlot(slots, now);

  /** Opens the showing beside this one. By itself it passes over those that have started. */
  const move = (step: 1 | -1, byItself = false) => {
    const open = byItself
      ? slots.filter(({ showing }) => !showing || !hasStarted(showing, now))
      : slots;
    const at = open.findIndex(({ id }) => id === current?.id);
    setPicked(open.at((at + step) % open.length)?.id);
  };

  return {
    kind,
    day,
    days: days.map(dayTile),
    slots,
    current,
    move,
    select: setPicked,
    setDay: (value: string) => change('date', value),
    setKind: (value: Kind) => change('show', value),
    nextDay: next,
    describe: (slot: Slot) => describeSlot(slot, now, t),
  };
}
export type Home = ReturnType<typeof useHome>;

type Translate = ReturnType<typeof useTranslation<['movies', 'common']>>['t'];

/** The words and links of one strip. */
function describeSlot({ movie, showing }: Slot, now: number, t: Translate) {
  const to = `/movies/${movie.slug}`;
  if (!showing) {
    const status = t('inHall', { date: formatDayMonth(movie.releaseDate) });
    return { time: formatShortDate(movie.releaseDate), status, price: status, to, started: false };
  }
  const time = formatTime(showing.startsAt);
  const started = hasStarted(showing, now);
  const status = started ? t('home.started') : t(`common:availability.${showing.availability}`);
  const bookable = canBook(showing, now);
  const price = t('common:fromPrice', { status, price: formatMoney(showing.priceFrom) });
  return {
    time,
    status,
    price: bookable ? price : status,
    to,
    started,
    ...(bookable && {
      book: { label: t('book', { time }), to: `/book/${showing.id}/seats` },
    }),
  };
}
