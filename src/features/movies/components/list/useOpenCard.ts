import { useState } from 'react';
import type { Reminder } from '../useReminder';

/** One poster at a time shows its times. Returns what each card needs to know. */
export function useOpenCard(reminder: Reminder) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (id: string) => ({
    open: openId === id,
    onOpen: () => setOpenId(id),
    onClose: () => {
      // The reminder dialog takes the focus away, but the poster must stay open behind it.
      if (!reminder.isAsking) setOpenId((open) => (open === id ? null : open));
    },
  });
}
