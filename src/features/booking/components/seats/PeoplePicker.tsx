import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';

const MOST = 8;

interface PeoplePickerProps {
  count: number;
  onPick: (count: number) => void;
}

/** "How many people?" Each number finds the best seats together. */
export function PeoplePicker({ count, onPick }: PeoplePickerProps) {
  const { t } = useTranslation('booking');
  const id = useId();
  return (
    <div>
      <p id={id} className="mb-2 font-semibold">
        {t('seats.people')}
      </p>
      <div role="group" aria-labelledby={id} className="-mx-1 grid grid-cols-8 gap-1">
        {Array.from({ length: MOST }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            type="button"
            aria-pressed={number === count}
            onClick={() => onPick(number)}
            className={cx(
              'motion-press rounded-control h-11 font-medium tabular-nums',
              number === count ? 'bg-seat' : 'hover:bg-seat/55',
            )}
          >
            {number}
          </button>
        ))}
      </div>
    </div>
  );
}
