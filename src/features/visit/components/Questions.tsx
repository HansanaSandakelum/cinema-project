import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { cx } from '@/shared/lib/cx';

const questions = ['change', 'children', 'food', 'access'] as const;

/** Large questions. One answer is open at a time. */
export function Questions() {
  const { t } = useTranslation('visit');
  const [open, setOpen] = useState<string | null>(questions[0]);
  const id = useId();
  return (
    <div>
      <h2 className="sr-only">{t('questions')}</h2>
      {questions.map((question) => {
        const isOpen = open === question;
        return (
          <div key={question}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-${question}`}
                onClick={() => setOpen(isOpen ? null : question)}
                className={cx(
                  'display min-h-11 w-full pt-1.5 pb-2.5 text-left text-[clamp(1.75rem,3.3vw,4.5rem)] leading-[1.06] transition-colors duration-300',
                  isOpen ? 'text-text' : 'text-line-strong hover:text-mist',
                )}
              >
                {t(`faq.${question}.q`)}
              </button>
            </h3>
            <div id={`${id}-${question}`} hidden={!isOpen}>
              <p className="motion-seen max-w-[30em] pt-0.5 pb-5 text-xl leading-[1.4]">
                {t(`faq.${question}.a`, { ...site.visit })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
