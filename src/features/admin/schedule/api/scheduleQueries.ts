import { addDays, type CinemaDate } from '@/shared/lib/dates';
import { useAdminMutation, useAdminQuery } from '../../common/adminQueries';
import type { ShowtimeInput } from '../model/schemas';
import { addShowtime, copyWeek, getSchedule, removeShowtime, updateShowtime } from './scheduleApi';

const useSchedule = (from: CinemaDate, to: CinemaDate, enabled = true) =>
  useAdminQuery(['showtimes', from, to], (signal) => getSchedule(from, to, signal), { enabled });

export const useScheduleWeek = (from: CinemaDate) => useSchedule(from, addDays(from, 6));

/** The day before and after count too: a late show ends after midnight. */
export const useScheduleAround = (day: CinemaDate | undefined) =>
  useSchedule(day ? addDays(day, -1) : '', day ? addDays(day, 1) : '', day !== undefined);

export const useSaveShowing = () =>
  useAdminMutation(({ id, input }: { id: string | undefined; input: ShowtimeInput }) =>
    id ? updateShowtime(id, input) : addShowtime(input),
  );
export const useRemoveShowing = () => useAdminMutation(removeShowtime);
export const useCopyWeek = () => useAdminMutation(copyWeek);
