import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { site } from '@/config/site';
import { canUse, useStaffMe, type AdminArea } from '@/features/admin';
import { ApiError } from '@/shared/api/errors';
import { cx } from '@/shared/lib/cx';
import { ButtonLink } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import {
  BookingsIcon,
  FilmIcon,
  FoodIcon,
  LogoMark,
  MembersIcon,
  OffersIcon,
  ScheduleIcon,
  StaffIcon,
  TodayIcon,
} from '@/shared/ui/icons';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { TestSiteBar } from '@/shared/ui/TestSiteBar';

const links: { to: string; area: AdminArea; Icon: typeof TodayIcon }[] = [
  { to: '/admin', area: 'today', Icon: TodayIcon },
  { to: '/admin/schedule', area: 'schedule', Icon: ScheduleIcon },
  { to: '/admin/movies', area: 'movies', Icon: FilmIcon },
  { to: '/admin/bookings', area: 'bookings', Icon: BookingsIcon },
  { to: '/admin/food', area: 'food', Icon: FoodIcon },
  { to: '/admin/offers', area: 'offers', Icon: OffersIcon },
  { to: '/admin/members', area: 'members', Icon: MembersIcon },
  { to: '/admin/staff', area: 'staff', Icon: StaffIcon },
];

/**
 * Staff admin. It loads as its own bundle. A role sees only its own parts, and opening the
 * address of another part shows why it is closed. The server is what protects the data.
 */
export function AdminLayout() {
  const { t } = useTranslation(['admin', 'common']);
  const { data: me, error, refetch, isFetching } = useStaffMe();
  const pathname = useLocation().pathname.replace(/\/$/, '');
  const area = links.find(({ to }) => to === pathname)?.area;
  const signedOut = error instanceof ApiError && error.code === 'NOT_SIGNED_IN';

  const content = () => {
    if (signedOut) return <Closed title={t('signedOut.title')} text={t('signedOut.text')} />;
    if (!me && error) {
      return (
        <div className="px-4.5 sm:px-9">
          <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
        </div>
      );
    }
    if (!me) {
      return (
        <SkeletonGroup className="space-y-6 px-4.5 py-8 sm:px-9">
          <Skeleton className="h-14 max-w-120" />
          <Skeleton className="h-90" />
        </SkeletonGroup>
      );
    }
    if (area && !canUse(me.role, area)) {
      return <Closed title={t('closed.title')} text={t('closed.text')} inside />;
    }
    return <Outlet />;
  };

  return (
    <>
      <TestSiteBar />
      <div className="min-h-dvh text-base lg:flex">
        <nav
          aria-label={t('common:nav.admin')}
          className={cx(
            'flex gap-1 overflow-x-auto bg-panel px-3.5 py-3 lg:sticky lg:top-0 lg:h-dvh lg:w-58 lg:shrink-0 lg:flex-col lg:pt-5.5',
            // Room for the test bar and the development buttons.
            site.isTestSite ? 'lg:pb-24' : 'lg:pb-5.5',
          )}
        >
          <Link
            to="/"
            aria-label={t('common:home', { name: site.name })}
            className="flex min-h-11 shrink-0 items-center gap-2.5 px-3 text-lg font-medium tracking-[-0.04em] whitespace-nowrap lg:mb-3"
          >
            <LogoMark />
            <span className="hidden lg:inline">{site.name}</span>
          </Link>
          {me &&
            !signedOut &&
            links
              .filter((link) => canUse(me.role, link.area))
              .map(({ to, area: key, Icon }, index) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/admin'}
                  style={{ '--delay': `${index * 40}ms` } as CSSProperties}
                  className={({ isActive }) =>
                    cx(
                      'motion-press motion-seen flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 font-medium whitespace-nowrap',
                      isActive ? 'bg-action text-ink' : 'text-text hover:bg-seat/55',
                    )
                  }
                >
                  <Icon width={22} height={22} className="hidden lg:block" />
                  {t(`nav.${key}`)}
                </NavLink>
              ))}
          {me && !signedOut && (
            <div className="motion-fade ml-auto shrink-0 px-3 text-[0.9375rem] leading-snug lg:mt-auto lg:ml-0 lg:border-t lg:border-line lg:pt-4">
              <p className="font-semibold whitespace-nowrap">{me.name}</p>
              <p className="text-mist">{t(`roles.${me.role}`)}</p>
            </div>
          )}
        </nav>
        <main id="content" className="min-w-0 flex-1">
          {content()}
        </main>
      </div>
    </>
  );
}

function Closed({ title, text, inside }: { title: string; text: string; inside?: boolean }) {
  const { t } = useTranslation('admin');
  return (
    <div className="motion-seen px-4.5 py-10 sm:px-9">
      <PageMeta title={`${title}, ${t('title')}`} personal />
      <PageTitle className="text-[clamp(2.25rem,4vw,3.5rem)] display">{title}</PageTitle>
      <p className="mt-4 max-w-[34em] text-xl text-mist">{text}</p>
      <ButtonLink to={inside ? '/admin' : '/'} className="mt-7">
        {t(inside ? 'closed.action' : 'signedOut.action')}
      </ButtonLink>
    </div>
  );
}
