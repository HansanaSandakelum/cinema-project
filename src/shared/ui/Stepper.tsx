import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { MinusIcon, PlusIcon } from './icons';

interface StepperProps {
  /** What is counted, for example "Salted popcorn". */
  item: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  /** No boxes, and only the plus while there is none. For a strip that is a button itself. */
  plain?: boolean;
}

const roundButton =
  'motion-press rounded-control flex size-12 items-center justify-center bg-seat text-text hover:bg-seat/75 disabled:cursor-not-allowed disabled:opacity-40';

const plainButton =
  'motion-press flex size-11 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40';

export function Stepper({
  item,
  value,
  onChange,
  min = 0,
  max = 10,
  disabled,
  plain,
}: StepperProps) {
  const { t } = useTranslation();
  const look = plain ? plainButton : roundButton;
  const hidden = plain && value === 0 && 'invisible';
  return (
    <div
      role="group"
      aria-label={item}
      className={cx('inline-flex items-center', !plain && 'gap-2')}
    >
      <button
        type="button"
        className={cx(look, hidden)}
        aria-label={t('stepper.remove', { item })}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon />
      </button>
      <output
        aria-live="polite"
        className={cx(
          'overflow-hidden text-center text-2xl font-medium tabular-nums',
          plain ? 'min-w-5' : 'min-w-10',
          hidden,
        )}
      >
        <span key={value} className="animate-letters inline-block">
          {value}
        </span>
      </output>
      <button
        type="button"
        className={look}
        aria-label={t('stepper.add', { item })}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
