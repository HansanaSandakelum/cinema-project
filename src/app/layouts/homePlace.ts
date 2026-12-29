import { createContext } from 'react';

/** The parts of the home page, from top to bottom. */
export type HomePlace = 'today' | 'movies' | 'hall' | 'offers' | 'rewards' | 'visit';

/** The home page says which part is on the screen. The menus show it. */
export const HomePlaceContext = createContext<((place: HomePlace | null) => void) | null>(null);
