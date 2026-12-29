import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { HomeIcon, MoviesIcon, StarIcon, TicketIcon } from '@/shared/ui/icons';
import type { PageAction } from '@/shared/ui/pageAction';
import { ActionButton } from './ActionButton';
import type { HomePlace } from './homePlace';
import { itemOfPlace } from './MenuLinks';

const links = [
  { to: '/', key: 'home', Icon: HomeIcon },
  { to: '/movies', key: 'movies', Icon: MoviesIcon },
  { to: '/account/tickets', key: 'tickets', Icon: TicketIcon },
  { to: '/rewards', key: 'rewards', Icon: StarIcon },
] as const;

interface PhoneBarProps {
  action: PageAction | null;
  place: HomePlace | null;
}

/** The menu below 640px. It floats at the bottom, where a thumb can reach it. */
export function PhoneBar({ action, place }: PhoneBarProps) {
  const { t } = useTranslation();
  const isHome = useLocation().pathname === '/';
  const item = isHome ? itemOfPlace(place) : 'home';
  return (
    <nav
      aria-label={t('nav.main')}
      className="motion-dock-up rounded-panel fixed inset-x-3 bottom-3.5 z-40 flex items-center bg-page/92 p-2 ring-1 ring-text/10 backdrop-blur-[20px] sm:hidden"
    >
      {links.map(({ to, key, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          aria-label={t(`nav.${key}`)}
          className={({ isActive }) =>
            cx(
              'motion-press flex h-13 w-12 items-center justify-center',
              (item === 'movies' ? key === 'movies' : isActive) ? 'text-action' : 'text-mist',
            )
          }
        >
          <Icon width={22} height={22} />
        </NavLink>
      ))}
      {/* There is no top bar on a phone, so this says which part of the home page it is. */}
      {!action && item !== 'home' && (
        <span aria-hidden="true" className="ml-auto overflow-hidden px-4 font-medium text-action">
          <span key={item} className="block animate-letters">
            {t(`nav.${item}`)}
          </span>
        </span>
      )}
      {action && <ActionButton key={action.label} action={action} className="ml-auto px-4.5" />}
    </nav>
  );
}
