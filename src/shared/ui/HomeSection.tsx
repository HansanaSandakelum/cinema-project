import { useId, type ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';
import { ButtonLink } from './Button';
import { RisingTitle } from './RisingTitle';

interface HomeSectionProps {
  title: string;
  /** A small title, for a section whose content is already large. */
  quiet?: boolean;
  to: string;
  linkText: string;
  children: ReactNode;
}

/** One screen of the home page that introduces another page and links to it. */
export function HomeSection({ title, quiet, to, linkText, children }: HomeSectionProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="side-padding flex flex-col justify-center gap-8 py-16 lg:min-h-[max(calc(100dvh-var(--top)),36rem)] lg:gap-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        {quiet ? (
          <h2 id={id} className="font-medium text-soft">
            {title}
          </h2>
        ) : (
          <RisingTitle id={id} level={2} text={title} className="text-title" />
        )}
        <ButtonLink to={to} look="second" className={cx(quiet && 'order-last')}>
          {linkText}
        </ButtonLink>
      </div>
      {children}
    </section>
  );
}
