import * as z from 'zod';
import { foodItemSchema } from '@/features/food';

export const adminFoodSchema = foodItemSchema.extend({
  /** Portions left. Null means there is no limit. */
  stock: z.int().min(0).nullable(),
  soldAt: z.enum(['online', 'counter', 'both']),
});
/** `available` is worked out from `onSale` and the stock. */
export const foodInputSchema = adminFoodSchema
  .omit({ id: true, available: true })
  .extend({ onSale: z.boolean() });
export const foodUpdateSchema = foodInputSchema.partial();

export type AdminFood = z.infer<typeof adminFoodSchema>;
export type FoodInput = z.infer<typeof foodInputSchema>;
export type FoodUpdate = z.infer<typeof foodUpdateSchema>;
