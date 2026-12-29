import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { isFilledIn, site } from '@/config/site';
import { cx } from '@/shared/lib/cx';
import { RisingTitle } from '@/shared/ui/RisingTitle';
import { mapsLink } from '../model/mapsLink';

const { street, city } = site.address;

/** The address, the facts and the map. It opens the visit page and is also on the home page. */
export function VisitIntro({ level, children }: { level: 1 | 2; children?: ReactNode }) {
  const { t } = useTranslation('visit');
  return (
    <section
      aria-label={t('meta')}
      className="flex flex-col lg:min-h-[max(min(100dvh,62.5vw),42.5rem)] lg:flex-row"
    >
      <div
        className={cx(
          'side-padding flex min-w-0 flex-1 flex-col justify-between gap-12 pb-11',
          level === 1 ? 'pt-[calc(var(--top)+2.25rem)]' : 'pt-16',
        )}
      >
        <RisingTitle
          level={level}
          text={`${street}, ${city}`}
          className="text-[clamp(2.875rem,6.7vw,9.375rem)] [overflow-wrap:anywhere]"
        />
        <div>
          <Facts />
          {children}
        </div>
      </div>
      <div
        className={cx(
          'flex min-h-105 items-center justify-center bg-panel text-mist lg:w-1/2',
          level === 1 ? 'motion-sliver' : 'motion-reveal',
        )}
      >
        {mapsLink ? (
          <a href={mapsLink} className="underline underline-offset-4">
            {t('maps')}
          </a>
        ) : (
          t('map')
        )}
      </div>
    </section>
  );
}

function Facts() {
  const { t } = useTranslation('visit');
  const { boxOfficeOpens, parkingSpaces, buses } = site.visit;
  const contact = (value: string, href: string): ReactNode =>
    isFilledIn(value) ? (
      <a href={href} className="hover:text-action">
        {value}
      </a>
    ) : (
      value
    );
  const facts: [string, ReactNode][] = [
    [t('facts.open'), t('facts.openText', { opens: boxOfficeOpens })],
    [t('facts.parking'), t('facts.parkingText', { spaces: parkingSpaces, buses })],
    [t('facts.call'), contact(site.hotline, `tel:${site.hotline.replace(/\s/g, '')}`)],
    [t('facts.email'), contact(site.email, `mailto:${site.email}`)],
  ];
  return (
    <dl className="motion-seen grid grid-cols-[6.875rem_minmax(0,1fr)] gap-y-3.5 text-xl leading-[1.4]">
      {facts.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-soft">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
