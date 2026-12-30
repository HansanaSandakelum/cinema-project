import { useTranslation } from 'react-i18next';
import { formatLongDate, toCinemaDate } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { ButtonLink } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import '../../text';
import { AdminPage } from '../../common/AdminPage';
import { useCan } from '../../staff/model/useCan';
import { useToday } from '../api/todayQueries';
import { AttentionList } from '../components/AttentionList';
import { ShowingPoster } from '../components/ShowingPoster';

export function TodayPage() {
  const { t } = useTranslation('admin');
  const date = toCinemaDate(new Date());
  const { data, error, refetch, isFetching } = useToday(date);
  const can = useCan();

  const numbers =
    data &&
    ([
      { value: t('today.of', { sold: data.seatsSold, total: data.seatsTotal }), label: 'sold' },
      { value: formatMoney(data.ticketSales), label: 'tickets' },
      { value: formatMoney(data.foodSales), label: 'food' },
      { value: String(data.newMembers), label: 'members' },
    ] as const);

  return (
    <AdminPage
      title={formatLongDate(date)}
      actions={
        <>
          {can('bookings') && (
            <ButtonLink look="second" to="/admin/bookings?scan=1">
              {t('today.checkIn')}
            </ButtonLink>
          )}
          {can('schedule') && (
            <ButtonLink to={`/admin/schedule?open=new&day=${date}`}>{t('schedule.add')}</ButtonLink>
          )}
        </>
      }
      panel={data && <AttentionList items={data.attention} can={can} />}
    >
      {!data && error && (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      )}
      {!data && !error && (
        <SkeletonGroup className="space-y-8">
          <Skeleton className="h-16" />
          <Skeleton className="h-110" />
        </SkeletonGroup>
      )}
      {data && numbers && (
        <>
          <dl className="motion-seen flex flex-wrap gap-5">
            {numbers.map(({ value, label }) => (
              <div key={label} className="flex flex-[1_1_9rem] flex-col-reverse">
                <dt className="mt-1 text-soft">{t(`today.${label}`)}</dt>
                <dd className="text-[2.0625rem] leading-tight font-medium tracking-[-0.04em] tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-8 mb-2 text-xl font-medium tracking-[-0.04em]">
            {t('today.showings')}
          </h2>
          {data.showings.length === 0 ? (
            <p>{t('today.empty')}</p>
          ) : (
            <div
              className="overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label={t('today.showings')}
            >
              <ul className="flex gap-2.5 p-1">
                {data.showings.map((showing, index) => (
                  <ShowingPoster
                    key={showing.showtime.id}
                    showing={showing}
                    index={index}
                    to={
                      can('schedule')
                        ? `/admin/schedule?open=${encodeURIComponent(showing.showtime.id)}`
                        : undefined
                    }
                  />
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </AdminPage>
  );
}
