import type { ReactNode } from 'react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { BookingBarContent } from './barContent';
import { NextButton } from './NextButton';

interface OrderPanelProps {
  content: BookingBarContent;
  /** How long the seats are held. */
  hold: ReactNode;
  children: ReactNode;
}

/** The order beside the step on a wide screen. It stays in place and holds the next button. */
export function OrderPanel({ content, hold, children }: OrderPanelProps) {
  const { t } = useTranslation('booking');
  const id = useId();
  return (
    <aside
      aria-labelledby={id}
      className="motion-fade sticky top-(--top) flex h-[calc(100dvh-var(--top))] w-90 shrink-0 flex-col bg-strip"
    >
      {hold}
      <div className="min-h-0 flex-1 overflow-y-auto px-7 pt-6 pb-4">
        <h2 id={id} className="mb-4 text-mist">
          {t('order.title')}
        </h2>
        {children}
      </div>
      <div className="px-7 pt-2 pb-7">
        {content.note && <p className="mb-3 text-[0.9375rem] text-mist">{content.note}</p>}
        <NextButton content={content} label={content.label} className="min-h-14.5 w-full" />
      </div>
    </aside>
  );
}
