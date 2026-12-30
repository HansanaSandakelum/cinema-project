import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDayMonth } from '@/shared/lib/dates';
import { formatMobile } from '@/shared/lib/phone';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { SidePanel } from '../../common/SidePanel';
import { useMoment } from '../../common/useMoment';
import { useAdminMember } from '../api/adminMemberQueries';
import type { AdminMemberDetail } from '../model/schemas';
import { PointsForm } from './PointsForm';

const part = 'border-t border-line-quiet pt-3.5';
const heading = 'mb-2 text-lg font-medium tracking-[-0.03em]';

/** One member: who they are, their points, and their visits. */
export function MemberPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { t } = useTranslation('admin');
  const { data, error, refetch, isFetching } = useAdminMember(id);
  return (
    <SidePanel
      title={data ? data.name || formatMobile(data.mobile) : t('members.panel')}
      onClose={onClose}
    >
      {data ? (
        <Details member={data} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      ) : (
        <SkeletonGroup className="space-y-4">
          <Skeleton className="h-16 bg-seat" />
          <Skeleton className="h-40 bg-seat" />
        </SkeletonGroup>
      )}
    </SidePanel>
  );
}

function Details({ member }: { member: AdminMemberDetail }) {
  const { t } = useTranslation('admin');
  const moment = useMoment();
  const [round, setRound] = useState(0);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p>{formatMobile(member.mobile)}</p>
        {member.email && <p className="break-all">{member.email}</p>}
        <p className="text-mist">{t('members.card', { number: member.cardNumber })}</p>
        <p className="mt-2 text-[2.0625rem] leading-tight font-medium tracking-[-0.04em] tabular-nums">
          {t('members.balance', { count: member.points })}
        </p>
      </div>
      <section aria-labelledby="change-points" className={part}>
        <h3 id="change-points" className={heading}>
          {t('members.points')}
        </h3>
        {/* A new form after each change, so that the same points are not sent twice. */}
        <PointsForm key={round} member={member} onDone={() => setRound(round + 1)} />
      </section>
      <section aria-labelledby="member-history" className={part}>
        <h3 id="member-history" className={heading}>
          {t('members.history')}
        </h3>
        <ul>
          {member.pointsHistory.slice(0, 8).map(({ id, description, date, change }) => (
            <li key={id} className="flex justify-between gap-4 py-1.5">
              <span>
                {description}
                <span className="block text-[0.9375rem] text-mist">{formatDayMonth(date)}</span>
              </span>
              <span className="font-semibold tabular-nums">
                {change > 0 ? `+${change}` : change}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="member-visits" className={part}>
        <h3 id="member-visits" className={heading}>
          {t('members.bookings', { count: member.visits })}
        </h3>
        {member.bookings.length === 0 && <p>{t('members.noBookings')}</p>}
        <ul>
          {member.bookings.map(({ reference, movie, showtime, seats, status }) => (
            <li key={reference} className="py-1.5">
              <span className="font-semibold">{movie.title}</span>
              <span className="block">{moment(showtime.startsAt)}</span>
              <span className="block text-[0.9375rem] text-mist">
                {[
                  reference,
                  seats.map((seat) => seat.id).join(', '),
                  status !== 'paid' && t(`status.${status}`),
                ]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
