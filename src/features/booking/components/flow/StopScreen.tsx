import { useEffect, useRef, type ReactNode } from 'react';
import { PageMeta } from '@/shared/ui/PageTitle';
import { RisingTitle } from '@/shared/ui/RisingTitle';

interface StopScreenProps {
  title: string;
  children: ReactNode;
  /** What the person can do now. */
  actions?: ReactNode;
}

/** Takes the place of a step that cannot go on. It takes the focus, so that it is read out. */
export function StopScreen({ title, children, actions }: StopScreenProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }, [title]);
  return (
    <div ref={box} className="side-padding flex flex-1 flex-col justify-center py-14">
      <PageMeta title={title} personal />
      <RisingTitle text={title} className="max-w-[12em] text-hero" />
      <div className="motion-seen mt-6 max-w-[34em] space-y-2 text-xl text-mist">{children}</div>
      {actions && <div className="motion-seen mt-8 flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}
