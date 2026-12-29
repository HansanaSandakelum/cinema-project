import { cx } from '@/shared/lib/cx';

interface WordTabsProps<Value extends string> {
  label: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  /** The mark on the selected word: a brass line, or only its colour. */
  mark?: 'line' | 'colour';
}

/** A choice written as plain words. */
export function WordTabs<Value extends string>({
  label,
  options,
  value,
  onChange,
  mark = 'line',
}: WordTabsProps<Value>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-6">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cx(
              'relative min-h-11 font-medium transition-colors duration-300 hover:text-text',
              selected ? 'text-text' : 'text-soft',
            )}
          >
            {option.label}
            {mark === 'line' && (
              <span
                aria-hidden="true"
                className={cx(
                  'absolute inset-x-0 bottom-1.5 h-0.5 origin-left bg-action transition-transform duration-450 ease-out-soft',
                  selected ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
