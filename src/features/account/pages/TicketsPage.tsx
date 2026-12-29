import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Booking } from '@/features/booking';
import { valueOfPoints } from '@/features/rewards';
import { formatDayMonth, toCinemaDate } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useAccount } from '../components/accountContext';
import { MoreButton } from '../components/MoreButton';
import { PastVisits } from '../components/PastVisits';

/** Past visits. The next ticket is in the layout, because it stays beside every tab. */
export function TicketsPage() {
  const { t } = useTranslation('account');
  const { member, visits, bookings } = useAccount();
  if (!visits) {
    // The layout shows why the bookings did not arrive.
    if (bookings.error) return null;
    return (
      <SkeletonGroup className="mt-4.5 flex h-[60vh] gap-2.5 md:flex-1">
        <Skeleton className="flex-[1.7]" />
        <Skeleton className="flex-1" />
      </SkeletonGroup>
    );
  }
  return (
    <>
      {visits.past.length > 0 ? (
        <PastVisits visits={visits.past} />
      ) : (
        <EmptyState title={t('visits.none')} text={t('visits.noneText')} />
      )}
      <MoreButton list={bookings} label={t('visits.more')} />
      {visits.other.length > 0 && <OtherBookings bookings={visits.other} />}
      <Link
        to="/account/points"
        className="motion-seen mt-3.5 flex min-h-11 items-baseline justify-between md:hidden"
      >
        <span className="text-[2.75rem] leading-tight font-medium tracking-[-0.05em] text-action">
          {member.points}
        </span>{' '}
        <span>
          {t('points.worth', {
            count: member.points,
            value: formatMoney(valueOfPoints(member.points)),
          })}
        </span>
      </Link>
    </>
  );
}

/** Bookings without a ticket, so that nobody has to wonder where one went. */
function OtherBookings({ bookings }: { bookings: Booking[] }) {
  const { t } = useTranslation('account');
  return (
    <section className="motion-seen mt-6">
      <h2 className="text-soft">{t('visits.other')}</h2>
      <ul>
        {bookings.map(({ reference, status, movie, showtime, total }) => (
          <li key={reference}>
            <Link
              to={`/tickets/${reference}`}
              className="motion-press flex min-h-11 flex-wrap items-center justify-between gap-x-4 hover:text-action"
            >
              <span>
                {t('visits.otherLine', {
                  movie: movie.title,
                  date: formatDayMonth(toCinemaDate(showtime.startsAt)),
                })}
              </span>
              {(status === 'pending' || status === 'cancelled' || status === 'refunded') && (
                <span className="text-soft">
                  {status !== 'pending' && total.amount > 0
                    ? t(`visits.money.${status}`, { total: formatMoney(total) })
                    : t(`visits.status.${status}`)}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
