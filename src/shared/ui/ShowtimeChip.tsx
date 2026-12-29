import { Link } from 'react-router';
import { cx } from '@/shared/lib/cx';

interface ShowtimeChipProps {
  /** "7:15 pm" */
  time: string;
  to: string;
  /** Seat status in words. It is read out with the time. */
  status: string;
  /** Read out in place of the time and status, when the movie or day is not clear. */
  name?: string;
  /** Sold out or already started. */
  disabled?: boolean;
}

const base =
  'inline-flex min-h-11 items-center rounded-chip px-2.5 text-[0.9375rem] font-semibold whitespace-nowrap tabular-nums';

export function ShowtimeChip({ time, to, status, name, disabled }: ShowtimeChipProps) {
  if (disabled) {
    return (
      <span className={cx(base, 'gap-1.5 bg-strip text-mist')}>
        <s>{time}</s> {status}
      </span>
    );
  }
  return (
    <Link
      to={to}
      aria-label={name ?? `${time}, ${status}`}
      className={cx(
        base,
        'motion-press bg-action/15 text-action hover:bg-action hover:text-ink focus-visible:bg-action focus-visible:text-ink',
      )}
    >
      {time}
    </Link>
  );
}
