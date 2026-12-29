import { apiRequest } from '@/shared/api/client';
import { listOf } from '@/shared/api/list';
import { staffMemberSchema, type Invitation, type StaffUpdate } from '../model/schemas';

export const getStaffMe = (signal?: AbortSignal) =>
  apiRequest('/admin/me', { schema: staffMemberSchema, signal });

export const getStaff = (signal?: AbortSignal) =>
  apiRequest('/admin/staff', { schema: listOf(staffMemberSchema), signal });

export const inviteStaff = (input: Invitation) =>
  apiRequest('/admin/staff/invitations', {
    method: 'POST',
    body: input,
    schema: staffMemberSchema,
  });

export const updateStaff = (id: string, changes: StaffUpdate) =>
  apiRequest(`/admin/staff/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: changes,
    schema: staffMemberSchema,
  });
