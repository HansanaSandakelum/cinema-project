import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import { adminMemberDetailSchema, adminMemberSchema, type PointsChange } from '../model/schemas';

const path = (id: string) => `/admin/members/${encodeURIComponent(id)}`;

export const findMembers = (q = '', page = 1, signal?: AbortSignal) =>
  apiRequest('/admin/members', { schema: listOf(adminMemberSchema), query: { q, page }, signal });

export const getAdminMember = (id: string, signal?: AbortSignal) =>
  apiRequest(path(id), { schema: adminMemberDetailSchema, signal });

export const changePoints = (id: string, input: PointsChange) =>
  apiRequest(`${path(id)}/points`, {
    method: 'POST',
    body: input,
    schema: adminMemberDetailSchema,
  });
