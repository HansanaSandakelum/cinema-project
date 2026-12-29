import { use, useEffect, type RefObject } from 'react';
import { HomePlaceContext, type HomePlace } from '../layouts/homePlace';

/** Tells the menus which `data-place` inside the box is in the middle of the screen. */
export function usePlaceOnScreen(box: RefObject<HTMLElement | null>) {
  const setPlace = use(HomePlaceContext);
  useEffect(() => {
    if (!setPlace || !box.current) return;
    const parts = [...box.current.querySelectorAll<HTMLElement>('[data-place]')];
    // Two parts can touch the line at once, so it is remembered which ones do.
    const onLine = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) onLine.add(target);
          else onLine.delete(target);
        const part = parts.find((one) => onLine.has(one));
        if (part) setPlace(part.dataset.place as HomePlace);
      },
      // A thin line across the middle of the screen.
      { rootMargin: '-50% 0px -49% 0px' },
    );
    parts.forEach((part) => observer.observe(part));
    return () => {
      observer.disconnect();
      setPlace(null);
    };
  }, [box, setPlace]);
}
