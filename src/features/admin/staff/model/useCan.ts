import { useStaffMe } from '../api/staffQueries';
import { canUse, type AdminArea } from './access';

/** Whether the person at this computer may open a part of admin. */
export function useCan() {
  const { data: me } = useStaffMe();
  return (area: AdminArea) => me !== undefined && canUse(me.role, area);
}
