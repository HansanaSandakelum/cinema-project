import type { ComponentProps } from 'react';
import { cx } from '@/shared/lib/cx';

/** A Midnight box. For staff admin only. */
export function Panel({ className, ...rest }: ComponentProps<'section'>) {
  return <section className={cx('rounded-panel bg-panel p-6', className)} {...rest} />;
}
