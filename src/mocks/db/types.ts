import type { AdminFood, ShowtimeInput, StaffMember } from '@/features/admin';
import type { Member, PointsEntry } from '@/features/account';
import type { BookingStatus, Contact, FoodChoice, Hold, Pickup } from '@/features/booking';
import type { Movie } from '@/features/movies';
import type { Offer } from '@/features/offers';
import type { CinemaDate } from '@/shared/lib/dates';
import type { Money } from '@/shared/lib/money';

export interface MockShowtime extends ShowtimeInput {
  id: string;
  endsAt: string;
  /** Seats sold to people who have no booking in the mock data. */
  crowd: string[];
  /** Kept for the bookings that point at it, but no longer on sale. */
  removed?: boolean;
}

export interface MockMember extends Member {
  joinedAt: CinemaDate;
  /** Visits from before the mock data starts. */
  earlierVisits: number;
}

export interface MockBooking {
  reference: string;
  accessToken: string;
  status: BookingStatus;
  showtimeId: string;
  holdId?: string;
  memberId?: string | undefined;
  contact: Contact;
  seats: { id: string; type: 'standard' | 'premium'; price: Money }[];
  food: (FoodChoice & { name: string; price: Money })[];
  pickup?: Pickup | undefined;
  total: Money;
  pointsUsed: number;
  pointsEarned: number;
  createdAt: string;
  checkedInAt?: string;
  refundRequestedAt?: string;
}

/** Everything the mock server knows. Plain JSON, so that it survives a page reload. */
export interface MockState {
  version: number;
  /** The Colombo day it was made. It is made again on a new day. */
  day: CinemaDate;
  counter: number;
  movies: Movie[];
  showtimes: MockShowtime[];
  holds: Hold[];
  bookings: MockBooking[];
  /** Idempotency-Key to booking reference. */
  bookingKeys: Record<string, string>;
  food: AdminFood[];
  offers: (Offer & { timesUsed: number })[];
  members: MockMember[];
  points: Record<string, PointsEntry[]>;
  staff: StaffMember[];
  /** When codes were asked for, by mobile number. */
  codeRequests: Record<string, number[]>;
  reminders: string[];
  giveawayEntries: string[];
  /** Stands in for the httpOnly session cookies. */
  session: { memberId?: string | undefined; staffId?: string | undefined };
}
