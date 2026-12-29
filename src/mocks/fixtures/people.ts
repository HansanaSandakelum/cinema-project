import type { StaffMember } from '@/features/admin';
import { addDays, type CinemaDate } from '@/shared/lib/dates';
import type { MockMember } from '../db/types';

/** Names from the design. Numbers and addresses are made up and cannot reach anyone. */
const members: [name: string, card: string, daysAgo: number, visits: number, points: number][] = [
  ['Nadeesha P.', '0042 118', 56, 4, 640],
  ['Ruwan S.', '0042 093', 61, 6, 1180],
  ['Fathima R.', '0042 077', 64, 3, 412],
  ['Dinesh K.', '0042 061', 69, 2, 108],
  ['Amaya J.', '0042 040', 75, 9, 1905],
  ['Kavya N.', '0042 022', 77, 5, 733],
];

export const startMembers = (today: CinemaDate): MockMember[] =>
  members.map(([name, cardNumber, daysAgo, visits, points], index) => ({
    id: `mem-${index + 1}`,
    name,
    mobile: `+9477000000${index + 1}`,
    email: `${name.split(' ')[0]?.toLowerCase()}@example.com`,
    cardNumber,
    points,
    notifyNewTickets: index % 2 === 0,
    joinedAt: addDays(today, -daysAgo),
    earlierVisits: visits,
  }));

const staff: [name: string, role: StaffMember['role']][] = [
  ['Ishara F.', 'manager'],
  ['Malith G.', 'scheduler'],
  ['Sanduni A.', 'box_office'],
  ['Pradeep V.', 'kitchen'],
  ['Zara H.', 'marketing'],
];

export const startStaff = (now: Date): StaffMember[] =>
  staff.map(([name, role], index) => ({
    id: `staff-${index + 1}`,
    name,
    role,
    email: `${name.split(' ')[0]?.toLowerCase()}@example.com`,
    status: 'active',
    lastSignedInAt: new Date(now.getTime() - index * 5 * 3_600_000).toISOString(),
  }));
