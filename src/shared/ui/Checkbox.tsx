import type { ComponentProps, ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';
import { FieldNotes, useFieldIds } from './Field';
import { CheckIcon } from './icons';

interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  /** Can hold a link, for example to the terms. */
  label: ReactNode;
  error?: string | undefined;
}

export function Checkbox({ label, error, className, ...input }: CheckboxProps) {
  const { id, describedBy } = useFieldIds(undefined, error);
  return (
    <div className={className}>
      <div className="flex min-h-11 items-center gap-3">
        <span className="relative flex size-6 shrink-0">
          <input
            id={id}
            type="checkbox"
            className={cx(
              'peer size-6 appearance-none rounded-md border transition-colors',
              'checked:border-action checked:bg-action disabled:opacity-50',
              error ? 'border-danger-text' : 'border-line-strong',
            )}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...input}
          />
          <CheckIcon className="pointer-events-none absolute inset-0.5 scale-0 text-ink transition-transform peer-checked:scale-100" />
        </span>
        <label htmlFor={id}>{label}</label>
      </div>
      <FieldNotes id={id} hint={undefined} error={error} />
    </div>
  );
}
