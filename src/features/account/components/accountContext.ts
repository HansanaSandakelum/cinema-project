import { useOutletContext } from 'react-router';
import type { useMyBookings } from '../api/accountQueries';
import type { Member } from '../model/schemas';
import type { Visits } from '../model/visits';

export interface AccountContext {
  member: Member;
  bookings: ReturnType<typeof useMyBookings>;
  /** Missing until the bookings have arrived. */
  visits: Visits | undefined;
}

/** What the account layout already knows, for the tab that is open inside it. */
export const useAccount = () => useOutletContext<AccountContext>();
