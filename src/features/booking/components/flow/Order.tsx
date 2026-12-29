import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Movie } from '@/features/movies';
import type { Showtime } from '@/features/showtimes';
import { formatDayMonth, formatTime, formatWeekday, toCinemaDate } from '@/shared/lib/dates';
import { Skeleton } from '@/shared/ui/Skeleton';
import type { Draft } from '../../model/store';
import { QuoteLines } from '../pay/QuoteLines';
import type { BookingBarContent } from './barContent';
import { steps, type stepLinks, type Step } from './steps';

interface OrderProps {
  step: Step;
  links: ReturnType<typeof stepLinks>;
  movie: Movie;
  showtime: Showtime;
  draft: Draft;
  content: BookingBarContent;
}

/** Everything chosen so far, with a way to change each part, and what it costs. */
export function Order({ step, links, movie, showtime, draft, content }: OrderProps) {
  const { t } = useTranslation('booking');
  const date = toCinemaDate(showtime.startsAt);
  const items = Object.values(draft.food).reduce((sum, quantity) => sum + quantity, 0);
  const seats = draft.seatIds.length;
  /** Only steps that were already open can be changed. The open one is right here. */
  const change = (part: Step, label = t('order.change')) => {
    const link = links[part];
    return (
      link &&
      steps.indexOf(part) < steps.indexOf(step) && (
        <Link
          {...link}
          aria-label={`${label}, ${t(`order.${part === 'payment' ? 'food' : part}`)}`}
          className="motion-press -my-2.5 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-action"
        >
          {label}
        </Link>
      )
    );
  };
  return (
    <div>
      <div className="flex items-start gap-3.5">
        {movie.posterUrl && (
          <img
            src={movie.posterUrl}
            alt=""
            width={60}
            height={90}
            className="motion-seen h-22.5 w-15 shrink-0 object-cover"
          />
        )}
        <p className="pt-0.5 text-[1.3125rem] leading-tight font-semibold tracking-[-0.03em]">
          {movie.title}
        </p>
      </div>
      <dl className="mt-4 space-y-1.5">
        <Row label={t('order.time')} action={change('time')}>
          {t('seats.when', {
            date: `${formatWeekday(date)} ${formatDayMonth(date)}`,
            time: formatTime(showtime.startsAt),
          })}
        </Row>
        <Row label={t('order.seats')} action={change('seats')}>
          {seats > 0 ? t('bar.seats', { count: seats }) : t('order.none')}
        </Row>
        <Row
          label={t('order.food')}
          action={change('food', items > 0 ? t('order.change') : t('order.add'))}
        >
          {items > 0 ? t('bar.items', { count: items }) : t('order.none')}
        </Row>
      </dl>
      <div className="mt-4 border-t border-line pt-3">
        {content.quote ? (
          <QuoteLines quote={content.quote} isCurrent={!content.busy} />
        ) : content.dimmed ? null : (
          <Skeleton className="h-20" />
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  action,
  children,
}: {
  label: string;
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-3">
      <dt className="w-13 shrink-0 text-mist">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
        <span>{children}</span>
        {action}
      </dd>
    </div>
  );
}
