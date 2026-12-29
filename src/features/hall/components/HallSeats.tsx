import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SeatMap } from '@/features/showtimes';
import { formatMoney } from '@/shared/lib/money';
import { BigWordList } from '@/shared/ui/BigWordList';
import { hallZones, type Zone, type ZoneId } from '../model/zones';
import { SeatPlan } from './SeatPlan';

/** "Where will you sit?" beside the seat plan. */
export function HallSeats({ map }: { map: SeatMap }) {
  const { t } = useTranslation('hall');
  const [picked, setPicked] = useState<ZoneId>('middle');
  const zones = hallZones(map);
  const zone = zones.find(({ id }) => id === picked) ?? zones[0];
  if (!zone) return null;

  const where = ({ id, places }: Zone) => {
    if (id === 'wheelchair') {
      return t('spaces', { ids: new Intl.ListFormat('en').format(places) });
    }
    const ends = { from: places[0] ?? '', to: places.at(-1) ?? '' };
    return t(places.length === 1 ? 'row' : places.length === 2 ? 'twoRows' : 'rows', ends);
  };

  return (
    <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-[5vw]">
      <div className="min-w-0 flex-1">
        <h2 className="mb-3.5 font-medium text-soft">{t('where')}</h2>
        <BigWordList
          label={t('where')}
          options={zones.map(({ id }) => ({ value: id, label: t(`zones.${id}.name`) }))}
          value={zone.id}
          onChange={setPicked}
          selectOnHover
        />
        <p aria-live="polite" className="mt-4.5 min-h-[5.6em] max-w-[24em] text-xl leading-[1.4]">
          {t(`zones.${zone.id}.text`, { where: where(zone), price: formatMoney(zone.price) })}
        </p>
      </div>
      <SeatPlan map={map} zone={zone} label={t('plan', { zone: t(`zones.${zone.id}.name`) })} />
    </div>
  );
}
