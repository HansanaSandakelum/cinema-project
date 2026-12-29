import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';
import { BackIcon } from './icons';

interface SideScrollerProps {
  previous: string;
  next: string;
  /** Classes for the row itself: padding, gaps and movement. */
  className?: string;
  children: ReactNode;
}

const arrow =
  'motion-press absolute top-[calc(50%-2.5rem)] z-1 flex size-13 items-center justify-center rounded-full bg-page/85 text-text ring-1 ring-text/15 backdrop-blur-lg hover:bg-seat disabled:pointer-events-none disabled:opacity-0 max-sm:hidden';

/** A row that scrolls sideways, with arrows instead of a scroll bar. On a phone it is swiped. */
export function SideScroller({ previous, next, className, children }: SideScrollerProps) {
  const row = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  useEffect(() => {
    const element = row.current;
    if (!element) return;
    const look = () => {
      setAtStart(element.scrollLeft < 8);
      setAtEnd(element.scrollLeft + element.clientWidth > element.scrollWidth - 8);
    };
    const observer = new ResizeObserver(look);
    observer.observe(element);
    element.addEventListener('scroll', look, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', look);
    };
  }, []);

  const move = (step: 1 | -1) =>
    row.current?.scrollBy({ left: step * row.current.clientWidth * 0.75 });

  return (
    <div className="relative">
      <div
        ref={row}
        className={cx('flex overflow-x-auto scroll-smooth [scrollbar-width:none]', className)}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label={previous}
        disabled={atStart}
        onClick={() => move(-1)}
        className={cx(arrow, '-left-5')}
      >
        <BackIcon />
      </button>
      <button
        type="button"
        aria-label={next}
        disabled={atEnd}
        onClick={() => move(1)}
        className={cx(arrow, '-right-5')}
      >
        <BackIcon className="rotate-180" />
      </button>
    </div>
  );
}
