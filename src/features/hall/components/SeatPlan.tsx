import type { CSSProperties } from 'react';
import type { SeatMap } from '@/features/showtimes';
import { cx } from '@/shared/lib/cx';
import type { Zone } from '../model/zones';

const GAP = 0.19;
const AISLE = 0.46;

const colourOf = ({ id }: Zone) =>
  id === 'premium' ? 'bg-highlight' : id === 'wheelchair' ? 'bg-action' : 'bg-seat';

/** Every seat as a small tile. The seats of the chosen zone light up from the middle outwards. */
export function SeatPlan({ map, zone, label }: { map: SeatMap; zone: Zone; label: string }) {
  // The widest row, counted in seats, decides how large one seat can be.
  const widest = Math.max(
    ...map.rows.map(
      ({ seats }) =>
        seats.length * (1 + GAP) + seats.filter(({ gapBefore }) => gapBefore).length * AISLE,
    ),
  );
  return (
    <div role="img" aria-label={label} className="@container w-full lg:w-[56vw]">
      <svg viewBox="0 0 600 40" className="mb-[4cqw] block w-full" aria-hidden="true">
        <path
          d="M40 34 Q300 4 560 34"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <div
        className="flex flex-col gap-[calc(var(--seat)*0.2)]"
        style={{ '--seat': `calc(100cqw / ${widest})` } as CSSProperties}
      >
        {map.rows.map(({ label: row, seats }, rowIndex) => (
          <div key={row} className="flex justify-center gap-[calc(var(--seat)*0.19)]">
            {seats.map((seat, index) => (
              <span
                key={seat.id}
                style={{
                  transitionDelay: `${Math.abs(index - (seats.length - 1) / 2) * 18 + rowIndex * 20}ms`,
                }}
                className={cx(
                  'size-(--seat) rounded-[28%] transition-colors duration-500',
                  seat.gapBefore && 'ml-[calc(var(--seat)*0.46)]',
                  zone.seatIds.has(seat.id) ? colourOf(zone) : 'bg-taken',
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
