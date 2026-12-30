import { useAdminMutation, useAdminQuery } from '../../common/adminQueries';
import type { PointsChange } from '../model/schemas';
import { changePoints, findMembers, getAdminMember } from './adminMembersApi';

export const useMembers = (q: string, page: number) =>
  useAdminQuery(['members', 'list', q, page], (signal) => findMembers(q, page, signal), {
    keepOld: true,
  });
export const useAdminMember = (id: string) =>
  useAdminQuery(['members', 'detail', id], (signal) => getAdminMember(id, signal));
export const useChangePoints = () =>
  useAdminMutation(({ id, input }: { id: string; input: PointsChange }) => changePoints(id, input));
