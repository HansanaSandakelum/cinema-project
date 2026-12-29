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
    <div className="flex w-95 shrink-0 gap-4 max-[80rem]:w-52 max-[80rem]:flex-col max-[80rem]:gap-1.5">
      <div
        aria-hidden="true"
        className="relative h-32 w-52 shrink-0 overflow-hidden bg-strip perspective-[520px]"
      >
        <div
          style={{ transform: view }}
          className="absolute top-3 left-1/2 -ml-24 h-19 w-48 bg-raised transition-transform duration-700 ease-out-soft"
        >
          {posterUrl && (
            <img src={posterUrl} alt="" className="size-full object-cover object-[50%_40%]" />
          )}
        </div>
        <div className="absolute inset-x-[-10px] -bottom-3.5 flex gap-1">
          {Array.from({ length: 7 }, (_, index) => (
            <span key={index} className="h-8 flex-1 rounded-t-xl bg-page" />
          ))}
        </div>
      </div>
      <p className="leading-snug">
        <span className="font-semibold">{t('seats.view', { seat: seatId })}</span>
        <span className="block text-mist first-letter:uppercase">{kindOf(seat)}</span>
        <span className="mt-1 block text-[0.9375rem] text-soft max-[80rem]:hidden">
          {t('seats.viewNote')}
        </span>
      </p>
    </div>
  );
}
