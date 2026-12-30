import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useHall } from '@/features/hall';
import {
  addDays,
  formatDayMonth,
  formatLongDate,
  formatTime,
  toCinemaDate,
  type CinemaDate,
} from '@/shared/lib/dates';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { WeekLinks } from '../components/WeekLinks';
import { useMessages } from '@/shared/ui/messages';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import '../../text';
import { AdminPage } from '../../common/AdminPage';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { SidePanel } from '../../common/SidePanel';
import { NEW, useOpenItem } from '../../common/useOpenItem';
import { useAdminMovies } from '../../movies/api/adminMovieQueries';
import { useCopyWeek, useScheduleWeek } from '../api/scheduleQueries';
import { ShowingForm } from '../components/ShowingForm';
import { WeekGrid } from '../components/WeekGrid';
import type { AdminShowtime } from '../model/schemas';
import { newValues, valuesOf } from '../model/showingForm';

const isDate = (text: string | null): text is CinemaDate =>
  /^\d{4}-\d{2}-\d{2}$/.test(text ?? '') && !Number.isNaN(Date.parse(text ?? ''));

export function SchedulePage() {
  const { t } = useTranslation('admin');
  const { toast } = useMessages();
  const { openId, params, open, close, saved } = useOpenItem();
  const [copying, setCopying] = useState(false);
  const copy = useCopyWeek();

  const today = toCinemaDate(new Date());
  const asked = params.get('week');
  const from = isDate(asked) ? asked : today;
  const to = addDays(from, 6);
  const range = (first: CinemaDate, last: CinemaDate) =>
    t('schedule.range', {
      // "25 to 31 December", and "29 December to 4 January" across two months.
      from: first.slice(0, 7) === last.slice(0, 7) ? Number(first.slice(8)) : formatDayMonth(first),
      to: formatDayMonth(last),
    });

  const week = useScheduleWeek(from);
  const movies = useAdminMovies();
  const hall = useHall();
  const queries = [week, movies, hall];
  const failed = queries.find(({ error, data }) => error && !data);
  const titleOf = (id: string) => movies.data?.items.find((movie) => movie.id === id)?.title ?? '';
  const showings = week.data?.items ?? [];
  const showing = showings.find(({ id }) => id === openId);
  const day = params.get('day');
  const newDay = isDate(day) ? day : from;
  const goTo = (start: CinemaDate) => {
    const next = new URLSearchParams();
    if (start !== today) next.set('week', start);
    return `?${next}`;
  };

  /** Follows a showing that was saved into another week. */
  const follow = ({ id, startsAt }: AdminShowtime) => {
    const date = toCinemaDate(startsAt);
    const isHere = date >= from && date <= to;
    if (openId === NEW || !isHere) saved(id, isHere ? {} : { week: date });
  };

  const panel = () => {
    if (!movies.data || !hall.data || !week.data) return null;
    const common = {
      hallId: hall.data.id,
      movies: movies.data.items,
      onSaved: follow,
      onRemoved: () => saved(),
    };
    if (openId === NEW) {
      return (
        <SidePanel below key={`${NEW} ${newDay}`} title={t('schedule.new')} onClose={close}>
          <ShowingForm
            {...common}
            showing={undefined}
            values={newValues(newDay, showings.at(-1))}
          />
        </SidePanel>
      );
    }
    if (!openId) return null;
    if (!showing) {
      return (
        <SidePanel below key={openId} title={t('schedule.goneTitle')} onClose={close}>
          <p>{t('schedule.goneText')}</p>
        </SidePanel>
      );
    }
    return (
      <SidePanel
        below
        key={openId}
        title={t('schedule.panel', {
          title: titleOf(showing.movieId),
          day: formatLongDate(toCinemaDate(showing.startsAt)),
          time: formatTime(showing.startsAt),
        })}
        onClose={close}
      >
        <ShowingForm {...common} showing={showing} values={valuesOf(showing)} />
      </SidePanel>
    );
  };

  return (
    <AdminPage
      title={t('schedule.title', { range: range(from, to) })}
      actions={
        <>
          <WeekLinks previous={goTo(addDays(from, -7))} next={goTo(addDays(from, 7))} />
          <Button look="second" disabled={showings.length === 0} onClick={() => setCopying(true)}>
            {t('schedule.copy')}
          </Button>
          <Button data-open={NEW} onClick={() => open(NEW)}>
            {t('schedule.add')}
          </Button>
        </>
      }
    >
      {failed ? (
        <ErrorState
          error={failed.error}
          onRetry={() => void failed.refetch()}
          retrying={failed.isFetching}
        />
      ) : !week.data || !movies.data ? (
        <SkeletonGroup className="space-y-2.5 pt-7">
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={index} className="h-14" />
          ))}
        </SkeletonGroup>
      ) : (
        <WeekGrid
          key={from}
          from={from}
          showings={showings}
          titleOf={titleOf}
          openId={openId}
          onOpen={open}
          onAdd={(date) => open(NEW, { day: date })}
        />
      )}
      {panel()}
      <ConfirmDialog
        open={copying}
        onClose={() => setCopying(false)}
        title={t('schedule.copy')}
        effect={t('schedule.copyEffect', {
          count: showings.length,
          from: range(from, to),
          to: range(addDays(from, 7), addDays(from, 13)),
        })}
        action={t('schedule.copyAction', { count: showings.length })}
        run={async () => {
          const { created, skipped } = await copy.mutateAsync(from);
          toast(
            [
              t('schedule.copied', { count: created }),
              skipped > 0 && t('schedule.skipped', { count: skipped }),
            ]
              .filter(Boolean)
              .join(' '),
          );
        }}
      />
    </AdminPage>
  );
}
