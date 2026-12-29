import { createContext, use } from 'react';

export type ToastTone = 'neutral' | 'danger';

export interface Messages {
  /** Shows a short message for a few seconds, and reads it out. */
  toast: (text: string, tone?: ToastTone) => void;
  /** Only reads it out. For changes that are already visible, such as a new total. */
  announce: (text: string) => void;
}

export const MessagesContext = createContext<Messages | null>(null);

export function useMessages(): Messages {
  const messages = use(MessagesContext);
  if (!messages) throw new Error('useMessages needs a ToastProvider above it');
  return messages;
}
