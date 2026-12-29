import { useState } from 'react';
import { ApiError } from '@/shared/api/errors';
import { useHold } from '../../api/bookingQueries';
import type { Hold } from '../../model/schemas';

export interface CheckedHold {
  hold: Hold | undefined;
  /** There was a hold, and it is over. */
  hasEnded: boolean;
  isChecked: boolean;
  /** The server could not be asked. */
  error: Error | null;
  /** The time that the server gave has passed. */
  end: () => void;
  recheck: () => void;
}

/** Whether the seats are still held. The server decides, and its `expiresAt` is only counted down. */
export function useCheckedHold(id: string | null): CheckedHold {
  const { data, error, refetch } = useHold(id);
  const [endedId, setEndedId] = useState<string | null>(null);
  const isRefused =
    error instanceof ApiError && (error.code === 'HOLD_EXPIRED' || error.code === 'NOT_FOUND');
  const hasEnded = id !== null && (endedId === id || isRefused);
  return {
    hold: id === null || hasEnded ? undefined : data,
    hasEnded,
    isChecked: id === null || hasEnded || data !== undefined,
    error: isRefused || data ? null : error,
    end: () => setEndedId(id),
    recheck: () => void refetch(),
  };
}
