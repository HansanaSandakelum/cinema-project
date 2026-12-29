import { useViewTransitionState } from 'react-router';

let opened: string | undefined;

/** Call this when a link to a movie is followed, with the key of the poster it belongs to. */
export const rememberPoster = (key: string) => {
  opened = key;
};

/**
 * The name that lets a poster grow into the movie page, and shrink back afterwards. The same movie
 * can be on a page more than once and a name may be used once only, so just the clicked one has it.
 */
export function useOpeningPoster(to: string, key: string): string | undefined {
  const isMoving = useViewTransitionState(to);
  return isMoving && opened === key ? 'open-poster' : undefined;
}
