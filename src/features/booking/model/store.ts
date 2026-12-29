import * as z from 'zod';
import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import { pickupSchema, type FoodChoice } from './schemas';

/** Only IDs, quantities and the pickup time. Never a name, a number or an address. */
const draftSchema = z.object({
  seatIds: z.array(z.string()),
  holdId: z.string().nullable(),
  /** Food ID to quantity. */
  food: z.record(z.string(), z.int().positive()),
  pickup: pickupSchema,
  /** How many seats to look for, after the person moved to another time. */
  tickets: z.int().min(0).default(0),
  /** The booking that was last sent to the payment page. */
  reference: z.string().nullable(),
});
export type Draft = z.infer<typeof draftSchema>;

const emptyDraft: Draft = {
  seatIds: [],
  holdId: null,
  food: {},
  pickup: 'before',
  tickets: 0,
  reference: null,
};

const savedSchema = z.object({
  drafts: z.record(z.string(), draftSchema),
  /** Opens a guest's bookings. It is sent in a header and never shown or logged. */
  tokens: z.record(z.string(), z.string()),
  /** What the return page asks about. The address there is never trusted. */
  lastPaid: z.object({ reference: z.string(), showtimeId: z.string() }).nullable(),
});
type Saved = z.infer<typeof savedSchema>;

interface BookingStore extends Saved {
  change: (showtimeId: string, part: Partial<Draft>) => void;
  setFood: (showtimeId: string, id: string, quantity: number) => void;
  sentToPay: (showtimeId: string, booking: { reference: string; accessToken: string }) => void;
  /** Another time: the food and the number of tickets come along, the seats do not. */
  moveDraft: (from: string, to: string) => void;
  clear: (showtimeId: string) => void;
}

const empty: Saved = { drafts: {}, tokens: {}, lastPaid: null };
const draftIn = ({ drafts }: Saved, id: string): Draft => drafts[id] ?? emptyDraft;

/** What has been chosen so far, for each showing. It lives as long as the browser tab. */
export const useBookingStore = create<BookingStore>()(
  devtools(
    persist(
      (set) => {
        const update = (name: string, id: string, change: (draft: Draft) => Partial<Draft>) =>
          set(
            (state) => {
              const draft = draftIn(state, id);
              return { drafts: { ...state.drafts, [id]: { ...draft, ...change(draft) } } };
            },
            false,
            `booking/${name}`,
          );
        return {
          ...empty,
          change: (showtimeId, part) => update('change', showtimeId, () => part),
          setFood: (showtimeId, id, quantity) =>
            update('setFood', showtimeId, ({ food: { [id]: _before, ...others } }) => ({
              food: quantity > 0 ? { ...others, [id]: quantity } : others,
            })),
          sentToPay: (showtimeId, { reference, accessToken }) => {
            update('sentToPay', showtimeId, () => ({ reference }));
            set(
              ({ tokens }) => ({
                tokens: { ...tokens, [reference]: accessToken },
                lastPaid: { reference, showtimeId },
              }),
              false,
              'booking/keepToken',
            );
          },
          moveDraft: (from, to) =>
            set(
              ({ drafts: { [from]: old, ...drafts } }) =>
                old
                  ? {
                      drafts: {
                        ...drafts,
                        [to]: {
                          ...emptyDraft,
                          food: old.food,
                          pickup: old.pickup,
                          tickets: old.seatIds.length || old.tickets,
                        },
                      },
                    }
                  : {},
              false,
              'booking/moveDraft',
            ),
          clear: (showtimeId) =>
            set(
              ({ drafts: { [showtimeId]: _done, ...drafts } }) => ({ drafts }),
              false,
              'booking/clear',
            ),
        };
      },
      {
        name: 'booking',
        storage: createJSONStorage(() => sessionStorage),
        partialize: ({ drafts, tokens, lastPaid }) => ({ drafts, tokens, lastPaid }),
        // A damaged copy is the same as no copy.
        merge: (saved, current) => ({ ...current, ...savedSchema.safeParse(saved).data }),
      },
    ),
    { name: 'booking', enabled: import.meta.env.DEV },
  ),
);

export const useDraft = (showtimeId: string): Draft =>
  useBookingStore((state) => draftIn(state, showtimeId));

export const foodChoices = ({ food }: Pick<Draft, 'food'>): FoodChoice[] =>
  Object.entries(food).map(([id, quantity]) => ({ id, quantity }));
