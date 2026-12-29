import type { Quote, QuoteInput } from '@/features/booking';
import { pointsForSpend } from '@/features/rewards';
import { addMoney, rupees } from '@/shared/lib/money';
import type { MockBooking, MockMember, MockShowtime, MockState } from '../db/types';
import { layout } from '../fixtures/hall';
import { MockError } from '../server/MockError';

/** A sample code. It takes 10% off. */
export const SAMPLE_PROMO = 'TEST10';

interface Priced {
  quote: Quote;
  seats: MockBooking['seats'];
  food: MockBooking['food'];
}

function priceFood(state: MockState, choices: QuoteInput['food']): MockBooking['food'] {
  return choices.map(({ id, quantity }) => {
    const item = state.food.find((candidate) => candidate.id === id);
    if (!item?.available || (item.stock !== null && item.stock < quantity)) {
      throw new MockError('VALIDATION_FAILED', 'Some food is sold out', {
        [`food.${id}`]: 'This has just sold out. Take it off to carry on.',
      });
    }
    return { id, quantity, name: item.name, price: item.price };
  });
}

function discountFor(code: string | undefined, subtotal: number): number {
  if (!code?.trim()) return 0;
  if (code.trim().toUpperCase() !== SAMPLE_PROMO) {
    throw new MockError('PROMO_INVALID', 'This code is not known', {
      promoCode: 'This code does not work. Check the spelling.',
    });
  }
  return Math.round(subtotal / 10);
}

function pointsFor(wanted: number, member: MockMember | undefined, amount: number): number {
  if (wanted === 0) return 0;
  if (!member) throw new MockError('NOT_SIGNED_IN', 'Sign in to use points');
  if (wanted > member.points) {
    throw new MockError('POINTS_NOT_ENOUGH', 'Not enough points', {
      pointsToUse: `You have ${member.points} points.`,
    });
  }
  return Math.min(wanted, Math.floor(amount / 100));
}

/** The only place where a total is worked out. */
export function priceBooking(
  state: MockState,
  showtime: MockShowtime,
  seatIds: readonly string[],
  input: Omit<QuoteInput, 'holdId'>,
  member: MockMember | undefined,
): Priced {
  const seats = layout
    .filter((seat) => seatIds.includes(seat.id))
    .map(({ id, type }) => ({ id, type, price: showtime.prices[type] }));
  const food = priceFood(state, input.food);

  const seatLines = (['standard', 'premium'] as const).flatMap((type) => {
    const group = seats.filter((seat) => seat.type === type);
    if (group.length === 0) return [];
    const name = type === 'standard' ? 'Standard' : 'Premium';
    return [
      {
        label: `${name}, ${group.map((seat) => seat.id).join(', ')}`,
        amount: addMoney(...group.map((seat) => seat.price)),
      },
    ];
  });
  const foodLines = food.map((item) => ({
    label: `${item.quantity} × ${item.name}`,
    amount: { ...item.price, amount: item.price.amount * item.quantity },
  }));
  const lines = [...seatLines, ...foodLines];

  const subtotal = addMoney(...lines.map((line) => line.amount));
  const discount = discountFor(input.promoCode, subtotal.amount);
  const beforePoints = subtotal.amount - discount;
  const pointsUsed = pointsFor(input.pointsToUse ?? 0, member, beforePoints);

  return {
    seats,
    food,
    quote: {
      lines,
      ...(discount > 0 && { discount: { amount: discount, currency: 'LKR' } }),
      pointsUsed,
      total: addMoney({ amount: beforePoints, currency: 'LKR' }, rupees(-pointsUsed)),
      pointsEarned: member ? pointsForSpend({ amount: beforePoints, currency: 'LKR' }) : 0,
    },
  };
}
