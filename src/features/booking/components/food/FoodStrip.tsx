import { useState, type CSSProperties } from 'react';
import type { FoodItem } from '@/features/food';
import { cx } from '@/shared/lib/cx';
import { formatMoney } from '@/shared/lib/money';
import { FoodIcon } from '@/shared/ui/icons';
import { Stepper } from '@/shared/ui/Stepper';

interface FoodStripProps {
  item: FoodItem;
  index: number;
  quantity: number;
  most: number;
  /** Why the server refused this item. */
  problem: string | undefined;
  onChange: (quantity: number) => void;
}

/** One item over the full height. It turns white and gets its colours when it is added. */
export function FoodStrip({ item, index, quantity, most, problem, onChange }: FoodStripProps) {
  const [failed, setFailed] = useState(false);
  const isChosen = quantity > 0;
  const picture = cx(
    'aspect-square transition-[filter,scale] duration-750 ease-out-soft max-sm:size-20 sm:w-[min(92%,34vh)]',
    isChosen ? 'sm:scale-115' : 'brightness-125 contrast-75 grayscale',
  );
  return (
    <li
      style={{ '--delay': `${index * 70}ms` } as CSSProperties}
      className="animate-rise motion-delay relative isolate flex overflow-clip bg-strip max-sm:min-h-21 max-sm:flex-1 max-sm:items-center sm:min-w-[max(12.5rem,calc((100%-3.125rem)/6))] sm:flex-1 sm:flex-col"
    >
      <span
        aria-hidden="true"
        data-lit={isChosen}
        className="motion-light absolute inset-0 -z-10 bg-text"
      />
      {/* A large target for a mouse or a finger. The plus button does the same for everybody. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        disabled={!item.available || quantity >= most}
        onClick={() => onChange(quantity + 1)}
        className="flex shrink-0 items-center justify-center max-sm:w-24 sm:min-h-40 sm:flex-1"
      >
        {item.imageUrl && !failed ? (
          <img
            src={item.imageUrl}
            alt=""
            width={120}
            height={120}
            onError={() => setFailed(true)}
            className={cx(picture, 'object-contain')}
          />
        ) : (
          <FoodIcon className={cx(picture, isChosen ? 'text-ink' : 'text-mist', 'p-[12%]')} />
        )}
      </button>
      <div
        className={cx(
          'transition-colors duration-400 max-sm:flex max-sm:min-w-0 max-sm:flex-1 max-sm:items-center max-sm:pr-2.5 sm:px-4.5 sm:pb-4.5',
          isChosen ? 'text-ink' : 'text-text',
        )}
      >
        <div className="max-sm:min-w-0 max-sm:flex-1">
          <h2 className="text-[1.1875rem] leading-tight font-semibold tracking-[-0.02em] max-sm:text-lg">
            {item.name}
          </h2>
          <p
            className={cx(
              'mt-0.5 min-h-10.5 text-[0.9375rem] leading-[1.35] max-sm:hidden',
              isChosen ? 'text-line-quiet' : 'text-mist',
            )}
          >
            {item.description}
          </p>
          <p className="font-semibold tabular-nums max-sm:font-normal sm:hidden">
            {formatMoney(item.price)}
          </p>
          {problem && (
            <p role="alert" className="mt-1 text-[0.9375rem] font-semibold">
              {problem}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between sm:mt-2.5">
          <span className="font-semibold tabular-nums max-sm:hidden">
            {formatMoney(item.price)}
          </span>
          <span className="sm:-mr-3">
            <Stepper
              plain
              item={item.name}
              value={quantity}
              onChange={onChange}
              max={item.available ? most : quantity}
            />
          </span>
        </div>
      </div>
    </li>
  );
}
