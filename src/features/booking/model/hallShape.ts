import type { Seat, SeatMap } from '@/features/showtimes';

type Row = SeatMap['rows'][number];

export const SEAT_GAP = 0.145;
export const AISLE = 0.43;

/** Length of the longest row, counted in seats. It decides how large one seat can be. */
export const rowLength = ({ rows }: SeatMap): number =>
  Math.max(
    1,
    ...rows.map(
      ({ seats }) =>
        seats.length * (1 + SEAT_GAP) + seats.filter(({ gapBefore }) => gapBefore).length * AISLE,
    ),
  );

/** Place in the row, from -1 at the left end to 1 at the right end. */
export const placeInRow = (index: number, seatsInRow: number): number =>
  seatsInRow < 2 ? 0 : (index / (seatsInRow - 1)) * 2 - 1;

/** Place of a seat for the view from it: `side` from -1 to 1, `depth` from 0 (front) to 1. */
export function placeInHall({ rows }: SeatMap, seatId: string) {
  const row = rows.findIndex(({ seats }) => seats.some(({ id }) => id === seatId));
  const seats = rows[row]?.seats ?? [];
  return {
    side: placeInRow(
      Math.max(
        0,
        seats.findIndex(({ id }) => id === seatId),
      ),
      seats.length,
    ),
    depth: rows.length < 2 ? 0 : Math.max(0, row) / (rows.length - 1),
  };
}

export type PartName = 'left' | 'centre' | 'right';
export interface HallPart {
  /** Undefined when the hall has another number of parts than two or three. */
  name: PartName | undefined;
  rows: Row[];
}

/** The hall cut at its aisles, for screens that are too narrow for a whole row. */
export function hallParts({ rows }: SeatMap): HallPart[] {
  const blocks = rows.map(({ seats }) =>
    seats.reduce<Seat[][]>((parts, seat) => {
      const last = parts.at(-1);
      if (!last || seat.gapBefore) parts.push([seat]);
      else last.push(seat);
      return parts;
    }, []),
  );
  const count = Math.max(0, ...blocks.map((parts) => parts.length));
  const names: (PartName | undefined)[] =
    count === 3 ? ['left', 'centre', 'right'] : count === 2 ? ['left', 'right'] : [];
  return Array.from({ length: count }, (_, part) => ({
    name: names[part],
    rows: rows.flatMap(({ label }, index) => {
      const seats = blocks[index]?.[part];
      return seats ? [{ label, seats }] : [];
    }),
  }));
}

export type Direction = 'left' | 'right' | 'up' | 'down';

/** The seat that an arrow key moves to. Up is towards the screen. */
export function neighbour(rows: readonly Row[], from: string, direction: Direction) {
  const rowIndex = rows.findIndex(({ seats }) => seats.some(({ id }) => id === from));
  const seats = rows[rowIndex]?.seats ?? [];
  const index = seats.findIndex(({ id }) => id === from);
  if (direction === 'left') return seats[index - 1]?.id;
  if (direction === 'right') return seats[index + 1]?.id;
  const other = rows[rowIndex + (direction === 'up' ? -1 : 1)]?.seats ?? [];
  const place = placeInRow(index, seats.length);
  const distance = (at: number) => Math.abs(placeInRow(at, other.length) - place);
  return other.map(({ id }, at) => ({ id, away: distance(at) })).sort((a, b) => a.away - b.away)[0]
    ?.id;
}
