import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Movie } from '@/features/movies';
import type { SeatMap } from '@/features/showtimes';
import { PageTitle } from '@/shared/ui/PageTitle';
import { WordTabs } from '@/shared/ui/WordTabs';
import { hallParts } from '../../model/hallShape';
import { PeoplePicker } from './PeoplePicker';
import { SeatLegend } from './SeatLegend';
import { SeatMapView } from './SeatMapView';

interface PhoneSeatsProps {
  map: SeatMap;
  movie: Movie;
  time: string;
  chosen: readonly string[];
  onToggle: (id: string) => void;
  onPick: (count: number) => void;
  message: ReactNode;
}

/** Seats on a phone: one part of the hall at a time, large enough for a thumb. */
export function PhoneSeats(props: PhoneSeatsProps) {
  const { map, movie, time, chosen, onToggle, onPick, message } = props;
  const { t } = useTranslation('booking');
  const parts = hallParts(map);
  const [picked, setPicked] = useState<number>();

  // Until somebody opens a part, the one with the chosen seats is shown, or the middle one.
  const withSeats = parts.findIndex(({ rows }) =>
    rows.some(({ seats }) => seats.some(({ id }) => chosen.includes(id))),
  );
  const current = picked ?? (withSeats >= 0 ? withSeats : Math.floor((parts.length - 1) / 2));
  const part = parts[current] ?? parts[0];

  return (
    <div className="flex flex-1 flex-col gap-3 px-4.5 pt-4 pb-6">
      <PageTitle className="sr-only">{t('seats.title')}</PageTitle>
      <p className="text-center text-base">{t('seats.short', { movie: movie.title, time })}</p>
      <PeoplePicker
        count={chosen.length}
        onPick={(count) => {
          setPicked(undefined);
          onPick(count);
        }}
      />
      {message}
      <div aria-hidden="true" className="relative mt-1 h-19">
        {movie.posterUrl && (
          <>
            <img
              src={movie.posterUrl}
              alt=""
              className="absolute inset-0 h-16 w-full object-cover object-[50%_22%] [clip-path:polygon(0_0,100%_0,93%_100%,7%_100%)]"
            />
            <img
              src={movie.posterUrl}
              alt=""
              className="absolute top-10 left-[5%] h-36 w-[90%] object-cover object-[50%_22%] opacity-40 blur-[34px]"
            />
          </>
        )}
      </div>
      {parts.length > 1 && (
        <div className="relative flex justify-center">
          <WordTabs
            label={t('seats.parts')}
            options={parts.map(({ name }, index) => ({
              value: String(index),
              label: name ? t(`seats.part.${name}`) : t('seats.part.other', { number: index + 1 }),
            }))}
            value={String(current)}
            onChange={(value) => setPicked(Number(value))}
          />
        </div>
      )}
      {part && (
        <div key={current} className="relative -mx-3">
          <SeatMapView
            phone
            map={map}
            rows={part.rows}
            chosen={chosen}
            onToggle={(id) => {
              setPicked(current);
              onToggle(id);
            }}
            onLook={() => undefined}
          />
        </div>
      )}
      <SeatLegend phone map={map} />
    </div>
  );
}
