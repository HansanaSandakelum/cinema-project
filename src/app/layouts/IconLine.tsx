import { cx } from '@/shared/lib/cx';

/**
 * The line under an icon in the top bar: there for the current page, and drawn in under the
 * pointer. The link needs the classes `group relative`.
 *
 * `[:hover]` is on purpose. Tailwind's own `hover` does nothing on a computer whose first input is
 * a touch screen, even when a mouse is used.
 */
export function IconLine({ current = false }: { current?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'absolute inset-x-2 bottom-1 h-0.75 rounded-full bg-seat-bright transition-[scale] duration-500 ease-out-soft group-focus-visible:scale-x-100 md:inset-x-3 group-[:hover]:scale-x-100',
        !current && 'scale-x-0',
      )}
    />
  );
}
