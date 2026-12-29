import { useTranslation } from 'react-i18next';
import { priceOf } from '../../model/seatRules';
import type { Seat, SeatMap } from '@/features/showtimes';
import { cx } from '@/shared/lib/cx';
import { formatMoney } from '@/shared/lib/money';
import { WheelchairIcon } from '@/shared/ui/icons';

/** "Standard, Rs 1,200" */
export function useSeatKind(map: SeatMap) {
  const { t } = useTranslation('booking');
  return (seat: Seat) => {
    if (seat.status !== 'free') return t('seats.kindTaken');
    const type = map.seatTypes.find((one) => one.type === seat.type)?.name ?? '';
    const price = formatMoney(priceOf(map, seat));
    return t(seat.accessible ? 'seats.kindAccessible' : 'seats.kindFree', { type, price });
  };
}

export const seatColour = (type: Seat['type']) =>
  type === 'premium' ? 'bg-highlight text-ink' : 'bg-seat text-text';

/** A white edge and a glow, so that the own seats are found at once, also without colour. */
export const chosenMark = 'ring-2 ring-text shadow-[0_0_1.75rem_0.25rem] shadow-action/55';

interface SeatButtonProps {
  seat: Seat;
  label: string;
  isChosen: boolean;
  /** Only one seat takes part in the Tab order. The arrow keys do the rest. */
  isTabStop: boolean;
  /** On a phone, taken seats shrink to a dot. */
  small?: boolean;
  onToggle: () => void;
  onLook: () => void;
}

/** One seat. Taken seats can be reached with the keyboard, so that the row makes sense. */
export function SeatButton(props: SeatButtonProps) {
  const { seat, label, isChosen, isTabStop, small, onToggle, onLook } = props;
  const isTaken = seat.status !== 'free';
  return (
    <button
      type="button"
      data-seat={seat.id}
      aria-label={label}
      aria-pressed={isChosen}
      aria-disabled={isTaken || undefined}
      tabIndex={isTabStop ? 0 : -1}
      onClick={isTaken ? undefined : onToggle}
      onMouseEnter={onLook}
      onFocus={onLook}
      className={cx(
        'block size-(--seat) shrink-0',
        isChosen && 'relative z-1',
        isTaken && 'cursor-default!',
      )}
    >
      <span
        className={cx(
          'flex size-full items-center justify-center text-[clamp(0.6875rem,calc(var(--seat)*0.36),1.125rem)] font-semibold tabular-nums transition-[background-color,color,transform] duration-300 ease-out-soft',
          small ? 'rounded-[28%]' : 'rounded-t-[34%] rounded-b-[20%]',
          isTaken
            ? cx('text-transparent', small ? 'scale-[.13] rounded-full bg-line-strong' : 'bg-taken')
            : isChosen
              ? cx('motion-pop bg-action text-ink', chosenMark)
              : cx(seatColour(seat.type), !small && 'hover:scale-112'),
        )}
      >
        {!isTaken &&
          (seat.accessible && !isChosen ? (
            <WheelchairIcon width="60%" height="60%" />
          ) : (
            seat.number
          ))}
      </span>
    </button>
  );
}
