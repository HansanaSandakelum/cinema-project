import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { CheckIcon } from '@/shared/ui/icons';
import { steps, type stepLinks, type Step } from './steps';

interface StepListProps {
  step: Step;
  links: ReturnType<typeof stepLinks>;
}

/** 1 Time, 2 Seats, 3 Food, 4 Pay. Finished steps have a tick and lead back. */
export function StepList({ step, links }: StepListProps) {
  const { t } = useTranslation();
  const current = steps.indexOf(step);
  return (
    <nav aria-label={t('booking.steps')}>
      <ol className="flex gap-0.5 text-base font-medium lg:gap-2">
        {steps.map((one, index) => {
          const link = links[one];
          const isDone = index < current;
          const content = (
            <>
              <span
                aria-hidden="true"
                className={cx(
                  'flex size-7 items-center justify-center rounded-full text-[0.9375rem] font-semibold tabular-nums transition-colors duration-500',
                  isDone
                    ? 'bg-seat text-text'
                    : index === current
                      ? 'bg-action text-ink'
                      : 'text-mist ring-1 ring-line-strong',
                )}
              >
                {isDone ? <CheckIcon width={15} height={15} className="motion-pop" /> : index + 1}
              </span>
              <span className={cx(index !== current && 'max-[56rem]:sr-only')}>
                {t(`booking.${one}`)}
              </span>
            </>
          );
          return (
            <li key={one}>
              {isDone && link ? (
                <Link {...link} className={cx(item, 'motion-press text-mist hover:text-text')}>
                  {content}
                </Link>
              ) : (
                <span
                  aria-current={index === current ? 'step' : undefined}
                  className={cx(item, index === current ? 'text-text' : 'text-mist')}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const item = 'inline-flex min-h-13 items-center gap-2 px-2 lg:px-3';

/** On a phone: "Step 2 of 4: Seats", with a line that fills up. */
export function PhoneSteps({ step }: { step: Step }) {
  const { t } = useTranslation();
  const current = steps.indexOf(step);
  return (
    <div className="px-4.5 pt-3 sm:hidden">
      <p className="text-[0.9375rem] font-semibold">
        {t('booking.stepOf', {
          number: current + 1,
          count: steps.length,
          name: t(`booking.${step}`),
        })}
      </p>
      <div aria-hidden="true" className="mt-2 flex gap-1.5">
        {steps.map((one, index) => (
          <span key={one} className="h-1 flex-1 overflow-hidden rounded-full bg-raised">
            {index <= current && (
              <span
                className={cx(
                  'block h-full bg-action',
                  index === current && 'motion-reveal-line origin-left',
                )}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
