import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { formatMoney, rupees } from '@/shared/lib/money';
import { RollingNumber } from '@/shared/ui/RollingNumber';
import { pointsForSpend } from '../model/points';

/** Where the slider starts, in rupees a month. */
export const startSpend = 6000;
const range = { min: 500, max: 30_000, step: 500 };
const number = new Intl.NumberFormat('en-LK');

interface EarningsSliderProps {
  /** In rupees. */
  spend: number;
  onChange: (spend: number) => void;
  /** Leaves room for the title of a home page section. */
  compact?: boolean;
}

/** The points for an amount of money, very large, and the slider that changes the amount. */
export function EarningsSlider({ spend, onChange, compact = false }: EarningsSliderProps) {
  const { t } = useTranslation('rewards');
  const points = number.format(pointsForSpend(rupees(spend)));
  return (
    <div>
      <p
        aria-hidden="true"
        className={cx(
          'animate-rise text-center leading-none font-medium tracking-[-0.065em] whitespace-nowrap text-action',
          compact ? 'text-[min(33vw,42vh)]' : 'text-[min(33vw,54vh)]',
        )}
      >
        <RollingNumber text={points} className="-my-[0.08em]" />
      </p>
      <input
        type="range"
        {...range}
        value={spend}
        onChange={({ target }) => onChange(Number(target.value))}
        aria-label={t('slider')}
        aria-valuetext={t('value', { spend: formatMoney(rupees(spend)), points })}
        className="mt-[3vh] block h-11 w-full cursor-grab accent-action active:cursor-grabbing"
      />
    </div>
  );
}
