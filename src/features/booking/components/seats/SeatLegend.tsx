import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { SeatMap } from '@/features/showtimes';
import { cx } from '@/shared/lib/cx';
import { formatMoney } from '@/shared/lib/money';
import { WheelchairIcon } from '@/shared/ui/icons';
import { allSeats } from '../../model/seatRules';
import { chosenMark, seatColour } from './SeatButton';

/** What the colours mean, with the prices. */
export function SeatLegend({ map, phone = false }: { map: SeatMap; phone?: boolean }) {
  const { t } = useTranslation('booking');
  return (
    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1.5 text-base max-sm:gap-x-4 max-sm:text-[0.9375rem]">
      {map.seatTypes.map(({ type, name, price }) => (
        <Entry key={type} mark={<Seat className={seatColour(type)} />}>
          {name}, {formatMoney(price)}
        </Entry>
      ))}
      <Entry mark={<Seat className={cx('bg-action', chosenMark)} />}>
        {t('seats.legendYours')}
      </Entry>
      <Entry
        mark={
          phone ? (
            <span className="size-1.5 rounded-full bg-line-strong" />
          ) : (
            <Seat className="bg-taken" />
          )
        }
      >
        {t('seats.legendTaken')}
      </Entry>
      {allSeats(map).some(({ accessible }) => accessible) && (
        <Entry mark={<WheelchairIcon />}>{t('seats.legendSpace')}</Entry>
      )}
    </ul>
  );
}

const Seat = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={cx('size-4.5 rounded-t-[34%] rounded-b-[20%]', className)} />
);

const Entry = ({ mark, children }: { mark: ReactNode; children: ReactNode }) => (
  <li className="inline-flex items-center gap-2">
    {mark}
    <span>{children}</span>
  </li>
);
