import { useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Booking } from '@/features/booking';
import { formatDayMonth, toCinemaDate } from '@/shared/lib/dates';
import { cx } from '@/shared/lib/cx';
import { useIsPhone } from '@/shared/lib/useMediaQuery';
import { rememberPoster, useOpeningPoster } from '@/shared/ui/openingPoster';
import { Poster } from '@/shared/ui/Poster';
import { useSelectThenOpen } from '@/shared/ui/selectThenOpen';
import { SideScroller } from '@/shared/ui/SideScroller';

const delay = (index: number) => ({ '--delay': `${200 + index * 90}ms` }) as CSSProperties;

function useVisitLine() {
  const { t } = useTranslation('account');
  return ({ showtime, seats }: Booking) =>
    t('visits.line', {
      date: formatDayMonth(toCinemaDate(showtime.startsAt)),
      count: seats.length,
    });
}

/** The posters of the movies a member has seen. The one that is pointed at grows and lights up. */
export function PastVisits({ visits }: { visits: Booking[] }) {
  const { t } = useTranslation('account');
  const isPhone = useIsPhone();
  const [picked, setPicked] = useState<string>();
  const open = visits.find(({ reference }) => reference === picked) ?? visits[0];
  if (isPhone) {
    return (
      <ul aria-label={t('visits.label')} className="-mx-4.5 mt-2 flex flex-col gap-1">
        {visits.map((visit, index) => (
          <PhoneVisit key={visit.reference} visit={visit} index={index} />
        ))}
      </ul>
    );
  }
  return (
    <div role="group" aria-label={t('visits.label')} className="mt-4.5">
      <SideScroller
        previous={t('visits.later')}
        next={t('visits.earlier')}
        className="h-[max(26rem,calc(100dvh-var(--top)-8.5rem))] gap-2.5"
      >
        {visits.map((visit, index) => (
          <VisitStrip
            key={visit.reference}
            visit={visit}
            index={index}
            selected={visit === open}
            onSelect={() => setPicked(visit.reference)}
          />
        ))}
      </SideScroller>
    </div>
  );
}

interface VisitStripProps {
  visit: Booking;
  index: number;
  selected: boolean;
  onSelect: () => void;
}

function VisitStrip({ visit, index, selected, onSelect }: VisitStripProps) {
  const line = useVisitLine();
  const { movie, reference } = visit;
  const to = `/movies/${movie.slug}`;
  const selecting = useSelectThenOpen(selected, onSelect, () => rememberPoster(reference));
  const openingName = useOpeningPoster(to, reference);
  return (
    <Link
      to={to}
      viewTransition
      {...selecting}
      className={cx(
        'flex min-w-44 basis-0 flex-col transition-[flex-grow] duration-850 ease-out-soft',
        selected ? 'grow-[1.7]' : 'grow',
      )}
    >
      <span
        className="animate-rise motion-delay relative block min-h-0 flex-1 overflow-hidden"
        style={{ ...delay(index), viewTransitionName: openingName } as CSSProperties}
      >
        <Poster
          title={movie.title}
          src={movie.posterUrl}
          alt=""
          lit={selected}
          sizes="45vw"
          className="aspect-auto h-full"
        />
      </span>
      <span className="mt-2.5 font-semibold">{movie.title}</span>
      <span className="text-mist">{line(visit)}</span>
    </Link>
  );
}

function PhoneVisit({ visit, index }: { visit: Booking; index: number }) {
  const { t } = useTranslation('account');
  const line = useVisitLine();
  const { movie } = visit;
  return (
    <li className="animate-rise motion-delay" style={delay(index)}>
      <Link
        to={`/movies/${movie.slug}`}
        className="relative isolate flex h-23 items-end justify-between gap-4 overflow-hidden px-4.5 pb-2.5 leading-tight"
      >
        <span className="absolute inset-0 -z-10">
          <Poster
            title=""
            src={movie.posterUrl}
            alt=""
            lit={false}
            sizes="100vw"
            className="aspect-auto h-full"
          />
          <span className="absolute inset-0 bg-page/65" />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{movie.title}</span>
          <span className="block text-[0.9375rem] text-mist">{line(visit)}</span>
        </span>
        {movie.status === 'showing' && (
          <span className="shrink-0 font-semibold">{t('visits.again')}</span>
        )}
      </Link>
    </li>
  );
}
