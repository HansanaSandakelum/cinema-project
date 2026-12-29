import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { site } from '@/config/site';
import { cx } from '@/shared/lib/cx';
import { formatMoney } from '@/shared/lib/money';
import { Button } from '@/shared/ui/Button';
import { BackIcon, LogoMark } from '@/shared/ui/icons';
import type { BookingBarContent } from './barContent';
import { steps, type Step } from './steps';

interface BookingBarProps {
  showtimeId: string;
  step: Step;
  back: { to: string; label: string };
  content: BookingBarContent | null;
}

const iconLink =
  'motion-press rounded-control flex size-12 shrink-0 items-center justify-center text-mist hover:bg-seat/55 hover:text-text';

/** The top bar of the booking steps. */
export function BookingBar({ showtimeId, step, back, content }: BookingBarProps) {
  const { t } = useTranslation(['booking', 'common']);
  const current = steps.indexOf(step);
  return (
    <header className="animate-bar grid h-17 grid-cols-[1fr_auto_1fr] items-center bg-page/94 px-6 backdrop-blur-[22px] max-sm:hidden">
      <div className="flex items-center">
        <Link to="/" aria-label={t('common:home', { name: site.name })} className={iconLink}>
          <LogoMark />
        </Link>
        <Link to={back.to} aria-label={back.label} className={iconLink}>
          <BackIcon />
        </Link>
      </div>
      <nav aria-label={t('common:booking.steps')}>
        <ol className="flex gap-1.5 text-base font-medium">
          {steps.map((one, index) => (
            <li key={one}>
              {index < current ? (
                <Link
                  to={`/book/${showtimeId}/${one}`}
                  className={cx(stepClass, 'text-mist hover:text-text')}
                >
                  {t(`common:booking.${one}`)}
                </Link>
              ) : (
                <span
                  aria-current={index === current ? 'step' : undefined}
                  className={cx(stepClass, index === current ? 'text-action' : 'text-soft')}
                >
                  {t(`common:booking.${one}`)}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div className="flex items-center justify-end">
        {content && (
          <>
            <p className="shrink-0 pr-4 pl-3 text-right leading-tight">
              <span className="block max-w-32 truncate text-[0.9375rem] text-mist lg:max-w-52">
                {content.summary}
              </span>
              <Total content={content} />
            </p>
            <NextButton content={content} label={content.label} />
          </>
        )}
      </div>
    </header>
  );
}

/** The same on a phone, at the bottom, where a thumb can reach it. */
export function PhoneBookingBar({ back, content }: Pick<BookingBarProps, 'back' | 'content'>) {
  const { t } = useTranslation('booking');
  return (
    <nav
      aria-label={t('bar.label')}
      className="motion-dock-up rounded-panel fixed inset-x-3 bottom-3.5 z-40 flex items-center bg-panel/92 p-2 ring-1 ring-text/10 backdrop-blur-[20px] sm:hidden"
    >
      <Link to={back.to} aria-label={back.label} className={iconLink}>
        <BackIcon />
      </Link>
      {content && (
        <>
          <p className="min-w-0 flex-1 pr-3 pl-1 leading-tight">
            <span className="block truncate text-sm text-mist">
              {content.phoneSummary ?? content.summary}
            </span>
            <Total content={content} />
          </p>
          <NextButton
            content={content}
            label={content.phoneLabel ?? content.label}
            className="min-h-13"
          />
        </>
      )}
    </nav>
  );
}

function Total({ content: { total } }: { content: BookingBarContent }) {
  const { t } = useTranslation('booking');
  const text = total ? formatMoney(total) : '…';
  return (
    <span className="block overflow-hidden whitespace-nowrap text-[1.1875rem] font-semibold tracking-[-0.02em] tabular-nums">
      <span className="sr-only">{t('bar.total')} </span>
      <span key={text} className="animate-letters inline-block">
        {text}
      </span>
    </span>
  );
}

function NextButton(props: { content: BookingBarContent; label: string; className?: string }) {
  const { content, label, className } = props;
  const { busy = false, dimmed = false, form, onPress } = content;
  return (
    <Button
      type={form ? 'submit' : 'button'}
      form={form}
      onClick={onPress}
      loading={busy}
      aria-disabled={busy || dimmed || undefined}
      className={cx('shrink-0 px-5 whitespace-nowrap', dimmed && 'opacity-55', className)}
    >
      {label}
    </Button>
  );
}

const stepClass = 'inline-flex min-h-13 items-center px-3 transition-colors';
