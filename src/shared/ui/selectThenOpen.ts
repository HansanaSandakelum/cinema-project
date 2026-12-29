import { useRef, type MouseEvent, type PointerEvent } from 'react';

/**
 * For a link that shows something first. Pointing at it, focusing it or the first tap selects it.
 * A click, Enter or a second tap follows the link.
 */
export function useSelectThenOpen(selected: boolean, onSelect: () => void, onOpen?: () => void) {
  // A tap also gives focus, which selects. This remembers how it was before the tap.
  const opens = useRef(true);
  return {
    onMouseEnter: onSelect,
    onFocus: onSelect,
    onPointerDown: (event: PointerEvent) => {
      opens.current = selected || event.pointerType === 'mouse';
    },
    onClick: (event: MouseEvent) => {
      if (!opens.current) {
        event.preventDefault();
        // Focus does not come again when the link already had it.
        onSelect();
      } else {
        onOpen?.();
      }
      opens.current = true;
    },
  };
}
