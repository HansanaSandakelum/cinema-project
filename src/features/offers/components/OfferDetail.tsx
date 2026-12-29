import { useTranslation } from 'react-i18next';
import { formatDayMonth, toCinemaDate } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import type { Offer } from '../model/schemas';

export function OfferDetail({ offer }: { offer: Offer }) {
  const { t } = useTranslation('offers');
  const now = useNow(60_000);
  const { startsAt, endsAt } = offer;
  const notes = [
    offer.membersOnly && t('members'),
    startsAt &&
      Date.parse(startsAt) > now &&
      t('from', { date: formatDayMonth(toCinemaDate(startsAt)) }),
    endsAt && t('until', { date: formatDayMonth(toCinemaDate(endsAt)) }),
  ].filter(Boolean);
  return (
    <div key={offer.id} aria-live="polite" className="flex flex-col gap-3.5">
      <p className="motion-seen text-[2.125rem] leading-[1.12] font-medium tracking-[-0.035em] text-action">
        {offer.valueLabel}
      </p>
      <p className="motion-seen max-w-[22em] text-xl leading-[1.4]">{offer.description}</p>
      <p className="motion-seen text-soft">{offer.howItApplies}</p>
      {notes.length > 0 && <p className="motion-seen text-mist">{notes.join('. ')}</p>}
    </div>
  );
}
