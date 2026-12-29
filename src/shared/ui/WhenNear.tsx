import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { cx } from '@/shared/lib/cx';
import { ErrorState } from './ErrorState';
import { Skeleton, SkeletonGroup } from './Skeleton';

interface WhenNearProps {
  /** Unique on the site. A section that was loaded once is there at once the next time. */
  name: string;
  load: () => Promise<{ Component: ComponentType }>;
  /** Keeps the room that the section will need, so that the page does not jump. */
  room: string;
}

/** Loads a part of a page shortly before the visitor scrolls to it. */
export function WhenNear({ name, load, room }: WhenNearProps) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const { data, error, refetch, isFetching } = useQuery({
    queryKey: ['page section', name],
    queryFn: load,
    enabled: near,
    staleTime: Infinity,
    gcTime: Infinity,
    structuralSharing: false,
  });

  useEffect(() => {
    if (near || !box.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) setNear(true);
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [near]);

  if (data) return <data.Component />;
  return (
    <div ref={box} className={cx('side-padding py-20', room)}>
      {error ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      ) : (
        near && (
          <SkeletonGroup>
            <Skeleton className="h-(--text-title) max-w-lg" />
            <Skeleton className="mt-10 h-[50vh]" />
          </SkeletonGroup>
        )
      )}
    </div>
  );
}
