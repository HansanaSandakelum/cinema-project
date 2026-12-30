import { useAdminMutation, useAdminQuery } from '../../common/adminQueries';
import type { StaffUpdate } from '../model/schemas';
import { getStaff, getStaffMe, inviteStaff, updateStaff } from './staffApi';

/** The person at this computer. A change of role shows within minutes, or on coming back. */
export const useStaffMe = () => useAdminQuery(['me'], getStaffMe, { refetchInterval: 5 * 60_000 });
export const useStaff = () => useAdminQuery(['staff'], getStaff);
export const useInviteStaff = () => useAdminMutation(inviteStaff);
export const useUpdateStaff = () =>
  useAdminMutation(({ id, changes }: { id: string; changes: StaffUpdate }) =>
    updateStaff(id, changes),
  );
