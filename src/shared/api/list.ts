import * as z from 'zod';

/** Every list endpoint answers in this shape. */
export const listOf = <Item extends z.ZodType>(item: Item) =>
  z.object({
    items: z.array(item),
    page: z.int().min(1),
    pageSize: z.int().min(1),
    total: z.int().min(0),
  });

export interface List<Item> {
  items: Item[];
  page: number;
  pageSize: number;
  total: number;
}
