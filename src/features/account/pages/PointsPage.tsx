import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { valueOfPoints } from '@/features/rewards';
import { formatDayMonth } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { ErrorState } from '@/shared/ui/ErrorState';
import { RollingNumber } from '@/shared/ui/RollingNumber';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useMyPoints } from '../api/accountQueries';
import { useAccount } from '../components/accountContext';
import { MoreButton } from '../components/MoreButton';

const number = new Intl.NumberFormat('en-LK');
/** "+108" or "−200", with a real minus sign. */
const signed = (change: number) => `${change < 0 ? '−' : '+'}${number.format(Math.abs(change))}`;

/** What the member has, what it is worth, and where it came from. */
export function PointsPage() {
  const { t } = useTranslation('account');
  const { points } = useAccount().member;
  return (
    <div className="my-auto py-6">
      <p>
        <span className="sr-only">{number.format(points)} </span>
        <span
          aria-hidden="true"
          className="animate-rise block text-[clamp(5.625rem,19vw,26.25rem)] leading-none font-medium tracking-[-0.045em] text-action"
        >
          <RollingNumber text={number.format(points)} className="-my-[0.08em]" />
        </span>
        <span className="mt-5 block text-xl">
          {t('points.worth', { count: points, value: formatMoney(valueOfPoints(points)) })}
        </span>
      </p>
      <PointsHistory />
      <Link
        to="/rewards"
        className="motion-press mt-3 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-action"
      >
        {t('points.how')}
      </Link>
    </div>
  );
}

function PointsHistory() {
  const { t } = useTranslation('account');
  const history = useMyPoints();
  if (!history.data) {
    return history.error ? (
      <ErrorState
        error={history.error}
        onRetry={() => void history.refetch()}
        retrying={history.isFetching}
      />
    ) : (
      <SkeletonGroup className="mt-6 space-y-3">
        <Skeleton className="h-7" />
        <Skeleton className="h-7" />
        <Skeleton className="h-7" />
      </SkeletonGroup>
    );
  }
  return (
    <section className="mt-5.5">
      <h2 className="sr-only">{t('points.history')}</h2>
      {history.data.length === 0 ? (
        <p className="max-w-[30em] text-mist">{t('points.none')}</p>
      ) : (
        <ul>
          {history.data.map(({ id, date, description, change }, index) => (
            <li
              key={id}
              className="motion-seen grid grid-cols-[7.5rem_minmax(0,1fr)_auto] gap-4 py-1.75"
              style={{ '--delay': `${Math.min(index, 8) * 60}ms` } as CSSProperties}
            >
              <span className="text-soft">{formatDayMonth(date)}</span>
              <span>{description}</span>
              <span className="font-semibold tabular-nums">{signed(change)}</span>
            </li>
          ))}
        </ul>
      )}
      <MoreButton list={history} label={t('points.more')} />
    </section>
  );
}
