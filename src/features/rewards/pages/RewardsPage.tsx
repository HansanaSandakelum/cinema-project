import '../text';
import { useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { useMe } from '@/features/account';
import { formatMoney, rupees } from '@/shared/lib/money';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { usePageAction } from '@/shared/ui/pageAction';
import { EarningsSlider, startSpend } from '../components/EarningsSlider';

const facts = ['birthday', 'first', 'year'] as const;

/** How points work, with a slider that shows what a month of movies earns. */
export function RewardsPage() {
  const { t } = useTranslation('rewards');
  const [spend, setSpend] = useState(startSpend);
  const me = useMe();
  usePageAction(
    me.data
      ? { label: t('mine'), to: '/account/points' }
      : me.isPending
        ? null
        : { label: t('join'), to: '/sign-in' },
  );
  return (
    <section className="side-padding -mt-(--top) flex min-h-[max(100dvh,42.5rem)] flex-col justify-between gap-8 pt-[calc(var(--top)+2rem)] pb-9">
      <PageMeta title={t('meta')} description={t('description')} />
      <div className="flex justify-between gap-x-8 gap-y-5 max-md:flex-col">
        <PageTitle className="display text-[clamp(2.375rem,4.7vw,6.5rem)] md:whitespace-nowrap">
          {[t('title', { spend: formatMoney(rupees(spend)) }), t('titleEnd')].map((line, index) => (
            <span key={index} className="-mb-[0.14em] block overflow-clip pb-[0.14em]">
              <span
                className="animate-letters motion-delay block tabular-nums"
                style={{ '--delay': `${150 + index * 90}ms` } as CSSProperties}
              >
                {line}{' '}
              </span>
            </span>
          ))}
        </PageTitle>
        <p className="motion-seen mt-1.5 max-w-[19em] text-xl leading-snug">{t('rule')}</p>
      </div>
      <EarningsSlider spend={spend} onChange={setSpend} />
      <ul aria-label={t('facts.label')} className="grid gap-x-8 gap-y-4 md:grid-cols-3">
        {facts.map((fact, index) => (
          <li
            key={fact}
            className="motion-seen"
            style={{ '--delay': `${300 + index * 90}ms` } as CSSProperties}
          >
            <strong className="font-semibold">{t(`facts.${fact}.title`)}</strong>{' '}
            <span className="text-soft">{t(`facts.${fact}.text`)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
