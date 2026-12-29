import { useTranslation } from 'react-i18next';
import { mobileInputSchema } from '@/shared/lib/phone';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { Field, TextArea } from '@/shared/ui/Field';
import { FormFailure } from '@/shared/ui/FormFailure';
import { useApplyForJob } from '../api/companyQueries';
import { jobApplicationSchema } from '../model/schemas';

const formSchema = jobApplicationSchema.omit({ job: true }).extend({ mobile: mobileInputSchema });
const empty = { name: '', mobile: '', email: '', message: '' };

export function JobForm({ job, onSent }: { job: string; onSent: () => void }) {
  const { t } = useTranslation(['company', 'common']);
  const { mutateAsync } = useApplyForJob();
  const { field, submit, isSending, failure } = useAppForm(formSchema, empty, async (answers) => {
    await mutateAsync({ job, ...answers });
    onSent();
  });
  return (
    <form
      noValidate
      aria-label={t('careers.apply', { job })}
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
      <TextArea label={t('careers.message')} {...field('message')} />
      <FormFailure error={failure} />
      <div>
        <Button type="submit" look="second" loading={isSending}>
          {t('careers.send')}
        </Button>
      </div>
    </form>
  );
}
