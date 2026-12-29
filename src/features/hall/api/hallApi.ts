import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import { hallSchema } from '../model/schemas';

/** Returns one hall for now. */
export const getHalls = (signal?: AbortSignal) =>
  apiRequest('/halls', { schema: listOf(hallSchema), signal });
