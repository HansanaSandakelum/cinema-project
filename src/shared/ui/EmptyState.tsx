import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  /** What to do next. */
  text?: string;
  action?: ReactNode;
}

export function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <div className="motion-seen py-10">
      <p className="text-[clamp(2.25rem,4.4vw,4rem)] display">{title}</p>
      {text && <p className="mt-4 max-w-[34em] text-xl text-mist">{text}</p>}
      {action && <div className="mt-7 flex flex-wrap gap-2.5">{action}</div>}
    </div>
  );
}
