import { createContext, use, useEffect, useRef } from 'react';
import type { Quote } from '../../model/schemas';

/** What a step puts in the booking bar and the order: the choice, its price and the next button. */
export interface BookingBarContent {
  summary: string;
  /** The phone has room for a count only. */
  phoneSummary?: string;
  /** The lines and the total. Undefined while the server works them out. */
  quote: Quote | undefined;
  label: string;
  /** Shorter, for the bars. The order has room for the whole label. */
  phoneLabel?: string;
  /** What to know before pressing the button. */
  note?: string;
  /** Presses still arrive while it is dimmed, so that the page can say what is missing. */
  dimmed?: boolean;
  busy?: boolean;
  /** The ID of the form that the button sends. */
  form?: string;
  onPress?: () => void;
}

export const BookingBarContext = createContext<((bar: BookingBarContent | null) => void) | null>(
  null,
);

export function useBookingBar(content: BookingBarContent) {
  const setBar = use(BookingBarContext);
  const press = useRef(content.onPress);
  useEffect(() => {
    press.current = content.onPress;
  });
  // The parts are compared by value, because a page makes a new object each time it renders.
  const { onPress, ...parts } = content;
  const text = JSON.stringify(parts);
  const canPress = Boolean(onPress);
  useEffect(() => {
    setBar?.({
      ...(JSON.parse(text) as Omit<BookingBarContent, 'onPress'>),
      quote: (JSON.parse(text) as Partial<BookingBarContent>).quote,
      ...(canPress && { onPress: () => press.current?.() }),
    });
  }, [text, canPress, setBar]);
  useEffect(() => () => setBar?.(null), [setBar]);
}
