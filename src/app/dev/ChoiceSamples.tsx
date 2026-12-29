import { useState } from 'react';
import { BigWordList } from '@/shared/ui/BigWordList';
import { DayTiles } from '@/shared/ui/DayTiles';
import { ShowtimeChip } from '@/shared/ui/ShowtimeChip';
import { Stepper } from '@/shared/ui/Stepper';
import { WordTabs } from '@/shared/ui/WordTabs';

const days = [
  { value: '25', top: 'Today', main: '25', name: 'Today, Friday 25 December' },
  { value: '26', top: 'Sat', main: '26', name: 'Saturday 26 December' },
  { value: '27', top: 'Sun', main: '27', name: 'Sunday 27 December', dimmed: true },
  { value: 'soon', top: 'Soon', main: 'Feb', name: 'Coming soon' },
];
const kinds = [
  { value: 'all', label: 'All movies' },
  { value: 'local', label: 'Local' },
  { value: 'international', label: 'International' },
] as const;
const offers = [
  { value: 'mornings', label: 'Weekday mornings' },
  { value: 'family', label: 'Family of four' },
  { value: 'student', label: 'Student Tuesday' },
] as const;

export function ChoiceSamples() {
  const [day, setDay] = useState('25');
  const [kind, setKind] = useState<(typeof kinds)[number]['value']>('all');
  const [offer, setOffer] = useState<(typeof offers)[number]['value']>('mornings');
  const [count, setCount] = useState(1);
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="space-y-8">
        <DayTiles label="Day" days={days} value={day} onChange={setDay} />
        <WordTabs label="Which movies" options={kinds} value={kind} onChange={setKind} />
        <WordTabs
          label="Which movies, by colour"
          mark="colour"
          options={kinds}
          value={kind}
          onChange={setKind}
        />
        <Stepper item="Salted popcorn" value={count} onChange={setCount} max={4} />
        <div className="flex flex-wrap gap-2">
          <ShowtimeChip time="2:30 pm" to="/dev/ui" status="Last few seats" />
          <ShowtimeChip time="7:15 pm" to="/dev/ui" status="Seats available" />
          <ShowtimeChip time="10:15 pm" to="/dev/ui" status="Sold out" disabled />
        </div>
      </div>
      <BigWordList
        label="Offers"
        options={offers}
        value={offer}
        onChange={setOffer}
        selectOnHover
      />
    </div>
  );
}
