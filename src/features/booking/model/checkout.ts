import { create } from 'zustand';

/**
 * What is typed on the payment page. It stays in memory, so that going back a step keeps it,
 * and it is never saved. Loading the page again forgets it.
 */
interface Checkout {
  /** Set only after the server accepted the code. */
  promoCode: string;
  pointsToUse: number;
  contact: { name: string; mobile: string; email: string };
}

export const emptyCheckout: Checkout = {
  promoCode: '',
  pointsToUse: 0,
  contact: { name: '', mobile: '', email: '' },
};

export const useCheckout = create<Checkout>()(() => emptyCheckout);

/** The same key for the same booking, so that a second press cannot charge twice. */
export function createKeyKeeper(newKey: () => string = () => crypto.randomUUID()) {
  let last: { input: string; key: string } | undefined;
  return {
    keyFor(input: unknown): string {
      const text = JSON.stringify(input);
      if (last?.input !== text) last = { input: text, key: newKey() };
      return last.key;
    },
    /** After a refused payment, the next press is a new payment. */
    forget() {
      last = undefined;
    },
  };
}
