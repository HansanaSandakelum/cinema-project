import type { ReactNode, SubmitEvent } from 'react';
import { Button } from '@/shared/ui/Button';
import { FormFailure } from '@/shared/ui/FormFailure';
import { LeaveGuard } from './LeaveGuard';

interface EditFormProps {
  label: string;
  form: {
    submit: (event: SubmitEvent<HTMLFormElement>) => Promise<void>;
    isSending: boolean;
    isDirty: boolean;
    failure: unknown;
  };
  /** Says what happens: "Save movie". */
  save: string;
  /** Other buttons, after the main one. */
  more?: ReactNode;
  children: ReactNode;
}

/** A staff form: its fields, what went wrong, and the button. It warns when it is left unsaved. */
export function EditForm({ label, form, save, more, children }: EditFormProps) {
  return (
    <form
      noValidate
      aria-label={label}
      onSubmit={(event) => void form.submit(event)}
      className="flex flex-col gap-3.5"
    >
      {children}
      <FormFailure error={form.failure} />
      <div className="flex flex-wrap items-center gap-2.5">
        <Button type="submit" loading={form.isSending}>
          {save}
        </Button>
        {more}
      </div>
      <LeaveGuard active={form.isDirty && !form.isSending} />
    </form>
  );
}
