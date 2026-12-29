import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { SeatMap } from '@/features/showtimes';
import { cx } from '@/shared/lib/cx';
import {
  AISLE,
  neighbour,
  placeInRow,
  rowLength,
  SEAT_GAP,
  type Direction,
} from '../../model/hallShape';
import { SeatButton, useSeatKind } from './SeatButton';

const arrows: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

export interface SeatMapViewProps {
  map: SeatMap;
  /** The rows to draw: the whole hall, or one part of it on a phone. */
  rows: SeatMap['rows'];
  chosen: readonly string[];
  onToggle: (id: string) => void;
  /** The free seat under the mouse or the focus. Undefined for a taken seat, or for none. */
  onLook: (id: string | undefined) => void;
  phone?: boolean;
}

/** The rows of seats, drawn from the seat map of the API. On a wide screen they bend to the screen. */
export function SeatMapView({ map, rows, chosen, onToggle, onLook, phone }: SeatMapViewProps) {
  const { t } = useTranslation('booking');
  const kindOf = useSeatKind(map);
  const box = useRef<HTMLDivElement>(null);
  const [lastFocus, setLastFocus] = useState<string>();
  const ids = rows.flatMap(({ seats }) => seats.map(({ id }) => id));
  const tabStop = [lastFocus, ...chosen, ids[0]].find((id) => id !== undefined && ids.includes(id));

  const move = (event: KeyboardEvent) => {
    const direction = arrows[event.key];
    const from = (event.target as HTMLElement).dataset.seat;
    if (!direction || !from) return;
    event.preventDefault();
    const next = neighbour(rows, from, direction);
    box.current?.querySelector<HTMLElement>(`[data-seat="${CSS.escape(next ?? '')}"]`)?.focus();
  };

  const size = phone
    ? 'max(2.75rem, min(2.875rem, calc((100cqw - 4.5rem) / 6)))'
    : `max(var(--least), min(calc((100cqw - 6rem) / ${rowLength(map)}), calc(42vh / ${rows.length})))`;

  return (
    <div className="@container w-full overflow-x-auto">
      <div
        ref={box}
        role="group"
        aria-label={t('seats.map')}
        onKeyDown={move}
        onMouseLeave={() => onLook(undefined)}
        onBlur={() => onLook(undefined)}
        style={{ '--seat': size } as CSSProperties}
        className={cx(
          'mx-auto flex w-max flex-col [--least:1.5rem] pointer-coarse:[--least:2.75rem]',
          phone ? 'gap-1.5 p-1.5' : 'gap-[min(.45vw,1vh)] px-2 pt-[2.2vw] pb-2',
        )}
      >
        {rows.map(({ label, seats }, rowIndex) => {
          const before = rows[rowIndex - 1]?.seats[0];
          const isNewType = before !== undefined && before.type !== seats[0]?.type;
          const rowName = (
            <span
              aria-hidden="true"
              className={cx(
                'shrink-0 text-center text-mist',
                phone ? 'w-4 text-sm' : 'w-7 -translate-y-[1.7vw]',
              )}
            >
              {label}
            </span>
          );
          return (
            <div
              key={label}
              style={
                {
                  '--delay': `${rowIndex * 55}ms`,
                  gap: phone ? '0.3rem' : `calc(var(--seat) * ${SEAT_GAP})`,
                } as CSSProperties
              }
              className={cx('motion-seen flex items-center justify-center', isNewType && 'mt-2.5')}
            >
              {rowName}
              {seats.map((seat, index) => {
                const x = placeInRow(index, seats.length);
                return (
                  <span
                    key={seat.id}
                    style={
                      phone
                        ? undefined
                        : {
                            transform: `translateY(${-1.7 * x * x}vw) rotate(${-7 * x}deg)`,
                            marginLeft: seat.gapBefore ? `calc(var(--seat) * ${AISLE})` : undefined,
                          }
                    }
                  >
                    <SeatButton
                      seat={seat}
                      label={t('seats.seat', {
                        row: label,
                        number: seat.number,
                        kind: kindOf(seat),
                      })}
                      isChosen={chosen.includes(seat.id)}
                      isTabStop={seat.id === tabStop}
                      small={phone ?? false}
                      onToggle={() => onToggle(seat.id)}
                      onLook={() => {
                        setLastFocus(seat.id);
                        onLook(seat.status === 'free' ? seat.id : undefined);
                      }}
                    />
                  </span>
                );
              })}
              {rowName}
            </div>
          );
        })}
      </div>
    </div>
  );
}
