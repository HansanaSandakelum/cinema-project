import * as z from 'zod';
import { foodCategorySchema } from '@/features/food';
import type { StatusTone } from '@/shared/ui/StatusTag';
import { priceInput, priceText, wholeNumberInput } from '../../common/inputs';
import { adminFoodSchema, type AdminFood } from './schemas';

/** Below this many portions an item is "running low". */
export const LOW_STOCK = 20;

export const soldAtOptions = adminFoodSchema.shape.soldAt.options;
export const foodFormSchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim(),
  category: foodCategorySchema,
  price: priceInput,
  /** Empty means no limit. */
  stock: wholeNumberInput(0),
  soldAt: adminFoodSchema.shape.soldAt,
  onSale: z.boolean(),
});
export type FoodValues = z.input<typeof foodFormSchema>;

/** An item at zero stock is still on sale: it comes back when new stock arrives. */
export const isOnSale = ({ available, stock }: AdminFood): boolean => available || stock === 0;

export const foodValues = (item?: AdminFood): FoodValues => ({
  name: item?.name ?? '',
  description: item?.description ?? '',
  category: item?.category ?? 'snack',
  price: priceText(item?.price),
  stock: item?.stock === null || !item ? '' : String(item.stock),
  soldAt: item?.soldAt ?? 'both',
  onSale: item ? isOnSale(item) : true,
});

export type FoodState = 'on_sale' | 'low' | 'sold_out' | 'off';
export function foodState({ available, stock }: AdminFood): FoodState {
  if (stock === 0) return 'sold_out';
  if (!available) return 'off';
  return stock !== null && stock < LOW_STOCK ? 'low' : 'on_sale';
}
export const foodTone: Record<FoodState, StatusTone> = {
  on_sale: 'neutral',
  low: 'highlight',
  sold_out: 'danger',
  off: 'light',
};
