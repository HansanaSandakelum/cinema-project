import { cx } from '@/shared/lib/cx';

export interface DayTile {
  value: string;
  /** Small line, "Sat" */
  top: string;
  /** Large line, "26" */
  main: string;
  /** Full name for screen readers, "Saturday 26 December" */
  name: string;
  /** Nothing to show that day. The tile still works. */
  dimmed?: boolean;
}

interface DayTilesProps {
  label: string;
  days: readonly DayTile[];
  value: string;
  onChange: (value: string) => void;
}

export function DayTiles({ label, days, value, onChange }: DayTilesProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {days.map((day) => {
        const selected = day.value === value;
        return (
          <button
            key={day.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(day.value)}
            className={cx(
              'motion-press rounded-control h-17 max-w-23 flex-[1_1_3.75rem] leading-[1.15]',
              selected ? 'bg-seat text-text' : 'hover:bg-seat/55 hover:text-text',
              !selected && (day.dimmed ? 'text-line-strong' : 'text-mist'),
            )}
          >
            <span className="block text-[0.9375rem]">{day.top} </span>
            <span className="block text-[1.5625rem] font-medium tracking-[-0.04em] tabular-nums">
              {day.main}
            </span>
            <span className="sr-only">, {day.name}</span>
          </button>
        );
      })}
    </div>
  );
}
