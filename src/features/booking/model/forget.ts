import { emptyCheckout, useCheckout } from './checkout';
import { useBookingStore } from './store';

/** Leaves no choices, contact details or ticket keys behind for the next person at this computer. */
export function forgetEverything() {
  useCheckout.setState(emptyCheckout);
  useBookingStore.setState({ drafts: {}, tokens: {}, lastPaid: null });
}
