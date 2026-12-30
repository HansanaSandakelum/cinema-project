import { useMutation } from '@tanstack/react-query';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import dev from '@/shared/i18n/en/dev.json';
import { addText } from '@/shared/i18n/setup';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { sendTestPayment, type TestPaymentResult } from './testPaymentApi';

addText('dev', dev);
const referenceSchema = z.string().min(1);

/** Stands in for the payment provider's own page. It is plain on purpose, so nobody mistakes it. */
export function TestPaymentPage() {
  const { t } = useTranslation('dev');
  const reference = referenceSchema.parse(useParams().reference);
  const payment = useMutation({
    mutationFn: (result: TestPaymentResult) => sendTestPayment(reference, result),
    // A real provider also sends people back with a full page load.
    onSuccess: () => window.location.assign('/book/return'),
  });
  const send = (result: TestPaymentResult) => () => payment.mutate(result);
  return (
    <main id="content" className="side-padding min-h-dvh border-8 border-highlight py-16">
      <PageMeta title={t('payment.title')} personal />
      <PageTitle className="display text-hero">{t('payment.title')}</PageTitle>
      <p className="mt-5 max-w-[34em] text-xl">{t('payment.text')}</p>
      <p className="mt-3 text-mist">{t('payment.reference', { reference })}</p>
      <div className="mt-8 flex flex-wrap gap-2.5">
        <Button size="large" onClick={send('pay')} loading={payment.isPending}>
          {t('payment.pay')}
        </Button>
        <Button size="large" look="second" onClick={send('fail')} disabled={payment.isPending}>
          {t('payment.fail')}
        </Button>
        <Button size="large" look="quiet" onClick={send('leave')} disabled={payment.isPending}>
          {t('payment.leave')}
        </Button>
      </div>
      {payment.error && <ErrorState error={payment.error} />}
    </main>
  );
}
