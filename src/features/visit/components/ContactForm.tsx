import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import * as z from 'zod';
import { mobileInputSchema } from '@/shared/lib/phone';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Field, TextArea } from '@/shared/ui/Field';
import { FormFailure } from '@/shared/ui/FormFailure';
import { FormSent } from '@/shared/ui/FormSent';
import { useSendMessage } from '../api/visitQueries';
import { contactMessageSchema } from '../model/schemas';

const formSchema = contactMessageSchema.extend({
  mobile: mobileInputSchema,
  agree: z.boolean().refine((agreed) => agreed),
});
const empty = { name: '', mobile: '', email: '', message: '', agree: false };

export function ContactForm() {
  const { t } = useTranslation(['visit', 'common']);
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <FormSent
        title={t('form.sent')}
        text={t('form.sentText')}
        again={t('form.again')}
        onAgain={() => setSent(false)}
      />
    );
  }
  return <Form onSent={() => setSent(true)} />;
}

function Form({ onSent }: { onSent: () => void }) {
  const { t } = useTranslation(['visit', 'common']);
  const { mutateAsync } = useSendMessage();
  const { field, submit, isSending, failure } = useAppForm(
    formSchema,
    empty,
    async ({ agree: _agree, ...message }) => {
      await mutateAsync(message);
      onSent();
    },
  );
  return (
    <form
      noValidate
      aria-label={t('form.title')}
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-6"
    >
      <Field label={t('common:form.name')} autoComplete="name" {...field('name')} />
      <Field
        label={t('common:form.mobile')}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        {...field('mobile')}
      />
      <Field
        label={t('common:form.email')}
        type="email"
        inputMode="email"
        autoComplete="email"
        {...field('email')}
      />
      <TextArea label={t('form.message')} {...field('message')} />
      <Checkbox
        label={
          <Trans t={t} i18nKey="visit:form.agree">
            I agree to the
            <Link to="/policies/privacy" target="_blank" className="underline underline-offset-4">
              privacy policy
            </Link>
          </Trans>
        }
        {...field('agree')}
      />
      <FormFailure error={failure} />
      <div>
        <Button type="submit" look="second" loading={isSending}>
          {t('form.send')}
        </Button>
      </div>
    </form>
  );
}
