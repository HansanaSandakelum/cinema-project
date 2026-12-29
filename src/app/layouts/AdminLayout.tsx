import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router';
import { site } from '@/config/site';
import admin from '@/shared/i18n/en/admin.json';
import { addText } from '@/shared/i18n/setup';
import { cx } from '@/shared/lib/cx';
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
import { TestSiteBar } from '@/shared/ui/TestSiteBar';

addText('admin', admin);

const links = [
  { to: '/admin', key: 'today', Icon: TodayIcon },
  { to: '/admin/schedule', key: 'schedule', Icon: ScheduleIcon },
  { to: '/admin/movies', key: 'movies', Icon: FilmIcon },
  { to: '/admin/bookings', key: 'bookings', Icon: BookingsIcon },
  { to: '/admin/food', key: 'food', Icon: FoodIcon },
  { to: '/admin/offers', key: 'offers', Icon: OffersIcon },
  { to: '/admin/members', key: 'members', Icon: MembersIcon },
  { to: '/admin/staff', key: 'staff', Icon: StaffIcon },
] as const;

/** Staff admin. It loads as its own bundle. Roles hide menu items in phase 6. */
export function AdminLayout() {
  const { t } = useTranslation(['admin', 'common']);
  return (
    <>
      <TestSiteBar />
      <div className="min-h-dvh text-base lg:flex">
        <nav
          aria-label={t('common:nav.admin')}
          className="flex gap-1 overflow-x-auto bg-panel px-3.5 py-3 lg:sticky lg:top-0 lg:h-dvh lg:w-58 lg:shrink-0 lg:flex-col lg:py-5.5"
        >
          <Link
            to="/"
            aria-label={t('common:home', { name: site.name })}
            className="flex min-h-11 items-center gap-2.5 px-3 text-lg font-medium tracking-[-0.04em] whitespace-nowrap lg:mb-3"
          >
            <LogoMark />
            <span className="hidden lg:inline">{site.name}</span>
          </Link>
          {links.map(({ to, key, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              className={({ isActive }) =>
                cx(
                  'motion-press flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium whitespace-nowrap',
                  isActive ? 'bg-action text-ink' : 'text-text hover:bg-seat/55',
                )
              }
            >
              <Icon width={22} height={22} className="hidden lg:block" />
              {t(`nav.${key}`)}
            </NavLink>
          ))}
        </nav>
        <main id="content" className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </>
  );
}
