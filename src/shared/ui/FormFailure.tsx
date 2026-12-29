import { useErrorText } from '@/shared/i18n/useErrorText';

/** Why a form was not sent, when the problem is not in one of its fields. */
export function FormFailure({ error }: { error: unknown }) {
  const { message } = useErrorText()(error);
  return (
    <p role="alert" className={error ? 'motion-seen text-danger-text' : 'sr-only'}>
      {error ? message : ''}
    </p>
  );
}
