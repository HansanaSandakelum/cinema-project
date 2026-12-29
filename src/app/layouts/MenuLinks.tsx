import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { cx } from '@/shared/lib/cx';
import type { HomePlace } from './homePlace';

const links = [
  { to: '/', key: 'home' },
  { to: '/movies', key: 'movies' },
  { to: '/hall', key: 'hall' },
  { to: '/offers', key: 'offers' },
  { to: '/rewards', key: 'rewards' },
  { to: '/visit', key: 'visit' },
] as const;
type Key = (typeof links)[number]['key'];

/** The menu item for a part of the home page. */
export const itemOfPlace = (place: HomePlace | null) =>
  place === null || place === 'today' ? 'home' : place;

/**
 * The links in the middle of the top bar, with one blue line. It lies under the page you are on, or
 * the part of the home page on the screen, and glides to the link under the pointer and back.
 */
export function MenuLinks({ place }: { place: HomePlace | null }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const page =
    pathname === '/'
      ? 'home'
      : links.find(({ to }) => to !== '/' && `${pathname}/`.startsWith(`${to}/`))?.key;
  // On the home page the line lies under the part that is on the screen.
  const current = page === 'home' ? itemOfPlace(place) : page;
  const [pointed, setPointed] = useState<Key>();
  const target = pointed ?? current;
  const { nav, line } = useGlide(target);

  return (
    <nav
      ref={nav}
      aria-label={t('nav.main')}
      onPointerLeave={() => setPointed(undefined)}
      className="relative flex gap-1"
    >
      <span
        ref={line}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-1 h-0.75 bg-seat-bright opacity-0 transition-[clip-path,opacity] duration-600 ease-out-soft"
      />
      {links.map(({ to, key }) => (
        <Link
          key={key}
          to={to}
          data-key={key}
          // A tap has no "leave", so only a mouse or pen moves the line.
          onPointerEnter={({ pointerType }) => {
            if (pointerType !== 'touch') setPointed(key);
          }}
          aria-current={key === page ? 'page' : key === current ? 'location' : undefined}
          className={cx(
            'motion-press rounded-control relative inline-flex min-h-11 items-center px-1.5 font-medium whitespace-nowrap md:px-2.5 lg:px-4.25',
            key === target || key === current ? 'text-text' : 'text-mist',
            key === 'home' && 'max-md:hidden',
          )}
        >
          {t(`nav.${key}`)}
        </Link>
      ))}
    </nav>
  );
}

/** Cuts the line to the width of a word. Only `clip-path` moves, so it stays smooth. */
function useGlide(target: Key | undefined) {
  const nav = useRef<HTMLElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const row = nav.current;
    if (!row) return;
    const glide = () => {
      if (!line.current) return;
      const link = target && row.querySelector<HTMLElement>(`[data-key="${target}"]`);
      line.current.style.opacity = link && link.offsetWidth > 0 ? '1' : '0';
      if (!link || link.offsetWidth === 0) return;
      const side = parseFloat(getComputedStyle(link).paddingLeft);
      const left = link.offsetLeft + side;
      const right = row.clientWidth - link.offsetLeft - link.offsetWidth + side;
      line.current.style.clipPath = `inset(0 ${right}px 0 ${left}px round 1rem)`;
    };
    glide();
    // The words change size when the font arrives and at other screen widths.
    const observer = new ResizeObserver(glide);
    observer.observe(row);
    return () => observer.disconnect();
  }, [target]);
  return { nav, line };
}
