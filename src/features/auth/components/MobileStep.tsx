import { useTranslation } from 'react-i18next';
import * as z from 'zod';
import { formatMobile, mobileInputSchema } from '@/shared/lib/phone';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { FormFailure } from '@/shared/ui/FormFailure';
import { PageTitle } from '@/shared/ui/PageTitle';
import { useRequestCode } from '../api/authQueries';
import { BigField } from './BigField';
import { stepClass, titleClass } from './stepStyles';

const formSchema = z.object({ mobile: mobileInputSchema });

interface MobileStepProps {
  /** The number from before, when somebody comes back to change it. */
  mobile: string;
  onSent: (mobile: string) => void;
}

export function MobileStep({ mobile, onSent }: MobileStepProps) {
  const { t } = useTranslation(['auth', 'common']);
  const { mutateAsync } = useRequestCode();
  const form = useAppForm(formSchema, { mobile: formatMobile(mobile) }, async (values) => {
    await mutateAsync(values.mobile);
    onSent(values.mobile);
  });
  return (
    <form noValidate onSubmit={(event) => void form.submit(event)} className={stepClass}>
      <PageTitle className={titleClass}>{t('mobile.title')}</PageTitle>
      <BigField
        label={t('common:form.mobile')}
        hint={t('mobile.note')}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="07X XXX XXXX"
        autoFocus={mobile !== ''}
        className="max-w-[86vw] text-[clamp(2.375rem,9.5vw,13.125rem)] tracking-[-0.05em]"
        {...form.field('mobile')}
      />
      <FormFailure error={form.failure} />
      <Button type="submit" size="large" loading={form.isSending} className="mt-6.5">
        {t('mobile.action')}
      </Button>
    </form>
  );
}
