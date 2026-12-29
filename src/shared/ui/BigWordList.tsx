import type { CSSProperties } from 'react';
import { cx } from '@/shared/lib/cx';

interface BigWordListProps<Value extends string> {
  label: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  /** Also select on hover and focus. Do not use it where a choice costs something. */
  selectOnHover?: boolean;
}

/** Large words, one per line. The selected one is bright. */
export function BigWordList<Value extends string>({
  label,
  options,
  value,
  onChange,
  selectOnHover = false,
}: BigWordListProps<Value>) {
  return (
    <div role="group" aria-label={label}>
      {options.map((option, index) => {
        const pick = () => {
          if (option.value !== value) onChange(option.value);
        };
        return (
          <div key={option.value} className="overflow-hidden">
            <button
              type="button"
              aria-pressed={option.value === value}
              onClick={pick}
              onMouseEnter={selectOnHover ? pick : undefined}
              onFocus={selectOnHover ? pick : undefined}
              style={{ '--delay': `${index * 60}ms` } as CSSProperties}
              className={cx(
                'display animate-letters motion-delay block min-h-11 w-full pb-[0.12em] text-left text-title -outline-offset-3 transition-colors duration-300',
                option.value === value ? 'text-text' : 'text-line-strong hover:text-mist',
              )}
            >
              {option.label}
            </button>
          </div>
        );
      })}
    </div>
  );
}
