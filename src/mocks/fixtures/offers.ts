import type { Offer } from '@/features/offers';
import { fromCinemaTime } from '@/shared/lib/dates';

const endOf = (date: string) => fromCinemaTime(date, 23 * 60 + 59);

export const GIVEAWAY_ID = 'win-ice-age-seats';

export const startOffers = (): (Offer & { timesUsed: number })[] => [
  {
    id: 'weekday-mornings',
    title: 'Weekday mornings',
    valueLabel: '[X]% off tickets',
    description: 'Every show that starts before noon, Monday to Thursday.',
    howItApplies: 'Applied for you at checkout',
    endsAt: endOf('2027-03-31'),
    membersOnly: false,
    timesUsed: 212,
  },
  {
    id: 'family-of-four',
    title: 'Family of four',
    valueLabel: 'Rs [price]',
    description: 'Four tickets, two large popcorns and four soft drinks in one price.',
    howItApplies: 'Choose it on the food step',
    membersOnly: false,
    timesUsed: 88,
  },
  {
    id: 'student-tuesday',
    title: 'Student Tuesday',
    valueLabel: 'Rs [price] a ticket',
    description: 'Bring a valid student card to the door. One ticket per card.',
    howItApplies: 'Use code STUDENT',
    endsAt: endOf('2027-06-30'),
    membersOnly: false,
    timesUsed: 140,
  },
  {
    id: 'birthday-month',
    title: 'Birthday month',
    valueLabel: 'A free popcorn',
    description: 'Members get it with bonus points, any day of their birthday month.',
    howItApplies: 'Added to your account',
    membersOnly: true,
    timesUsed: 36,
  },
  {
    id: 'bank-card-weekends',
    title: 'Bank card weekends',
    valueLabel: '[X]% off with [bank]',
    description: 'Pay with a partner bank’s card on Saturday or Sunday, for up to four tickets.',
    howItApplies: 'Pay with the partner card',
    startsAt: fromCinemaTime('2027-01-09', 0),
    membersOnly: false,
    timesUsed: 0,
  },
  {
    id: GIVEAWAY_ID,
    title: 'Win Ice Age seats',
    valueLabel: 'Two seats at the first show',
    description: 'Ten members will be picked and told by SMS on 29 January.',
    howItApplies: 'Members only',
    endsAt: endOf('2027-01-29'),
    membersOnly: true,
    timesUsed: 64,
  },
];
