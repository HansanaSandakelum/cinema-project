export const CLEANING_MINUTES = 20;

export interface Slot {
  id: string;
  hallId: string;
  startsAt: string;
  endsAt: string;
}

const MINUTE = 60_000;
export const hallFreeAt = (slot: Pick<Slot, 'endsAt'>): string =>
  new Date(new Date(slot.endsAt).getTime() + CLEANING_MINUTES * MINUTE).toISOString();

/** The showing in the same hall that a new one overlaps, with cleaning time counted. */
export function findClash<Other extends Slot>(
  slot: Omit<Slot, 'id'> & { id?: string | undefined },
  others: readonly Other[],
): Other | undefined {
  const time = (iso: string) => new Date(iso).getTime();
  return others.find(
    (other) =>
      other.id !== slot.id &&
      other.hallId === slot.hallId &&
      time(slot.startsAt) < time(hallFreeAt(other)) &&
      time(other.startsAt) < time(hallFreeAt(slot)),
  );
}
