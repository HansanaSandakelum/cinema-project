import { useState } from 'react';
import type { Slot } from '../../model/homeDays';

interface Turn {
  current: Slot | undefined;
  /** The showing before this one. Its picture stays underneath while the new one comes in. */
  from: Slot | undefined;
  forward: boolean;
}

/** Remembers which showing was open before, so that the new one slides in from the right side. */
export function useTurn(slots: readonly Slot[], current: Slot | undefined): Turn {
  const [turn, setTurn] = useState<Turn>({ current, from: undefined, forward: true });
  if (turn.current?.id === current?.id) return turn;
  const place = (slot: Slot | undefined) => slots.findIndex(({ id }) => id === slot?.id);
  const [old, now] = [place(turn.current), place(current)];
  const startsAgain = old === slots.length - 1 && now === 0;
  const next = { current, from: turn.current, forward: now > old || startsAgain };
  setTurn(next);
  return next;
}
