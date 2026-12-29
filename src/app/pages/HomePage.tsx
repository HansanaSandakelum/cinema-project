import { useRef, type ReactNode } from 'react';
import { hallSection } from '@/features/hall';
import { moviesSection } from '@/features/movies';
import { offersSection } from '@/features/offers';
import { rewardsSection } from '@/features/rewards';
import { visitSection } from '@/features/visit';
import { WhenNear } from '@/shared/ui/WhenNear';
import { usePlaceOnScreen } from './usePlaceOnScreen';

const oneScreen = 'min-h-[max(100dvh,42.5rem)]';
const twoScreens = 'min-h-[max(190dvh,85rem)]';

const sections = [
  { name: 'movies', load: moviesSection, room: oneScreen },
  { name: 'hall', load: hallSection, room: twoScreens },
  { name: 'offers', load: offersSection, room: oneScreen },
  { name: 'rewards', load: rewardsSection, room: oneScreen },
  { name: 'visit', load: visitSection, room: oneScreen },
] as const;

/**
 * Today's showings, then one screen for each of the other pages. To add a page, export a
 * section from its feature, add a line here and its name in layouts/homePlace.ts, which lets the
 * menus show it.
 */
export function HomePage({ firstScreen }: { firstScreen: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  usePlaceOnScreen(box);
  return (
    <div ref={box}>
      <div data-place="today">{firstScreen}</div>
      {sections.map((section) => (
        <div key={section.name} data-place={section.name}>
          <WhenNear {...section} />
        </div>
      ))}
    </div>
  );
}
