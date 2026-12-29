import type { AdminFood } from '@/features/admin';
import { rupees } from '@/shared/lib/money';

type Row = [
  id: string,
  name: string,
  description: string,
  price: number,
  category: AdminFood['category'],
  stock: number,
];

/** The drawings from the design. */
const pictures = import.meta.glob<string>('../food/*.svg', { eager: true, import: 'default' });

/** Prices and stock from the design. They are samples. */
const rows: Row[] = [
  ['salted-popcorn', 'Salted popcorn', 'Large tub, to share', 850, 'snack', 120],
  ['caramel-popcorn', 'Caramel popcorn', 'Medium tub', 950, 'snack', 14],
  ['soft-drink', 'Soft drink', '500 ml, choose at the counter', 450, 'drink', 310],
  ['loaded-nachos', 'Loaded nachos', 'Cheese, salsa and jalapeño', 1100, 'snack', 46],
  ['fish-buns', 'Fish buns', 'Two, warm from the oven', 500, 'snack', 0],
  ['iced-coffee', 'Iced coffee', 'Sri Lankan style, sweet and milky', 600, 'drink', 80],
];

export const startFood = (): AdminFood[] =>
  rows.map(([id, name, description, price, category, stock]) => ({
    id,
    name,
    description,
    imageUrl: pictures[`../food/${id}.svg`],
    price: rupees(price),
    category,
    stock,
    soldAt: 'both',
    available: stock > 0,
  }));
