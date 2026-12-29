import type { CSSProperties } from 'react';
import { cx } from '@/shared/lib/cx';

const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * A large number whose digits roll to a new value like a counter. It is hidden from screen
 * readers, so say the number in words next to it.
 */
export function RollingNumber({ text, className }: { text: string; className?: string }) {
  const characters = [...text];
  return (
    <span aria-hidden="true" className={cx('inline-flex leading-none tabular-nums', className)}>
      {characters.map((character, index) => {
        // Counted from the right, so that 90 to 120 rolls and only adds a digit in front.
        const key = characters.length - index;
        return /\d/.test(character) ? (
          <span key={key} className="h-[1em] overflow-y-clip">
            <span
              className="flex flex-col transition-transform duration-700 ease-out-soft [transform:translateY(calc(var(--digit)*-1em))] starting:[transform:none]"
              style={{ '--digit': character } as CSSProperties}
            >
              {digits.map((digit) => (
                <span key={digit} className="h-[1em]">
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={key}>{character}</span>
        );
      })}
    </span>
  );
}
