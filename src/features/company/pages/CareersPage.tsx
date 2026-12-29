import '../text';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { FormSent } from '@/shared/ui/FormSent';
import { PageMeta } from '@/shared/ui/PageTitle';
import { RisingTitle } from '@/shared/ui/RisingTitle';
import { JobForm } from '../components/JobForm';

const jobs = ['frontOfHouse', 'projection', 'kitchen'] as const;

export function CareersPage() {
  const { t } = useTranslation('company');
  const [params, setParams] = useSearchParams();
  const [sent, setSent] = useState(false);
  const picked = jobs.find((job) => job === params.get('job'));
  const heading = useRef<HTMLHeadingElement>(null);
  const [opened, setOpened] = useState(false);

  // Someone who chose a job goes to its form. Someone who opened a shared address stays at the top.
  useEffect(() => {
    if (opened) heading.current?.focus();
  }, [opened, picked]);

  const pick = (job: string | null) => {
    setSent(false);
    setOpened(job !== null);
    setParams(job ? { job } : {}, { replace: true, preventScrollReset: true });
  };
  const title = picked && t(`jobs.${picked}.title`);

  return (
    <div className="side-padding pt-16 pb-15">
      <PageMeta title={t('careers.title')} description={t('careers.description')} />
      <RisingTitle text={t('careers.title')} className="text-hero" />
      <p className="motion-seen mt-5 text-xl text-mist">{t('careers.intro')}</p>
      <div className="mt-14 flex flex-col gap-16 lg:flex-row lg:gap-[8vw]">
        <ul aria-label={t('careers.jobs')} className="min-w-0 flex-1">
          {jobs.map((job) => (
            <li key={job} className="motion-seen">
              <button
                type="button"
                aria-pressed={job === picked}
                onClick={() => pick(job)}
                className="flex w-full flex-wrap items-baseline gap-x-5.5 gap-y-1 pt-1.5 pb-2.5 text-left"
              >
                <span
                  className={cx(
                    'display text-[clamp(2rem,4.7vw,6.5rem)] leading-[1.06] transition-colors duration-300',
                    picked && job !== picked ? 'text-line-strong' : 'text-text',
                  )}
                >
                  {t(`jobs.${job}.title`)}
                </span>
                <span className="text-soft">{t(`jobs.${job}.hours`)}</span>
              </button>
            </li>
          ))}
        </ul>
        {title && (
          <div key={picked} className="motion-seen min-w-0 lg:w-[38vw]">
            {sent ? (
              <FormSent
                title={t('careers.sent')}
                text={t('careers.sentText')}
                again={t('careers.again')}
                onAgain={() => pick(null)}
              />
            ) : (
              <>
                <h2
                  ref={heading}
                  tabIndex={-1}
                  className="mb-7 text-section leading-tight font-medium tracking-[-0.035em] outline-none"
                >
                  {t('careers.apply', { job: title })}
                </h2>
                <JobForm job={title} onSent={() => setSent(true)} />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
