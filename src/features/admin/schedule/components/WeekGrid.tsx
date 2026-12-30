import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import {
  addDays,
  formatLongDate,
  formatShortDay,
  formatTime,
  fromCinemaTime,
  toCinemaDate,
  type CinemaDate,
} from '@/shared/lib/dates';
import { cx } from '@/shared/lib/cx';
import { PlusIcon } from '@/shared/ui/icons';
import type { AdminShowtime } from '../model/schemas';
import { axisFor, hourMarks, minutesInto, place } from '../model/timeline';

interface WeekGridProps {
  from: CinemaDate;
  showings: readonly AdminShowtime[];
  titleOf: (movieId: string) => string;
  openId: string | undefined;
  onOpen: (id: string) => void;
  onAdd: (day: CinemaDate) => void;
}

/** The whole week on one screen: a row for each day, with the same time axis for all. */
export function WeekGrid({ from, showings, titleOf, openId, onOpen, onAdd }: WeekGridProps) {
  const { t } = useTranslation('admin');
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(from, index);
    const shows = showings
      .filter(({ startsAt }) => toCinemaDate(startsAt) === day)
      .map((showing) => ({
        showing,
        start: minutesInto(day, showing.startsAt),
        end: minutesInto(day, showing.endsAt),
        free: minutesInto(day, showing.hallFreeAt),
      }));
    return { day, shows };
  });
  const axis = axisFor(days.flatMap(({ shows }) => shows));
  const hourText = (minutes: number) =>
    formatTime(fromCinemaTime(from, minutes)).replace(':00', '');

  return (
    <>
      <div
        className="overflow-x-auto pb-1.5"
        tabIndex={0}
        role="region"
        aria-label={t('schedule.week')}
      >
        <div className="min-w-240">
          <div aria-hidden="true" className="flex">
            <span className="w-29 shrink-0" />
            <span className="relative h-7 flex-1 text-[0.9375rem] text-soft">
              {hourMarks(axis).map((minutes) => (
                <span
                  key={minutes}
                  style={{ left: place(axis, minutes, minutes).left }}
                  className="absolute whitespace-nowrap"
                >
                  {hourText(minutes)}
                </span>
              ))}
            </span>
          </div>
          <ul className="border-b border-line">
            {days.map(({ day, shows }, row) => (
              <li key={day} className="flex items-center border-t border-line">
                <div className="flex w-29 shrink-0 items-center justify-between pr-2">
                  <h2 className="font-bold">
                    <span aria-hidden="true">{formatShortDay(day)}</span>
                    <span className="sr-only">{formatLongDate(day)}</span>
                  </h2>
                  <button
                    type="button"
                    aria-label={t('schedule.addOn', { day: formatLongDate(day) })}
                    onClick={() => onAdd(day)}
                    className="motion-press flex size-11 items-center justify-center rounded-chip text-soft hover:bg-seat/55 hover:text-text"
                  >
                    <PlusIcon />
                  </button>
                </div>
                <ul className="relative h-17 flex-1">
                  {shows.map(({ showing, start, end, free }, index) => {
                    const isOpen = showing.id === openId;
                    const title = titleOf(showing.movieId);
                    return (
                      <li key={showing.id}>
                        <span
                          aria-hidden="true"
                          style={place(axis, end, free)}
                          className="absolute inset-y-1.5 bg-[repeating-linear-gradient(135deg,var(--color-line-quiet)_0_4px,transparent_4px_8px)]"
                        />
                        <button
                          type="button"
                          data-open={showing.id}
                          aria-pressed={isOpen}
                          title={title}
                          onClick={() => onOpen(showing.id)}
                          style={
                            {
                              ...place(axis, start, end),
                              '--delay': `${row * 50 + index * 40}ms`,
                            } as CSSProperties
                          }
                          className={cx(
                            'motion-wipe-previous motion-delay absolute inset-y-1.5 overflow-hidden p-2 text-left leading-tight transition-colors',
                            isOpen ? 'bg-urgent' : 'bg-seat hover:bg-raised',
                          )}
                        >
                          <span className="block truncate text-[0.8125rem] font-bold">{title}</span>{' '}
                          <span className="block truncate text-[0.8125rem]">
                            {formatTime(showing.startsAt)}
                          </span>{' '}
                          <span className="sr-only">
                            {t('schedule.showing', {
                              end: formatTime(showing.endsAt),
                              day: formatLongDate(day),
                              sold: showing.seatsSold,
                              total: showing.seatsTotal,
                            })}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-2.5 text-[0.9375rem] text-soft">{t('schedule.cleaning')}</p>
    </>
  );
}
