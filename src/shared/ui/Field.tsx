import { useId, type ComponentProps, type ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';

interface FieldFrame {
  label: string;
  hint?: ReactNode;
  /** Says how to fix the problem. */
  error?: string | undefined;
  /** Staff admin uses boxed inputs. The public site uses one line. */
  boxed?: boolean;
}

export const controlClass = (boxed: boolean, invalid: boolean) =>
  cx(
    'block w-full text-text transition-colors duration-300 disabled:opacity-50',
    boxed
      ? 'min-h-12 rounded-xl border bg-page px-3.5 py-2.5'
      : 'min-h-13 rounded-none border-0 border-b bg-transparent py-2 text-[1.5625rem] focus:border-b-2 focus:outline-none',
    invalid ? 'border-danger-text' : 'border-line-strong focus:border-action',
  );

export function useFieldIds(hint: ReactNode, error: string | undefined) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return { id, describedBy: described || undefined };
}

export function FieldNotes({
  id,
  hint,
  error,
}: Pick<FieldFrame, 'hint' | 'error'> & { id: string }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-[0.9375rem] text-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="motion-seen mt-2 text-danger-text">
          {error}
        </p>
      )}
    </>
  );
}

export const labelClass = (boxed: boolean) =>
  boxed ? 'mb-1.5 block text-[0.9375rem] font-semibold' : 'block text-soft';

/** A text input with its label above it. */
export function Field({
  label,
  hint,
  error,
  boxed = false,
  className,
  ...input
}: FieldFrame & ComponentProps<'input'>) {
  const { id, describedBy } = useFieldIds(hint, error);
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass(boxed)}>
        {label}
      </label>
      <input
        id={id}
        className={controlClass(boxed, Boolean(error))}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...input}
      />
      <FieldNotes id={id} hint={hint} error={error} />
    </div>
  );
}

export function TextArea({
  label,
  hint,
  error,
  boxed = false,
  className,
  rows = 2,
  ...input
}: FieldFrame & ComponentProps<'textarea'>) {
  const { id, describedBy } = useFieldIds(hint, error);
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass(boxed)}>
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        className={controlClass(boxed, Boolean(error))}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...input}
      />
      <FieldNotes id={id} hint={hint} error={error} />
    </div>
  );
}
