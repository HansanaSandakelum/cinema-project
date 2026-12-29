import * as z from 'zod';
import { moneySchema } from '@/shared/lib/money';

/** The tabs of the menu, in the order the website shows them. */
export const foodCategorySchema = z.enum([
  'combo',
  'popcorn',
  'hot_kitchen',
  'snack',
  'cold_drink',
  'coffee_tea',
]);
export type FoodCategory = z.infer<typeof foodCategorySchema>;

export const foodItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string(),
  price: moneySchema,
  imageUrl: z.string().optional(),
  category: foodCategorySchema,
  /** False when it is sold out. The website then hides it. */
  available: z.boolean(),
});
export type FoodItem = z.infer<typeof foodItemSchema>;
