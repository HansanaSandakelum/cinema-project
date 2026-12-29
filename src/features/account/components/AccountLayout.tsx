import '../text';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Outlet, useLocation } from 'react-router';
import { signInFrom } from '@/features/auth';
import type { Booking } from '@/features/booking';
import { cx } from '@/shared/lib/cx';
import { useNow } from '@/shared/lib/useNow';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { usePageAction } from '@/shared/ui/pageAction';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useMe, useMyBookings } from '../api/accountQueries';
import type { Member } from '../model/schemas';
import { sortVisits } from '../model/visits';
import type { AccountContext } from './accountContext';
import { AccountTabs } from './AccountTabs';
import { CancelDialog } from './CancelDialog';
import { NextVisit } from './NextVisit';
import { NextVisitPoster } from './NextVisitPoster';
import { tabOf } from './tabs';

/** Members only. Guests sign in first and come back to the same tab. */
export function AccountLayout() {
  const { t } = useTranslation('account');
  const { pathname } = useLocation();
  const me = useMe();
  if (me.data) return <AccountReady key={me.data.id} member={me.data} />;
  if (me.data === null) return <Navigate {...signInFrom(pathname)} replace />;
  return (
    <div className="side-padding min-h-[80dvh] py-10">
      <PageMeta title={t(`title.${tabOf(pathname)}`)} />
      <PageTitle className="sr-only">{t(`title.${tabOf(pathname)}`)}</PageTitle>
      {me.error ? (
        <ErrorState error={me.error} onRetry={() => void me.refetch()} retrying={me.isFetching} />
      ) : (
        <SkeletonGroup className="grid h-[70dvh] gap-[4vw] md:grid-cols-[38vw_1fr]">
          <Skeleton />
          <Skeleton className="max-md:hidden" />
        </SkeletonGroup>
      )}
    </div>
  );
}

function AccountReady({ member }: { member: Member }) {
  const { t } = useTranslation(['account', 'common']);
  const tab = tabOf(useLocation().pathname);
  const now = useNow(60_000);
  const bookings = useMyBookings();
  const [picked, setPicked] = useState<string>();
  const box = useRef<HTMLElement>(null);
  const [cancelling, setCancelling] = useState<Booking>();

  const visits = bookings.data && sortVisits(bookings.data, now);
  const shown = visits?.upcoming.find(({ reference }) => reference === picked);
  const next = shown ?? visits?.upcoming[0];
  usePageAction(
    next
      ? { label: t('next.show'), to: `/tickets/${next.reference}` }
      : visits
        ? { label: t('common:bookMovies'), to: '/movies' }
        : null,
  );

  return (
    <div className="side-padding relative isolate flex flex-col gap-x-[4vw] pb-9 md:-mt-(--top) md:min-h-[max(100dvh,42.5rem)] md:flex-row md:pt-[calc(var(--top)+1rem)]">
      <PageMeta title={t(`title.${tab}`)} />
      <PageTitle className="sr-only">{t(`title.${tab}`)}</PageTitle>
      {next && (
        <NextVisitPoster key={next.reference} movie={next.movie} phone={tab === 'tickets'} />
      )}
      <section
        ref={box}
        aria-label={t('next.label')}
        tabIndex={-1}
        className={cx(
          'flex flex-col justify-end focus:outline-none md:w-[38vw] md:shrink-0',
          // A phone shows the ticket on its own tab only.
          tab !== 'tickets' && 'max-md:hidden',
          next && 'max-md:min-h-105',
        )}
      >
        {visits ? (
          <NextVisit
            key={next?.reference}
            booking={next}
            others={visits.upcoming.filter((booking) => booking !== next)}
            now={now}
            onPick={(reference) => {
              setPicked(reference);
              // The button that was pressed goes away.
              box.current?.focus({ preventScroll: true });
            }}
            onCancel={setCancelling}
          />
        ) : bookings.error ? (
          <ErrorState
            error={bookings.error}
            onRetry={() => void bookings.refetch()}
            retrying={bookings.isFetching}
          />
        ) : (
          <SkeletonGroup className="space-y-3 max-md:pt-6">
            <Skeleton className="h-24" />
            <Skeleton className="h-6 w-2/3" />
          </SkeletonGroup>
        )}
      </section>
      <div className="flex min-w-0 flex-1 flex-col max-md:pt-4">
        <AccountTabs />
        <Outlet context={{ member, bookings, visits } satisfies AccountContext} />
      </div>
      {cancelling && (
        <CancelDialog booking={cancelling} now={now} onClose={() => setCancelling(undefined)} />
      )}
    </div>
  );
}
