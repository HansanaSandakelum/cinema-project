import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import { adminFoodSchema, type FoodInput, type FoodUpdate } from '../model/schemas';

export const getAdminFood = (signal?: AbortSignal) =>
  apiRequest('/admin/food', { schema: listOf(adminFoodSchema), signal });

export const addFood = (input: FoodInput) =>
  apiRequest('/admin/food', { method: 'POST', body: input, schema: adminFoodSchema });

export const updateFood = (id: string, changes: FoodUpdate) =>
  apiRequest(`/admin/food/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: changes,
    schema: adminFoodSchema,
  });
