import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { site } from '@/config/site';
import { formatMoney } from '@/shared/lib/money';
import { BackIcon, LogoMark } from '@/shared/ui/icons';
import type { BookingBarContent } from './barContent';
import { NextButton } from './NextButton';
import { StepList } from './StepList';
import type { stepLinks, Step } from './steps';

interface BookingBarProps {
  step: Step;
  links: ReturnType<typeof stepLinks>;
  back: { to: string; label: string };
  content: BookingBarContent | null;
  /** Opens the order. Missing when the order already stands beside the step. */
  onOrder: (() => void) | undefined;
}

const iconLink =
  'motion-press rounded-control flex size-12 shrink-0 items-center justify-center text-mist hover:bg-seat/55 hover:text-text';

/** The top bar of the booking steps. */
export function BookingBar({ step, links, back, content, onOrder }: BookingBarProps) {
  const { t } = useTranslation(['booking', 'common']);
  return (
    <header className="animate-bar grid h-17 grid-cols-[1fr_auto_1fr] items-center bg-page/94 px-3 backdrop-blur-[22px] max-sm:hidden lg:px-6">
      <div className="flex items-center">
        <Link
          to="/"
          aria-label={t('common:home', { name: site.name })}
          className={`${iconLink} max-md:hidden`}
        >
          <LogoMark />
        </Link>
        <Link to={back.to} aria-label={back.label} className={iconLink}>
          <BackIcon />
        </Link>
      </div>
      <StepList step={step} links={links} />
      <div className="flex min-w-0 items-center justify-end">
        {content && onOrder && (
          <>
            <OrderButton
              content={content}
              summary={content.summary}
              onOrder={onOrder}
              className="max-w-40 pr-3 pl-1 text-right max-md:hidden"
            />
            <NextButton content={content} label={content.phoneLabel ?? content.label} />
          </>
        )}
      </div>
    </header>
  );
}

/** The same on a phone, at the bottom, where a thumb can reach it. */
export function PhoneBookingBar(props: Pick<BookingBarProps, 'back' | 'content' | 'onOrder'>) {
  const { back, content, onOrder } = props;
  const { t } = useTranslation('booking');
  return (
    <nav
      aria-label={t('bar.label')}
      className="motion-dock-up rounded-panel fixed inset-x-3 bottom-3.5 z-40 flex items-center bg-panel/92 p-2 ring-1 ring-text/10 backdrop-blur-[20px] sm:hidden"
    >
      <Link to={back.to} aria-label={back.label} className={iconLink}>
        <BackIcon />
      </Link>
      {!content && <span className="pr-4">{back.label}</span>}
      {content && onOrder && (
        <>
          <OrderButton
            content={content}
            summary={content.phoneSummary ?? content.summary}
            onOrder={onOrder}
            className="flex-1 pr-3 pl-1 text-left"
          />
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

interface OrderButtonProps {
  content: BookingBarContent;
  summary: string;
  onOrder: () => void;
  className: string;
}

/** The total. Pressing it shows the whole order. */
function OrderButton({ content, summary, onOrder, className }: OrderButtonProps) {
  const { t } = useTranslation('booking');
  const text = content.quote ? formatMoney(content.quote.total) : '…';
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOrder}
      className={`motion-press group min-h-12 min-w-0 leading-tight ${className}`}
    >
      <span className="block truncate text-[0.9375rem] text-mist">{summary}</span>
      <span className="inline-flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-[1.1875rem] font-semibold tracking-[-0.02em] tabular-nums">
        <span className="sr-only">{t('bar.total')} </span>
        <span key={text} className="animate-letters inline-block">
          {text}
        </span>
        <BackIcon width={14} height={14} className="rotate-90 text-mist" />
      </span>
      <span className="sr-only">. {t('order.see')}</span>
    </button>
  );
}
