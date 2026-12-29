import { createContext, use, useEffect, useRef } from 'react';

/** The one brass button in the top bar, or in the bottom bar on a phone. */
export interface PageAction {
  label: string;
  /** Where it goes. Without `to`, the button calls `onPress`. With neither, it only says how things are. */
  to?: string;
  onPress?: (() => void) | undefined;
  /** For pages that show the same button themselves on a wide screen. */
  phoneOnly?: boolean;
}

export const PageActionContext = createContext<((action: PageAction | null) => void) | null>(null);

/** A page calls this to set the button. Pages that do not call it have no button. */
export function usePageAction(action: PageAction | null) {
  const setAction = use(PageActionContext);
  const press = useRef(action?.onPress);
  useEffect(() => {
    press.current = action?.onPress;
  });
  const { label, to, phoneOnly = false } = action ?? {};
  const canPress = Boolean(action?.onPress);
  useEffect(() => {
    if (!label || !setAction) return;
    setAction({
      label,
      phoneOnly,
      ...(to && { to }),
      ...(canPress && { onPress: () => press.current?.() }),
    });
    return () => setAction(null);
  }, [label, to, canPress, phoneOnly, setAction]);
}
