import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { formatMoney, rupees, type Money } from '@/shared/lib/money';
import type { Quote } from '../../model/schemas';

const taken = ({ amount, currency }: Money): Money => ({ amount: -amount, currency });

/** The server's lines, one for each part of the price. */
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
      <dl aria-label={t('pay.order')}>
        {rows.map(({ label, amount }) => (
          <div key={label} className="flex justify-between gap-4 py-1.5">
            <dt>{label}</dt>
            <dd className="whitespace-nowrap tabular-nums">{formatMoney(amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 py-1.5 font-semibold">
          <dt>{t('bar.total')}</dt>
          <dd className="whitespace-nowrap tabular-nums">{formatMoney(total)}</dd>
        </div>
      </dl>
      {pointsEarned > 0 && (
        <p className="mt-1 text-mist">{t('pay.earn', { count: pointsEarned })}</p>
      )}
    </div>
  );
}
