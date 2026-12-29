import type { ComponentProps, ReactNode } from 'react';
import { controlClass, FieldNotes, labelClass, useFieldIds } from './Field';

interface SelectProps extends ComponentProps<'select'> {
  label: string;
  options: readonly { value: string; label: string }[];
  hint?: ReactNode;
  error?: string | undefined;
  boxed?: boolean;
  /** A small one for a filter row. Its label is only read out. */
  compact?: boolean;
}

export function Select({
  label,
  options,
  hint,
  error,
  boxed = false,
  compact = false,
  className,
  ...select
}: SelectProps) {
  const { id, describedBy } = useFieldIds(hint, error);
  return (
    <div className={className}>
      <label htmlFor={id} className={compact ? 'sr-only' : labelClass(boxed)}>
        {label}
      </label>
      <select
        id={id}
        className={
          compact ? 'h-11 bg-page font-medium text-text' : controlClass(boxed, Boolean(error))
        }
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...select}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-page text-text">
            {option.label}
          </option>
        ))}
      </select>
      <FieldNotes id={id} hint={hint} error={error} />
    </div>
  );
}
