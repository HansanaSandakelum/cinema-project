import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as z from 'zod';
import { useErrorText } from '@/shared/i18n/useErrorText';
import { formatMobile } from '@/shared/lib/phone';
import { useAppForm } from '@/shared/lib/useAppForm';
import { useNow } from '@/shared/lib/useNow';
import { Button } from '@/shared/ui/Button';
import { FormFailure } from '@/shared/ui/FormFailure';
import { useMessages } from '@/shared/ui/messages';
import { PageTitle } from '@/shared/ui/PageTitle';
import { useRequestCode, useSignIn } from '../api/authQueries';
import { codeCheckSchema } from '../model/schemas';
import { BigField } from './BigField';
import { stepClass, titleClass } from './stepStyles';

const RESEND_AFTER = 30_000;
const formSchema = z.object({ code: codeCheckSchema.shape.code });

export function CodeStep({ mobile, onChange }: { mobile: string; onChange: () => void }) {
  const { t } = useTranslation(['auth', 'common']);
  const { mutateAsync } = useSignIn();
  // A good code changes who is signed in, and then the page moves on by itself.
  const form = useAppForm(formSchema, { code: '' }, ({ code }) => mutateAsync({ mobile, code }));
  const { onChange: onType, ...code } = form.field('code');
  return (
    <form noValidate onSubmit={(event) => void form.submit(event)} className={stepClass}>
      <PageTitle className={titleClass}>{t('code.title')}</PageTitle>
      <BigField
        label={t('code.label')}
        hint={t('code.note', { mobile: formatMobile(mobile) })}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="000000"
        autoFocus
        className="max-w-[60vw] text-[clamp(3rem,11vw,14.375rem)] tracking-[0.02em] max-sm:max-w-[80vw]"
        {...code}
        onChange={(event) => {
          // Pasted codes can have a space in the middle.
          event.target.value = event.target.value.replace(/\D/g, '').slice(0, 6);
          void onType(event);
        }}
      />
      <FormFailure error={form.failure} />
      <Resend mobile={mobile} />
      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        <Button type="submit" size="large" loading={form.isSending}>
          {t('code.action')}
        </Button>
        <Button look="second" size="large" onClick={onChange}>
          {t('code.change')}
        </Button>
      </div>
    </form>
  );
}

/** A new code can be asked for after half a minute. */
function Resend({ mobile }: { mobile: string }) {
  const { t } = useTranslation('auth');
  const { toast } = useMessages();
  const errorText = useErrorText();
  const { mutate, isPending } = useRequestCode();
  const [sentAt, setSentAt] = useState(() => Date.now());
  const seconds = Math.ceil((sentAt + RESEND_AFTER - useNow()) / 1000);
  const send = () =>
    mutate(mobile, {
      onSuccess: () => {
        setSentAt(Date.now());
        toast(t('code.sent'));
      },
      onError: (error) => toast(errorText(error).message, 'danger'),
    });
  return (
    <div className="mt-2 flex min-h-12 items-center">
      {seconds > 0 ? (
        <p className="tabular-nums">{t('code.wait', { seconds })}</p>
      ) : (
        <Button look="quiet" onClick={send} loading={isPending}>
          {t('code.again')}
        </Button>
      )}
    </div>
  );
}
