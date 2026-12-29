import {
  invitationSchema,
  pointsChangeSchema,
  staffUpdateSchema,
  type AdminMember,
  type AdminMemberDetail,
  type StaffMember,
} from '@/features/admin';
import { db, nextId } from '../db/store';
import type { MockMember } from '../db/types';
import { addPoints, toBooking } from '../logic/bookings';
import { MockError } from '../server/MockError';
import { byId, route, toFullList, toList } from '../server/route';

const bookingsOf = (member: MockMember) =>
  db().bookings.filter((booking) => booking.memberId === member.id);
function toAdminMember({ earlierVisits, ...member }: MockMember): AdminMember {
  const visits = db().bookings.filter(
    (booking) => booking.memberId === member.id && booking.checkedInAt,
  ).length;
  return { ...member, visits: earlierVisits + visits };
}
const toDetail = (member: MockMember): AdminMemberDetail => ({
  ...toAdminMember(member),
  bookings: bookingsOf(member).map((booking) => toBooking(db(), booking)),
  pointsHistory: db().points[member.id] ?? [],
});

const members = { staff: 'members' } as const;
const memberHandlers = [
  route(
    'get',
    '/admin/members',
    ({ query }) => {
      const q = (query('q') ?? '').toLowerCase().replace(/\s/g, '');
      const matches = db().members.filter((member) =>
        [member.name, member.mobile, member.cardNumber].some((value) =>
          value.toLowerCase().replace(/\s/g, '').includes(q),
        ),
      );
      return toList(matches.map(toAdminMember), query('page'));
    },
    members,
  ),
  route(
    'get',
    '/admin/members/:id',
    ({ param }) => toDetail(byId(db().members, param('id'), 'member')),
    members,
  ),
  route(
    'post',
    '/admin/members/:id/points',
    async ({ param, body }) => {
      const { change, reason } = await body(pointsChangeSchema);
      const member = byId(db().members, param('id'), 'member');
      if (member.points + change < 0) {
        throw new MockError('POINTS_NOT_ENOUGH', 'Points cannot go below zero', {
          change: `This member has ${member.points} points.`,
        });
      }
      addPoints(db(), member, change, reason);
      return toDetail(member);
    },
    members,
  ),
];

const staff = { staff: 'staff' } as const;
const staffHandlers = [
  route('get', '/admin/staff', () => toFullList(db().staff), staff),
  route(
    'post',
    '/admin/staff/invitations',
    async ({ body }) => {
      const input = await body(invitationSchema);
      if (db().staff.some(({ email }) => email === input.email)) {
        throw new MockError('VALIDATION_FAILED', 'Already invited', {
          email: 'This person already has access.',
        });
      }
      const person: StaffMember = { ...input, id: nextId('staff'), status: 'invited' };
      db().staff.push(person);
      return person;
    },
    staff,
  ),
  route(
    'patch',
    '/admin/staff/:id',
    async ({ param, body }) => {
      const changes = await body(staffUpdateSchema);
      const person = byId(db().staff, param('id'), 'person');
      const after = { ...person, ...changes };
      const managers = db().staff.filter(
        ({ id, role, status }) => id !== person.id && role === 'manager' && status === 'active',
      );
      if (managers.length === 0 && (after.role !== 'manager' || after.status !== 'active')) {
        throw new MockError('NOT_ALLOWED', 'At least one manager must stay');
      }
      return Object.assign(person, changes);
    },
    staff,
  ),
];

export const adminPeopleHandlers = [...memberHandlers, ...staffHandlers];
