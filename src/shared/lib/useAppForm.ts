import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
  type PathValue,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type * as z from 'zod';
import { ApiError } from '@/shared/api/errors';

interface AppFormOptions {
  /** More texts for wrong fields, by field name. They win over the ones in common.json. */
  fixes?: Record<string, string>;
  /** The form stays open after sending. What was sent then counts as unchanged. */
  staysOpen?: boolean;
}

/**
 * How every form behaves: a field is checked when the person leaves it and again while
 * they correct it, sending moves to the first problem, and the server's messages stand beside
 * their fields. What to do about a wrong field is in common.json, under `form.fix`.
 */
export function useAppForm<Input extends FieldValues, Output extends FieldValues>(
  schema: z.ZodType<Output, Input>,
  defaultValues: DefaultValues<Input>,
  send: (values: Output) => Promise<unknown>,
  options: AppFormOptions = {},
) {
  const { t } = useTranslation();
  const [failure, setFailure] = useState<unknown>(null);
  const fixes = {
    ...(t('form.fix', { returnObjects: true }) as Record<string, string>),
    ...options.fixes,
  };
  const { register, handleSubmit, setError, setValue, getValues, reset, control, formState } =
    useForm<Input, unknown, Output>({
      mode: 'onTouched',
      defaultValues,
      resolver: zodResolver(schema, { error: (issue) => fixes[String(issue.path?.at(-1))] }),
    });
  const { errors, isSubmitting, isDirty } = formState;

  const submit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      await send(values);
      if (options.staysOpen) reset(getValues());
    } catch (error) {
      const answers = error instanceof ApiError ? Object.entries(error.fieldErrors) : [];
      const known = answers.filter(([name]) => name in defaultValues);
      known.forEach(([name, message], index) =>
        setError(name as Path<Input>, { type: 'server', message }, { shouldFocus: index === 0 }),
      );
      if (known.length === 0) setFailure(error);
    }
  });

  const field = (name: Path<Input>) => {
    const message = errors[name]?.message;
    return { ...register(name), error: typeof message === 'string' ? message : undefined };
  };

  /** What is in the fields now, checked or not. */
  const read = () => getValues();

  /** For a value that has no input of its own, such as an uploaded picture. */
  const set = (name: Path<Input>, value: PathValue<Input, Path<Input>>) =>
    setValue(name, value, { shouldDirty: true, shouldValidate: true });

  return { field, submit, read, set, control, isSending: isSubmitting, isDirty, failure };
}
