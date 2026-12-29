import { useTranslation } from 'react-i18next';
import type { SeatMap } from '@/features/showtimes';
import { placeInHall } from '../../model/hallShape';
import { allSeats } from '../../model/seatRules';
import { useSeatKind } from './SeatButton';

interface SeatViewProps {
  map: SeatMap;
  seatId: string;
  posterUrl: string | undefined;
}

/** How large the screen looks from a seat: smaller from the back, turned from the side. */
export function SeatView({ map, seatId, posterUrl }: SeatViewProps) {
  const { t } = useTranslation('booking');
  const kindOf = useSeatKind(map);
  const seat = allSeats(map).find(({ id }) => id === seatId);
  if (!seat) return null;
  const { side, depth } = placeInHall(map, seatId);
  const view = `translateX(${-10 * side}px) rotateY(${-24 * side}deg) scale(${1.12 - 0.52 * depth})`;
  return (
    <div>
      <div
        aria-hidden="true"
        className="relative h-44 overflow-hidden bg-strip perspective-[520px]"
      >
        <div
          style={{ transform: view }}
          className="absolute top-5 left-1/2 -ml-37.5 h-29.5 w-75 bg-raised transition-transform duration-700 ease-out-soft"
        >
          {posterUrl && (
            <img src={posterUrl} alt="" className="size-full object-cover object-[50%_40%]" />
          )}
        </div>
        <div className="absolute inset-x-[-10px] -bottom-3.5 flex gap-1.5">
          {Array.from({ length: 7 }, (_, index) => (
            <span key={index} className="h-10.5 flex-1 rounded-t-xl bg-page" />
          ))}
        </div>
      </div>
      <p className="mt-2.5">
        <span className="font-semibold">{t('seats.view', { seat: seatId })}</span>
        <span className="block text-mist first-letter:uppercase">{kindOf(seat)}</span>
        <span className="block text-[0.9375rem] text-soft">{t('seats.viewNote')}</span>
      </p>
    </div>
  );
}
