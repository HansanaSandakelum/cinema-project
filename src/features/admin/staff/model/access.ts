import type { StaffRole } from './schemas';

export type AdminArea =
  'today' | 'schedule' | 'movies' | 'bookings' | 'food' | 'offers' | 'members' | 'staff';

const areas: Record<Exclude<StaffRole, 'manager'>, readonly AdminArea[]> = {
  scheduler: ['today', 'schedule', 'movies'],
  box_office: ['today', 'bookings'],
  kitchen: ['today', 'food'],
  marketing: ['today', 'offers', 'movies'],
};

/**
 * What a role may open. This only keeps the menu tidy. The server is what enforces it.
 * Marketing can open movies, because "feature on the home page" is set there.
 */
export const canUse = (role: StaffRole, area: AdminArea): boolean =>
  role === 'manager' || areas[role].includes(area);
