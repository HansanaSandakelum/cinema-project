import { useEffect, useState, type RefObject } from 'react';

/** True while any part of the element is on the screen. */
export function useInView(box: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver((entries) =>
      setInView(entries.at(-1)?.isIntersecting ?? true),
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [box]);
  return inView;
}
