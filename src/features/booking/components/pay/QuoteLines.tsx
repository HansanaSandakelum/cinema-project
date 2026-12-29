import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { formatMoney, rupees, type Money } from '@/shared/lib/money';
import { RollingNumber } from '@/shared/ui/RollingNumber';
import type { Quote } from '../../model/schemas';

const taken = ({ amount, currency }: Money): Money => ({ amount: -amount, currency });

/** One line for each part of the price, and the total. */
export function QuoteLines({ quote, isCurrent }: { quote: Quote; isCurrent: boolean }) {
  const { t } = useTranslation('booking');
  const { lines, discount, pointsUsed, total, pointsEarned } = quote;
  const rows = [
    ...lines,
    ...(discount ? [{ label: t('pay.discount'), amount: taken(discount) }] : []),
    ...(pointsUsed > 0
      ? [{ label: t('pay.points', { count: pointsUsed }), amount: rupees(-pointsUsed) }]
      : []),
  ];
  return (
    <div className={cx('transition-opacity', !isCurrent && 'opacity-60')}>
      <dl aria-label={t('order.prices')}>
        {rows.map(({ label, amount }) => (
          <div key={label} className="motion-seen flex justify-between gap-4 py-1.5">
            <dt>{label}</dt>
            <dd className="whitespace-nowrap tabular-nums">{formatMoney(amount)}</dd>
          </div>
        ))}
        <div className="mt-1.5 flex items-baseline justify-between gap-4 font-semibold">
          <dt>{t('bar.total')}</dt>
          <dd className="text-[1.75rem] tracking-[-0.03em] whitespace-nowrap">
            <span className="sr-only">{formatMoney(total)}</span>
            <RollingNumber text={formatMoney(total)} />
          </dd>
        </div>
      </dl>
      {pointsEarned > 0 && (
        <p className="mt-1 text-mist">{t('pay.earn', { count: pointsEarned })}</p>
      )}
    </div>
  );
}
