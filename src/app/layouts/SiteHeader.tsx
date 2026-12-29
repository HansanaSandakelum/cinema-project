import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';
import { site } from '@/config/site';
import { cx } from '@/shared/lib/cx';
import { useScrolled } from '@/shared/lib/useScrolled';
import { AccountIcon, LogoMark, SearchIcon } from '@/shared/ui/icons';
import type { PageAction } from '@/shared/ui/pageAction';
import { ActionButton } from './ActionButton';
import type { HomePlace } from './homePlace';
import { IconLine } from './IconLine';
import { MenuLinks } from './MenuLinks';

const iconLink = ({ isActive }: { isActive: boolean }) =>
  cx(
    'motion-press group rounded-control relative inline-flex min-h-11 w-9 items-center justify-center md:w-11.5 [&:hover]:text-text',
    isActive ? 'text-text' : 'text-mist',
  );

let hasArrived = false;

/** The bar slides down once, on the first load. */
function useFirstArrival() {
  const [first] = useState(() => !hasArrived);
  useEffect(() => {
    hasArrived = true;
  }, []);
  return first;
}

interface SiteHeaderProps {
  action: PageAction | null;
  place: HomePlace | null;
}

/** Clear at the top of a page. After some scrolling it becomes a floating bar of dark glass. */
export function SiteHeader({ action, place }: SiteHeaderProps) {
  const { t } = useTranslation();
  const first = useFirstArrival();
  const scrolled = useScrolled();
  return (
    <header
      className={cx(
        'relative isolate hidden h-17 grid-cols-[1fr_auto_1fr] items-center px-3 sm:grid lg:px-6',
        first && 'animate-bar',
      )}
    >
      <HeaderGlass scrolled={scrolled} />
      <Link
        to="/"
        aria-label={t('home', { name: site.name })}
        className="inline-flex min-h-13 items-center gap-3 justify-self-start px-3"
      >
        <LogoMark />
        <span className="hidden text-[1.1875rem] font-semibold tracking-[-0.035em] whitespace-nowrap lg:inline">
          {site.name}
        </span>
      </Link>
      <MenuLinks place={place} />
      <div className="flex items-center justify-end gap-0.5">
        <Link
          to="/movies"
          state={{ focusSearch: true }}
          aria-label={t('nav.search')}
          className={iconLink({ isActive: false })}
        >
          <SearchIcon />
          <IconLine />
        </Link>
        <NavLink to="/account" aria-label={t('nav.account')} className={iconLink}>
          {({ isActive }) => (
            <>
              <AccountIcon />
              <IconLine current={isActive} />
            </>
          )}
        </NavLink>
        {action && !action.phoneOnly && (
          <ActionButton
            key={action.label}
            action={action}
            size="small"
            className="ml-1.5 max-lg:px-3.5 lg:ml-2.5"
          />
        )}
      </div>
    </header>
  );
}

/** A soft shade that keeps the menu readable over pictures, and the glass that replaces it. */
function HeaderGlass({ scrolled }: { scrolled: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute inset-x-0 top-0 -z-1 h-28 bg-linear-to-b from-page/92 via-page/70 to-page/0 transition-opacity duration-500',
          scrolled && 'opacity-0',
        )}
      />
      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute inset-0 -z-1 bg-strip/84 backdrop-blur-[22px] backdrop-saturate-130 transition-[clip-path,opacity] duration-700 ease-out-soft',
          scrolled
            ? '[clip-path:inset(0.3125rem_0.75rem_round_1.375rem)]'
            : 'opacity-0 [clip-path:inset(0_0_round_0rem)]',
        )}
      >
        <span className="motion-progress absolute inset-x-3 bottom-[0.3125rem] h-0.5 bg-action" />
      </span>
    </>
  );
}
