import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';

/** One quiet block. Give it the shape of the content that is coming. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cx('motion-breathe block bg-strip', className)} />;
}

/** Wraps a group of skeletons and tells screen readers once that something is loading. */
export function SkeletonGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <div role="status" className={className}>
      <span className="sr-only">{t('loading')}</span>
      {children}
    </div>
  );
}
