import { createContext, use } from 'react';
import type { Movie } from '@/features/movies';
import type { Showtime } from '@/features/showtimes';
import type { Hold } from '../../model/schemas';
import type { Draft } from '../../model/store';

/** What the layout has already loaded and checked for the steps. */
export interface BookingFlow {
  showtime: Showtime;
  movie: Movie;
  draft: Draft;
  /** The seats that are held now. Food and payment never open without it. */
  hold: Hold | undefined;
  /** False while the server is asked whether an earlier hold still counts. */
  holdChecked: boolean;
  /** Asks the server about the hold again, after it refused something. */
  recheckHold: () => void;
}

export const BookingFlowContext = createContext<BookingFlow | null>(null);

export function useBookingFlow(): BookingFlow {
  const flow = use(BookingFlowContext);
  if (!flow) throw new Error('A booking step needs the BookingLayout above it');
  return flow;
}
