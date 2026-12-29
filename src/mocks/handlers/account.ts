import { memberUpdateSchema, type Member } from '@/features/account';
import { codeCheckSchema, codeRequestSchema } from '@/features/auth';
import { toCinemaDate } from '@/shared/lib/dates';
import { db, nextId } from '../db/store';
import type { MockMember } from '../db/types';
import { toBooking } from '../logic/bookings';
import { MockError } from '../server/MockError';
import { requireMember, route, toList } from '../server/route';

/** Every number gets this code on the test site. No SMS is sent. */
export const TEST_CODE = '123456';
const CODES_PER_WINDOW = 5;
const WINDOW = 10 * 60_000;

const toMember = ({ joinedAt: _joinedAt, earlierVisits: _visits, ...member }: MockMember): Member =>
  member;

function joinWith(mobile: string): MockMember {
  const member: MockMember = {
    id: nextId('mem'),
    name: '',
    mobile,
    cardNumber: `0042 ${String(118 + db().members.length)}`,
    points: 0,
    notifyNewTickets: false,
    joinedAt: toCinemaDate(new Date()),
    earlierVisits: 0,
  };
  db().members.push(member);
  return member;
}

export const accountHandlers = [
  route('post', '/auth/code', async ({ body }) => {
    const { mobile } = await body(codeRequestSchema);
    const recent = (db().codeRequests[mobile] ?? []).filter((at) => at > Date.now() - WINDOW);
    if (recent.length >= CODES_PER_WINDOW) {
      throw new MockError('RATE_LIMITED', 'Too many codes for this number');
    }
    db().codeRequests[mobile] = [...recent, Date.now()];
  }),
  route('post', '/auth/verify', async ({ body }) => {
    const { mobile, code } = await body(codeCheckSchema);
    if (!db().codeRequests[mobile] || code !== TEST_CODE) {
      throw new MockError('VALIDATION_FAILED', 'Wrong code', {
        code: 'This code is not right. Check the SMS, or ask for a new code.',
      });
    }
    const member =
      db().members.find((candidate) => candidate.mobile === mobile) ?? joinWith(mobile);
    db().session.memberId = member.id;
    return toMember(member);
  }),
  route('post', '/auth/sign-out', () => {
    db().session.memberId = undefined;
  }),

  route('get', '/me', () => toMember(requireMember())),
  route('patch', '/me', async ({ body }) => {
    const changes = await body(memberUpdateSchema);
    return toMember(Object.assign(requireMember(), changes));
  }),
  route('get', '/me/bookings', ({ query }) => {
    const member = requireMember();
    const own = db()
      .bookings.filter((booking) => booking.memberId === member.id)
      .map((booking) => toBooking(db(), booking))
      .sort((a, b) => b.showtime.startsAt.localeCompare(a.showtime.startsAt));
    return toList(own, query('page'));
  }),
  route('get', '/me/points', ({ query }) =>
    toList(db().points[requireMember().id] ?? [], query('page')),
  ),
];
