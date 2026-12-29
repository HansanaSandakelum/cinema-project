import type { ComponentProps } from 'react';
import { cx } from '@/shared/lib/cx';
import { FieldNotes, useFieldIds } from '@/shared/ui/Field';

interface BigFieldProps extends ComponentProps<'input'> {
  /** For screen readers. The title above the field says the same. */
  label: string;
  hint: string;
  error: string | undefined;
}

/** The one very large field of a sign-in step. */
export function BigField({ label, hint, error, className, ...input }: BigFieldProps) {
  const { id, describedBy } = useFieldIds(hint, error);
  return (
    <div className="mt-4.5 w-full">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx(
          'mx-auto block h-[1.35em] w-full rounded-none border-0 border-b bg-transparent p-0 text-center font-medium transition-colors duration-300 placeholder:text-soft/70 focus:border-b-2 focus:outline-none',
          error ? 'border-danger-text' : 'border-line-strong focus:border-action',
          className,
        )}
        {...input}
      />
      <div className="mt-6 [&>p]:text-[1.0625rem] [&>p]:text-text [&>p+p]:text-danger-text">
        <FieldNotes id={id} hint={hint} error={error} />
      </div>
    </div>
  );
}
