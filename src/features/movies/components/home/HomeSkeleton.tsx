import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { homeFrame, homeLeft, homeRight, openStrip } from './HomeWide';

const five = [0, 1, 2, 3, 4];

export function HomeSkeleton() {
  return (
    <SkeletonGroup>
      <div className={`${homeFrame} max-sm:hidden`}>
        <div className={homeLeft}>
          <Skeleton className="rounded-control h-17" />
          <div>
            <Skeleton className="h-[calc(var(--text-title)*1.9)] w-4/5" />
            <Skeleton className="mt-5 h-20" />
            <Skeleton className="rounded-control mt-7.5 h-14.5 w-64" />
          </div>
        </div>
        <div style={openStrip} className={homeRight}>
          {five.map((index) => (
            <span
              key={index}
              className="flex pt-8.5"
              style={{ flex: index === 3 ? '0 0 var(--open)' : '1 1 0%' }}
            >
              <Skeleton className="flex-1" />
            </span>
          ))}
        </div>
      </div>
      <div className="flex min-h-[calc(100dvh-var(--top))] flex-col gap-1 pt-24 pb-23 sm:hidden">
        {five.map((index) => (
          <Skeleton key={index} className={index === 3 ? 'flex-[5]' : 'flex-1'} />
        ))}
      </div>
    </SkeletonGroup>
  );
}
