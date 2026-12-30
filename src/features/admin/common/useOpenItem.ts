import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';

export const NEW = 'new';
/** Marks a move that follows saving, so that nobody is asked about unsaved changes. */
export const afterSaving = { saved: true };

/** Which item is open beside the list. It is in the address, so that back and refresh work. */
export function useOpenItem() {
  const [params, setParams] = useSearchParams();
  const openId = params.get('open') ?? undefined;

  const last = useRef<string>(undefined);
  useEffect(() => {
    if (last.current && !openId) {
      // Back to the button that opened it.
      const opener = document.querySelector<HTMLElement>(
        `[data-open="${CSS.escape(last.current)}"]`,
      );
      (opener ?? document.querySelector<HTMLElement>('h1[tabindex="-1"]'))?.focus();
    }
    last.current = openId;
  }, [openId]);

  const change = (id: string | undefined, extra: Record<string, string>, saved: boolean) =>
    setParams(
      (now) => {
        const next = new URLSearchParams(now);
        next.delete('day');
        if (id) next.set('open', id);
        else next.delete('open');
        for (const [name, value] of Object.entries(extra)) next.set(name, value);
        return next;
      },
      { preventScrollReset: true, state: saved ? afterSaving : null },
    );

  return {
    openId,
    params,
    open: (id: string, extra: Record<string, string> = {}) => change(id, extra, false),
    close: () => change(undefined, {}, false),
    /** After saving: open the new item, or close. */
    saved: (id?: string, extra: Record<string, string> = {}) => change(id, extra, true),
  };
}
