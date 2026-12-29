import { create } from 'zustand';

/** What the seats step says beside the map. Lists hold seat names. */
export type SeatNotice =
  | { kind: 'hint' | 'best' | 'premium' | 'limit' | 'choose' }
  | { kind: 'noneTogether'; count: number }
  | { kind: 'taken'; lost: string[]; kept: string[] };

/** Kept outside the page, because a payment that lost its seats also leaves a message here. */
export const useSeatNotice = create<{ notice: SeatNotice }>()(() => ({ notice: { kind: 'hint' } }));

export const tellAboutSeats = (notice: SeatNotice) => useSeatNotice.setState({ notice });
