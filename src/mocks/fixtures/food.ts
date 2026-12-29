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

/** Where each photo comes from is in ../food/SOURCES.md. */
const pictures = import.meta.glob<string>('../food/*.{webp,svg}', {
  eager: true,
  import: 'default',
});
const pictureOf = (id: string) => pictures[`../food/${id}.webp`] ?? pictures[`../food/${id}.svg`];

/** Names, prices and stock are samples. */
const rows: Row[] = [
  ['solo-combo', 'Solo combo', 'Salted popcorn, soft drink', 1200, 'combo', 60],
  ['couple-combo', 'Combo for two', 'Butter popcorn, two juices', 2050, 'combo', 60],
  ['nachos-combo', 'Nachos combo', 'Loaded nachos, soft drink', 1450, 'combo', 40],
  ['salted-popcorn', 'Salted popcorn', 'Large tub, to share', 850, 'popcorn', 120],
  ['butter-popcorn', 'Butter popcorn', 'Large tub, warm butter', 950, 'popcorn', 90],
  ['caramel-popcorn', 'Caramel popcorn', 'Medium tub', 950, 'popcorn', 14],
  ['cheese-popcorn', 'Cheese popcorn', 'Medium tub', 1000, 'popcorn', 70],
  ['hot-dog', 'Hot dog', 'With mustard, in a soft bun', 900, 'hot_kitchen', 45],
  ['burger', 'Classic burger', 'Grilled patty, onion and salad', 1400, 'hot_kitchen', 35],
  ['fried-chicken', 'Crispy fried chicken', 'Four pieces, to share', 1500, 'hot_kitchen', 30],
  ['toasted-sandwich', 'Toasted sandwich', 'Cut in two, with salad', 1100, 'hot_kitchen', 40],
  ['loaded-nachos', 'Loaded nachos', 'Cheese, salsa and jalapeño', 1100, 'snack', 46],
  ['chocolate-doughnut', 'Chocolate doughnut', 'Dipped in dark chocolate', 450, 'snack', 50],
  ['fish-buns', 'Fish buns', 'Two, warm from the oven', 500, 'snack', 0],
  ['soft-drink', 'Soft drink', '500 ml, pick at the counter', 450, 'cold_drink', 310],
  ['orange-juice', 'Orange juice', 'Fresh, 300 ml', 700, 'cold_drink', 60],
  ['iced-coffee', 'Iced coffee', 'Sri Lankan, sweet and milky', 600, 'coffee_tea', 80],
  ['cappuccino', 'Cappuccino', 'Hot, with milk foam', 750, 'coffee_tea', 80],
];

export const startFood = (): AdminFood[] =>
  rows.map(([id, name, description, price, category, stock]) => ({
    id,
    name,
    description,
    imageUrl: pictureOf(id),
    price: rupees(price),
    category,
    stock,
    soldAt: 'both',
    available: stock > 0,
  }));
