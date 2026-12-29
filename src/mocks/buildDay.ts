import { daysBetween, fromCinemaTime, type CinemaDate } from '@/shared/lib/dates';

/** Minutes after midnight in Colombo. */
const FIRST_START = 9 * 60 + 30;
const LAST_START = 22 * 60 + 15;
const PRIME_FROM = 19 * 60;
const PRIME_TO = 19 * 60 + 45;
const CLEANING = 20;
const WEEK = 7;

export interface PlannedShowing {
  movieId: string;
  startsAt: string;
  endsAt: string;
}
interface PlannableMovie {
  id: string;
  durationMin?: number | undefined;
}
type Timed = Required<PlannableMovie>;

const roundUp = (minutes: number) => Math.ceil(minutes / 5) * 5;
const wrap = (index: number, length: number) => ((index % length) + length) % length;

/**
 * Picks the evening movie and the late movie of a day, so that every movie gets one of them
 * in any seven days. Up to seven movies take turns in the evening. With more, the first seven
 * have a fixed evening each week, and the others get the late showing on the days when the
 * evening movie is short enough to leave time for one.
 */
function pickEvening(movies: Timed[], day: number): { evening: Timed; late: Timed } {
  const half = Math.max(1, Math.floor(movies.length / 2));
  const at = (index: number) => movies[wrap(index, movies.length)] as Timed;
  if (movies.length <= WEEK) return { evening: at(day), late: at(day + half) };

  const weekday = wrap(day, WEEK);
  const byLength = movies
    .slice(0, WEEK)
    .map((movie, index) => ({ index, length: movie.durationMin }))
    .sort((a, b) => a.length - b.length);
  const extra = byLength.findIndex(({ index }) => index === weekday);
  return { evening: at(weekday), late: movies[WEEK + extra] ?? at(weekday + half) };
}

/**
 * Plans one day in the one hall: movies one after another by their real length, an evening
 * showing between 7:00 and 7:45 pm, and a late one when there is time.
 */
export function buildDay(movies: readonly PlannableMovie[], date: CinemaDate): PlannedShowing[] {
  const timed = movies.filter((movie): movie is Timed => Boolean(movie.durationMin));
  if (timed.length === 0) return [];

  const day = daysBetween('2026-01-01', date);
  const turn = (offset: number) => timed[wrap(day + offset, timed.length)] as Timed;
  const { evening, late } = pickEvening(timed, day);
  const plan: { movie: Timed; start: number }[] = [];
  let free = FIRST_START;

  const add = (movie: Timed, start: number) => {
    plan.push({ movie, start });
    free = roundUp(start + movie.durationMin + CLEANING);
  };

  // Daytime: whatever still ends, with cleaning, before the evening showing must start.
  const queue = timed.map((_, index) => turn(index + 1));
  for (;;) {
    const last = plan.at(-1)?.movie;
    const next = queue.find(
      (movie) =>
        roundUp(free + movie.durationMin + CLEANING) <= PRIME_TO &&
        (timed.length === 1 || movie !== last),
    );
    if (!next) break;
    add(next, free);
    queue.splice(queue.indexOf(next), 1);
    queue.push(next);
  }

  add(evening, Math.max(free, PRIME_FROM));
  if (free <= LAST_START) add(late, free);

  return plan.map(({ movie, start }) => ({
    movieId: movie.id,
    startsAt: fromCinemaTime(date, start),
    endsAt: fromCinemaTime(date, start + movie.durationMin),
  }));
}
