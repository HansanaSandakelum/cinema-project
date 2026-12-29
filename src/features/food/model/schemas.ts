import * as z from 'zod';
import { moneySchema } from '@/shared/lib/money';

export const foodCategorySchema = z.enum(['snack', 'drink', 'combo']);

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
