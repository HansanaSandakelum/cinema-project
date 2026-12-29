import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { suppliedPoster } from '@/mocks/fixtures/posters';
import { Button } from '@/shared/ui/Button';
import { MovieStrip } from '@/shared/ui/MovieStrip';
import { Poster } from '@/shared/ui/Poster';

const showings = [
  { title: 'Eka Gei Sokari', time: '9:30 am', poster: 'sokari', dimmed: true },
  { title: 'Eda Raa', time: '11:45 am', poster: 'eda-raa' },
  { title: 'King', time: '2:30 pm', poster: 'king' },
  { title: 'Avengers: Doomsday', time: '7:15 pm', poster: 'avengers' },
  { title: 'Broken address', time: '10:15 pm', poster: undefined },
];

export function MovieSamples() {
  const { t } = useTranslation('dev');
  const [selected, setSelected] = useState(3);
  const [round, setRound] = useState(0);
  const [lit, setLit] = useState(false);
  return (
    <div className="space-y-10">
      <Button look="second" onClick={() => setRound(round + 1)}>
        {t('ui.replay')}
      </Button>
      <div className="overflow-x-auto">
        <div key={round} className="flex h-140 min-w-200 gap-2.5 [--open:21.9rem]">
          {showings.map((showing, index) => (
            <MovieStrip
              key={showing.time}
              index={index}
              posterKey={showing.time}
              title={showing.title}
              time={showing.time}
              name={`${showing.title}, ${showing.time}, Seats available`}
              to="/dev/ui"
              posterUrl={showing.poster ? suppliedPoster(showing.poster) : '/missing.jpg'}
              selected={index === selected}
              onSelect={() => setSelected(index)}
              dimmed={showing.dimmed ?? false}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <Poster title="King" src={suppliedPoster('king')} />
        <div onMouseEnter={() => setLit(true)} onMouseLeave={() => setLit(false)}>
          <Poster title="Jumanji: Open World" src={suppliedPoster('jumanji')} lit={lit} />
        </div>
        <Poster title="Broken address" src="/missing.jpg" />
        <Poster title="No poster yet" />
      </div>
    </div>
  );
}
