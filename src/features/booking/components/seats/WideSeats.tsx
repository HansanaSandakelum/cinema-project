import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Movie } from '@/features/movies';
import type { SeatMap } from '@/features/showtimes';
import { PageTitle } from '@/shared/ui/PageTitle';
import { SeatLegend } from './SeatLegend';
import { SeatMapView } from './SeatMapView';
import { SeatView } from './SeatView';
import { TicketCount } from './TicketCount';

export interface SeatsViewProps {
  map: SeatMap;
  movie: Movie;
  when: { date: string; time: string };
  chosen: readonly string[];
  onToggle: (id: string) => void;
  onCount: (count: number) => void;
  /** What just happened, or what is wrong. */
  message: ReactNode;
}

/** The whole hall at once, with the number of tickets and the view from a seat above it. */
export function WideSeats(props: SeatsViewProps) {
  const { map, movie, when, chosen, onToggle, onCount, message } = props;
  const { t } = useTranslation('booking');
  const [looked, setLooked] = useState<string>();
  const [pressed, setPressed] = useState('');
  // A free seat can be tried by pointing at it. After that the selected seat is back.
  const view = looked ?? (chosen.includes(pressed) ? pressed : chosen[0]);
  return (
    <div className="side-padding flex flex-1 flex-col gap-4 pt-5 pb-5">
      <div className="flex min-h-34 items-start justify-between gap-x-8">
        <div className="min-w-0 flex-1">
          <PageTitle className="text-[2.75rem] leading-none font-medium tracking-[-0.045em]">
            {t('seats.title')}
          </PageTitle>
          <p className="mt-2 text-mist min-[65rem]:hidden">
            {t('seats.short', { movie: movie.title, time: t('seats.when', when) })}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <TicketCount count={chosen.length} onChange={onCount} />
            <div className="min-w-52 flex-1">{message}</div>
          </div>
        </div>
        {view && <SeatView map={map} seatId={view} posterUrl={movie.posterUrl} />}
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col items-center">
        <span
          aria-hidden="true"
          className="absolute inset-x-[8%] top-2.5 h-[46%] bg-radial-[ellipse_50%_100%_at_50%_0] from-text/13 to-text/0"
        />
        <svg
          viewBox="0 0 800 46"
          aria-hidden="true"
          className="motion-seen relative w-[84%] max-w-260 shrink-0"
        >
          <path
            d="M6 40Q400-22 794 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
        <p aria-hidden="true" className="relative text-[0.9375rem] text-mist">
          {t('seats.screen')}
        </p>
        <div className="relative my-auto w-full py-3">
          <SeatMapView
            map={map}
            rows={map.rows}
            chosen={chosen}
            onToggle={(id) => {
              setPressed(id);
              onToggle(id);
            }}
            onLook={setLooked}
          />
        </div>
        <SeatLegend map={map} />
      </div>
    </div>
  );
}
