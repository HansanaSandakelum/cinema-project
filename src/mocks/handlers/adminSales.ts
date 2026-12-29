import {
  foodInputSchema,
  foodUpdateSchema,
  offerInputSchema,
  offerUpdateSchema,
  type AdminFood,
  type AdminOffer,
} from '@/features/admin';
import { db, nextId } from '../db/store';
import type { MockState } from '../db/types';
import { byId, route, toFullList } from '../server/route';

const food = { staff: 'food' } as const;
const isAvailable = (onSale: boolean, stock: number | null) =>
  onSale && (stock === null || stock > 0);
const foodHandlers = [
  route('get', '/admin/food', () => toFullList(db().food), food),
  route(
    'post',
    '/admin/food',
    async ({ body }) => {
      const { onSale, ...input } = await body(foodInputSchema);
      const available = isAvailable(onSale, input.stock);
      const item: AdminFood = { ...input, id: nextId('food'), available };
      db().food.push(item);
      return item;
    },
    food,
  ),
  route(
    'patch',
    '/admin/food/:id',
    async ({ param, body }) => {
      const { onSale, ...changes } = await body(foodUpdateSchema);
      const item = byId(db().food, param('id'), 'item');
      // New stock puts a sold-out item back on sale, unless staff took it off.
      const wasOnSale = item.available || item.stock === 0;
      Object.assign(item, changes);
      item.available = isAvailable(onSale ?? wasOnSale, item.stock);
      return item;
    },
    food,
  ),
];

function toAdminOffer(offer: MockState['offers'][number]): AdminOffer {
  const now = new Date().toISOString();
  const ended = offer.endsAt !== undefined && offer.endsAt <= now;
  const waiting = offer.startsAt !== undefined && offer.startsAt > now;
  return { ...offer, state: ended ? 'ended' : waiting ? 'scheduled' : 'live' };
}

const offers = { staff: 'offers' } as const;
const offerHandlers = [
  route('get', '/admin/offers', () => toFullList(db().offers.map(toAdminOffer)), offers),
  route(
    'post',
    '/admin/offers',
    async ({ body }) => {
      const offer = { ...(await body(offerInputSchema)), id: nextId('offer'), timesUsed: 0 };
      db().offers.push(offer);
      return toAdminOffer(offer);
    },
    offers,
  ),
  route(
    'patch',
    '/admin/offers/:id',
    async ({ param, body }) => {
      const changes = await body(offerUpdateSchema);
      return toAdminOffer(Object.assign(byId(db().offers, param('id'), 'offer'), changes));
    },
    offers,
  ),
];

export const adminSalesHandlers = [...foodHandlers, ...offerHandlers];
