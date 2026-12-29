import type { ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';

export type StatusTone = 'neutral' | 'highlight' | 'light' | 'danger';

const tones: Record<StatusTone, string> = {
  neutral: 'bg-raised text-text',
  highlight: 'bg-highlight text-ink',
  light: 'bg-text text-ink',
  danger: 'bg-danger-panel text-danger-text',
};

/** A status in words. The colour only supports the words. */
export function StatusTag({
  tone = 'neutral',
  children,
}: {
  tone?: StatusTone;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        'inline-block rounded-md px-2.5 py-0.5 text-[0.9375rem] font-semibold whitespace-nowrap',
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
