import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { Stepper } from '@/shared/ui/Stepper';

interface TicketCountProps {
  count: number;
  onChange: (count: number) => void;
}

/** The number of tickets beside the map. One more finds the next seat, one less gives one back. */
export function TicketCount({ count, onChange }: TicketCountProps) {
  const { t } = useTranslation('booking');
  return (
    <div className="flex items-center gap-4 max-sm:justify-between">
      <span aria-hidden="true" className="font-semibold">
        {t('tickets.label')}
      </span>
      <Stepper
        item={t('tickets.item')}
        value={count}
        onChange={onChange}
        max={site.maxSeatsPerBooking}
      />
    </div>
  );
}
