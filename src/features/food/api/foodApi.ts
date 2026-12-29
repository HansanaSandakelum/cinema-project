import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import { foodItemSchema } from '../model/schemas';

export const getFood = (signal?: AbortSignal) =>
  apiRequest('/food', { schema: listOf(foodItemSchema), signal });
