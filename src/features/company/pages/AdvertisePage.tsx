import '../text';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { Field, TextArea } from '@/shared/ui/Field';
import { FormFailure } from '@/shared/ui/FormFailure';
import { FormSent } from '@/shared/ui/FormSent';
import { PageMeta } from '@/shared/ui/PageTitle';
import { RisingTitle } from '@/shared/ui/RisingTitle';
import { useAskAdPrices } from '../api/companyQueries';
import { advertiseInputSchema } from '../model/schemas';

const empty = { name: '', company: '', email: '', message: '' };

export function AdvertisePage() {
  const { t } = useTranslation('company');
  const [sent, setSent] = useState(false);
  return (
    <div className="side-padding flex flex-col gap-16 pt-16 pb-15 lg:flex-row lg:gap-[8vw]">
      <PageMeta title={t('advertise.meta')} description={t('advertise.description')} />
      <div className="min-w-0 flex-1">
        <RisingTitle text={t('advertise.title')} className="text-hero" />
        <p className="motion-seen mt-5 max-w-[24em] text-xl leading-[1.4]">{t('advertise.text')}</p>
      </div>
      <div className="motion-seen min-w-0 lg:w-[38vw]">
        {sent ? (
          <FormSent
            title={t('advertise.sent')}
            text={t('advertise.sentText')}
            again={t('advertise.again')}
            onAgain={() => setSent(false)}
          />
        ) : (
          <AdForm onSent={() => setSent(true)} />
        )}
      </div>
    </div>
  );
}

function AdForm({ onSent }: { onSent: () => void }) {
  const { t } = useTranslation(['company', 'common']);
  const { mutateAsync } = useAskAdPrices();
  const { field, submit, isSending, failure } = useAppForm(
    advertiseInputSchema,
    empty,
    async (question) => {
      await mutateAsync(question);
      onSent();
    },
  );
  return (
    <form
      noValidate
      aria-label={t('advertise.meta')}
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-6"
    >
      <Field label={t('common:form.name')} autoComplete="name" {...field('name')} />
      <Field label={t('common:form.company')} autoComplete="organization" {...field('company')} />
      <Field
        label={t('common:form.email')}
        type="email"
        inputMode="email"
        autoComplete="email"
        {...field('email')}
      />
      <TextArea label={t('advertise.message')} {...field('message')} />
      <FormFailure error={failure} />
      <div>
        <Button type="submit" look="second" loading={isSending}>
          {t('advertise.send')}
        </Button>
      </div>
    </form>
  );
}
