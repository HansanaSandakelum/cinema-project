import { createContext, use, useEffect, useRef } from 'react';
import type { Money } from '@/shared/lib/money';

/** What a step puts in the booking bar: the choice so far, the total and the next button. */
export interface BookingBarContent {
  summary: string;
  /** The phone has room for a count only. */
  phoneSummary?: string;
  /** Undefined while the server works it out. */
  total: Money | undefined;
  label: string;
  phoneLabel?: string;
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
      total: (JSON.parse(text) as Partial<BookingBarContent>).total,
      ...(canPress && { onPress: () => press.current?.() }),
    });
  }, [text, canPress, setBar]);
  useEffect(() => () => setBar?.(null), [setBar]);
}
