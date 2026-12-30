import { useState, type SubmitEvent } from 'react';
import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { formatSchema } from '@/features/showtimes';
import { formatTime, toCinemaDate } from '@/shared/lib/dates';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { useMessages } from '@/shared/ui/messages';
import { Select } from '@/shared/ui/Select';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { EditForm } from '../../common/EditForm';
import type { AdminMovie } from '../../movies/model/schemas';
import { useRemoveShowing, useSaveShowing, useScheduleAround } from '../api/scheduleQueries';
import { CLEANING_MINUTES, findClash, hallFreeAt } from '../model/clash';
import type { AdminShowtime } from '../model/schemas';
import {
  newShowingSchema,
  showingFormSchema,
  startOf,
  toShowtimeInput,
  type ShowingValues,
} from '../model/showingForm';

interface ShowingFormProps {
  /** Missing for a new showing. */
  showing: AdminShowtime | undefined;
  values: ShowingValues;
  hallId: string;
  movies: readonly AdminMovie[];
  onSaved: (showing: AdminShowtime) => void;
  onRemoved: () => void;
}

/** Adds or changes one showing. A clash is named while the time is chosen, before saving. */
export function ShowingForm(props: ShowingFormProps) {
  const { showing, values, hallId, movies, onSaved, onRemoved } = props;
  const { t } = useTranslation(['admin', 'common']);
  const { toast } = useMessages();
  const save = useSaveShowing();
  const remove = useRemoveShowing();
  const [removing, setRemoving] = useState(false);

  const form = useAppForm(
    showing ? showingFormSchema : newShowingSchema,
    values,
    async (output) => {
      const saved = await save.mutateAsync({
        id: showing?.id,
        input: toShowtimeInput(output, hallId),
      });
      toast(t('schedule.saved'));
      onSaved(saved);
    },
    { fixes: t('fix.showing', { returnObjects: true }), staysOpen: true },
  );

  const [movieId = '', day = '', startsAt = ''] = useWatch({
    control: form.control,
    name: ['movieId', 'day', 'startsAt'],
  });
  const movie = movies.find(({ id }) => id === movieId);
  const start = startOf(day, startsAt);
  const around = useScheduleAround(start && toCinemaDate(start));
  const slot =
    start && movie?.durationMin
      ? {
          id: showing?.id,
          hallId,
          startsAt: start,
          endsAt: new Date(new Date(start).getTime() + movie.durationMin * 60_000).toISOString(),
        }
      : undefined;
  const clash = slot && findClash(slot, around.data?.items ?? []);
  const clashText =
    clash &&
    t('schedule.clash', {
      title: movies.find(({ id }) => id === clash.movieId)?.title ?? '',
      time: formatTime(clash.startsAt),
      minutes: CLEANING_MINUTES,
      free: formatTime(clash.hallFreeAt),
    });

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    if (!clash) return form.submit(event);
    event.preventDefault();
    event.currentTarget.querySelector<HTMLElement>('[name="startsAt"]')?.focus();
  };

  const timeField = form.field('startsAt');
  const showable = movies.filter(({ status, id }) => status !== 'ended' || id === values.movieId);
  const sold = showing?.seatsSold ?? 0;

  return (
    <>
      <EditForm
        label={t(showing ? 'schedule.edit' : 'schedule.new')}
        form={{ ...form, submit }}
        save={t(showing ? 'schedule.save' : 'schedule.add')}
        more={
          showing && (
            <>
              <Button look="second" onClick={() => setRemoving(true)}>
                {t('schedule.remove')}
              </Button>
              <p>
                {t('schedule.sold', { sold, total: showing.seatsTotal })}{' '}
                {sold > 0 && t('schedule.soldNote')}
              </p>
            </>
          )
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Select
            boxed
            label={t('schedule.movie')}
            className="sm:col-span-2"
            options={[
              { value: '', label: t('schedule.pickMovie') },
              ...showable.map(({ id, title, durationMin }) => ({
                value: id,
                label: durationMin ? title : t('schedule.noLength', { title }),
              })),
            ]}
            {...form.field('movieId')}
          />
          <Field boxed label={t('schedule.day')} type="date" {...form.field('day')} />
          <Field
            boxed
            label={t('schedule.starts')}
            type="time"
            step={300}
            {...timeField}
            error={timeField.error ?? clashText}
          />
          <Field
            boxed
            readOnly
            tabIndex={-1}
            label={t('schedule.free')}
            value={slot ? formatTime(hallFreeAt(slot)) : '–'}
          />
          <Select
            boxed
            label={t('schedule.format')}
            options={formatSchema.options.map((value) => ({ value, label: value }))}
            {...form.field('format')}
          />
          <Field
            boxed
            label={t('schedule.standard')}
            inputMode="decimal"
            autoComplete="off"
            {...form.field('standard')}
          />
          <Field
            boxed
            label={t('schedule.premium')}
            inputMode="decimal"
            autoComplete="off"
            {...form.field('premium')}
          />
        </div>
        <p role="status" className="sr-only">
          {clashText}
        </p>
      </EditForm>
      {showing && (
        <ConfirmDialog
          open={removing}
          onClose={() => setRemoving(false)}
          title={t('schedule.removeTitle')}
          effect={
            sold > 0 ? t('schedule.removeEffect', { count: sold }) : t('schedule.removeEmpty')
          }
          action={t('schedule.remove')}
          run={async () => {
            const { refundedBookings } = await remove.mutateAsync(showing.id);
            toast(t('schedule.removed', { count: refundedBookings }));
            onRemoved();
          }}
        />
      )}
    </>
  );
}
