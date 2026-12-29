import { apiRequest } from '@/shared/api/client';
import type { CinemaDate } from '@/shared/lib/dates';
import { adminTodaySchema } from '../model/schemas';

export const getToday = (date: CinemaDate, signal?: AbortSignal) =>
  apiRequest('/admin/today', { schema: adminTodaySchema, query: { date }, signal });
