import type { Hall } from '@/features/hall';
import type { SeatType } from '@/features/showtimes';
import hallPhoto from '@/assets/hall.jpg';

/**
 * SAMPLE LAYOUT. The real one is [ROWS AND SEATS]. This is the only file to change.
 * Nothing in the app may assume this shape: components draw the seat map from the API.
 */
const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const SEATS_PER_ROW = 14;
const AISLE_AFTER = [4, 10];
const PREMIUM_ROWS = ['G', 'H'];
const WHEELCHAIR = ['A1', 'A14'];

export interface LayoutSeat {
  id: string;
  row: string;
  number: number;
  type: SeatType;
  accessible: boolean;
  gapBefore: boolean;
}

export const layout: LayoutSeat[] = ROWS.flatMap((row) =>
  Array.from({ length: SEATS_PER_ROW }, (_, index) => {
    const number = index + 1;
    return {
      id: `${row}${number}`,
      row,
      number,
      type: PREMIUM_ROWS.includes(row) ? 'premium' : 'standard',
      accessible: WHEELCHAIR.includes(`${row}${number}`),
      gapBefore: AISLE_AFTER.includes(index),
    } satisfies LayoutSeat;
  }),
);

export const rowLabels = ROWS;

export const hall: Hall = {
  id: 'hall-1',
  name: 'The hall',
  description: 'One hall. All stars.',
  features: ['Screen width [00 m]', 'Picture [Projector]', 'Sound [Sound system]'],
  seatCount: layout.length,
  accessibleSeatCount: WHEELCHAIR.length,
  photoUrl: hallPhoto,
};
