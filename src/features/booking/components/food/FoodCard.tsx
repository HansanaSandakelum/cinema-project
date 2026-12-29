import { useState, type CSSProperties } from 'react';
import type { FoodItem } from '@/features/food';
import { cx } from '@/shared/lib/cx';
import { formatMoney } from '@/shared/lib/money';
import { FoodIcon } from '@/shared/ui/icons';
import { Stepper } from '@/shared/ui/Stepper';

const MOST_OF_EACH = 10;

interface FoodCardProps {
  item: FoodItem;
  index: number;
  quantity: number;
  /** Why this item stops the booking. */
  problem: string | undefined;
  onChange: (quantity: number) => void;
}

/** One item with its photo and price. It is small, so that the menu fits on few screens. It turns white when it is added. */
export function FoodCard({ item, index, quantity, problem, onChange }: FoodCardProps) {
  const [failed, setFailed] = useState(false);
  const isChosen = quantity > 0;
  const most = item.available ? MOST_OF_EACH : quantity;
  return (
    <li
      style={{ '--delay': `${Math.min(index, 11) * 35}ms` } as CSSProperties}
      className="group animate-rise motion-delay rounded-control relative isolate flex min-h-25 min-w-0 overflow-clip max-sm:min-h-18 bg-strip"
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
        disabled={quantity >= most}
        onClick={() => onChange(quantity + 1)}
        className="relative w-25 shrink-0 max-sm:w-20 overflow-clip bg-raised"
      >
        {item.imageUrl && !failed ? (
          <img
            src={item.imageUrl}
            alt=""
            width={640}
            height={480}
            loading="lazy"
            onError={() => setFailed(true)}
            className="absolute inset-0 size-full object-cover transition-transform duration-900 ease-out-soft group-hover:scale-105"
          />
        ) : (
          <FoodIcon className="m-auto size-16 text-mist" />
        )}
      </button>
      <div
        className={cx(
          'flex min-w-0 flex-1 py-2 max-sm:py-1 pr-2 pl-3.5 max-sm:items-center max-sm:gap-2 sm:flex-col transition-colors duration-400',
          isChosen ? 'text-ink' : 'text-text',
        )}
      >
        <div className="max-sm:min-w-0 max-sm:flex-1">
          <h3 className="sm:truncate text-[1.0625rem] leading-tight font-semibold tracking-[-0.02em]">
            {item.name}
          </h3>
          <p
            className={cx(
              'truncate text-[0.9375rem] leading-[1.35]',
              isChosen ? 'text-line-quiet' : 'text-mist',
            )}
          >
            <span className={cx('font-semibold sm:hidden', isChosen ? 'text-ink' : 'text-text')}>
              {formatMoney(item.price)}
            </span>{' '}
            {item.description}
          </p>
          {problem && (
            <p role="alert" className="mt-1 text-[0.9375rem] font-semibold">
              {problem}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center sm:mt-auto justify-between">
          <span className="font-semibold tabular-nums max-sm:hidden">
            {formatMoney(item.price)}
          </span>
          <span
            className={cx(
              'max-sm:[&_.invisible]:hidden [&_button]:size-10 pointer-coarse:[&_button]:size-11 [&_button:last-child]:rounded-control [&_button:last-child]:ml-2',
              isChosen
                ? '[&_button:last-child]:bg-ink [&_button:last-child]:text-text'
                : '[&_button:last-child]:bg-action [&_button:last-child]:text-ink',
            )}
          >
            <Stepper plain item={item.name} value={quantity} onChange={onChange} max={most} />
          </span>
        </div>
      </div>
    </li>
  );
}
